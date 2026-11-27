<?php

declare(strict_types=1);

namespace AllCoach\API\Controllers\V1;

defined( 'ABSPATH' ) || exit;

use AllCoach\API\RestController;
use AllCoach\Application\Note\CreateNoteService;
use AllCoach\Application\Note\DeleteNoteService;
use AllCoach\Application\Note\NoteAccessPolicy;
use AllCoach\Application\Note\UpdateNoteService;
use AllCoach\Domain\Booking\SessionBookingRepository;
use AllCoach\Domain\Note\Note;
use AllCoach\Domain\Note\NoteAuthorType;
use AllCoach\Domain\Note\NoteFilter;
use AllCoach\Domain\Note\NoteRepository;
use AllCoach\Domain\Note\NoteVisibility;

class NotesController extends RestController {

	protected string $restBase = 'notes';

	public function __construct(
		private readonly NoteRepository $notes,
		private readonly SessionBookingRepository $bookings,
		private readonly CreateNoteService $createService,
		private readonly UpdateNoteService $updateService,
		private readonly DeleteNoteService $deleteService,
		private readonly NoteAccessPolicy $policy,
	) {}

	public function registerRoutes(): void {
		register_rest_route(
			$this->namespace,
			'/' . $this->restBase,
			[
				[
					'methods'             => \WP_REST_Server::READABLE,
					'callback'            => [ $this, 'getNotes' ],
					'permission_callback' => fn() => $this->permParticipant(),
					'args'                => [
						'session_booking_id' => $this->argInteger( description: __( 'Appointment to list notes for.', 'allcoach' ), required: true, min: 1 ),
					],
				],
				[
					'methods'             => \WP_REST_Server::CREATABLE,
					'callback'            => [ $this, 'createNote' ],
					'permission_callback' => fn() => $this->permParticipant(),
					'args'                => $this->createArgs(),
				],
				'schema' => [ $this, 'getItemSchema' ],
			]
		);

		register_rest_route(
			$this->namespace,
			'/' . $this->restBase . '/(?P<id>\d+)',
			[
				[
					'methods'             => \WP_REST_Server::READABLE,
					'callback'            => [ $this, 'getNote' ],
					'permission_callback' => fn() => $this->permParticipant(),
					'args'                => $this->idArg(),
				],
				[
					'methods'             => \WP_REST_Server::EDITABLE,
					'callback'            => [ $this, 'updateNote' ],
					'permission_callback' => fn() => $this->permParticipant(),
					'args'                => $this->updateArgs(),
				],
				[
					'methods'             => \WP_REST_Server::DELETABLE,
					'callback'            => [ $this, 'deleteNote' ],
					'permission_callback' => fn() => $this->permParticipant(),
					'args'                => $this->idArg(),
				],
				'schema' => [ $this, 'getItemSchema' ],
			]
		);
	}

	/** Route-level gate: any logged-in coach, client, or admin. Per-note access is enforced below. */
	protected function permParticipant(): bool {
		return is_user_logged_in() && ( $this->isCoach() || $this->isClient() || $this->isAdmin() );
	}

	public function getNotes( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$bookingId = (int) $request->get_param( 'session_booking_id' );
		$booking   = $this->bookings->findById( $bookingId );

		if ( ! $booking ) {
			return $this->notFoundResponse( __( 'Appointment', 'allcoach' ) );
		}

		$userId  = get_current_user_id();
		$isAdmin = $this->isAdmin();

		if ( ! $this->policy->canCreate( $booking->getCoachId(), $booking->getClientId(), $userId, $isAdmin ) ) {
			return $this->forbiddenResponse();
		}

		$notes = $this->notes->findWithFilter(
			new NoteFilter( sessionBookingId: $bookingId ),
			200,
			0
		);

		if ( $notes ) {
			cache_users( array_values( array_unique( array_map( static fn( $note ) => $note->getAuthorId(), $notes ) ) ) );
		}

		$items = [];
		foreach ( $notes as $note ) {
			if ( $this->policy->canView( $note, $userId, $isAdmin ) ) {
				$items[] = $this->prepareItem( $note, $userId, $isAdmin );
			}
		}

		return $this->successResponse( [ 'notes' => $items ] );
	}

	public function getNote( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$note = $this->notes->findById( (int) $request->get_param( 'id' ) );

		if ( ! $note ) {
			return $this->notFoundResponse( __( 'Note', 'allcoach' ) );
		}

		$userId  = get_current_user_id();
		$isAdmin = $this->isAdmin();

		if ( ! $this->policy->canView( $note, $userId, $isAdmin ) ) {
			return $this->forbiddenResponse();
		}

		return $this->successResponse( $this->prepareItem( $note, $userId, $isAdmin ) );
	}

	public function createNote( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$data = $request->get_params();

		$validation = $this->validateRequired( $data, [ 'session_booking_id', 'content' ] );
		if ( is_wp_error( $validation ) ) {
			return $validation;
		}

		$booking = $this->bookings->findById( (int) $request->get_param( 'session_booking_id' ) );
		if ( ! $booking ) {
			return $this->notFoundResponse( __( 'Appointment', 'allcoach' ) );
		}

		$userId  = get_current_user_id();
		$isAdmin = $this->isAdmin();

		if ( ! $this->policy->canCreate( $booking->getCoachId(), $booking->getClientId(), $userId, $isAdmin ) ) {
			return $this->forbiddenResponse();
		}

		$authorType = $userId === $booking->getClientId()
			? NoteAuthorType::client()
			: NoteAuthorType::coach();

		$visibility = NoteVisibility::fromString( (string) ( $request->get_param( 'visibility' ) ?: 'private' ) );

		try {
			$note = $this->createService->execute(
				$booking,
				$userId,
				$authorType,
				$visibility,
				(string) $request->get_param( 'content' ),
			);

			return $this->successResponse( $this->prepareItem( $note, $userId, $isAdmin ), 201 );
		} catch ( \Throwable $e ) {
			return $this->exceptionToResponse( $e );
		}
	}

	public function updateNote( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$note = $this->notes->findById( (int) $request->get_param( 'id' ) );

		if ( ! $note ) {
			return $this->notFoundResponse( __( 'Note', 'allcoach' ) );
		}

		$userId  = get_current_user_id();
		$isAdmin = $this->isAdmin();

		if ( ! $this->policy->canManage( $note, $userId, $isAdmin ) ) {
			return $this->forbiddenResponse();
		}

		$content    = $request->get_param( 'content' );
		$visibility = $request->get_param( 'visibility' )
			? NoteVisibility::fromString( (string) $request->get_param( 'visibility' ) )
			: null;

		try {
			$note = $this->updateService->execute(
				$note,
				$content !== null ? (string) $content : null,
				$visibility,
			);

			return $this->successResponse( $this->prepareItem( $note, $userId, $isAdmin ) );
		} catch ( \Throwable $e ) {
			return $this->exceptionToResponse( $e );
		}
	}

	public function deleteNote( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$note = $this->notes->findById( (int) $request->get_param( 'id' ) );

		if ( ! $note ) {
			return $this->notFoundResponse( __( 'Note', 'allcoach' ) );
		}

		$userId  = get_current_user_id();
		$isAdmin = $this->isAdmin();

		if ( ! $this->policy->canManage( $note, $userId, $isAdmin ) ) {
			return $this->forbiddenResponse();
		}

		try {
			$this->deleteService->execute( $note );
			return $this->successResponse( [ 'id' => (int) $note->getId() ] );
		} catch ( \Throwable $e ) {
			return $this->exceptionToResponse( $e );
		}
	}

	private function prepareItem( Note $note, int $userId, bool $isAdmin ): array {
		$author = get_userdata( $note->getAuthorId() );

		return [
			'id'                 => $note->getId(),
			'session_booking_id' => $note->getSessionBookingId(),
			'author_id'          => $note->getAuthorId(),
			'author_type'        => $note->getAuthorType()->getValue(),
			'author_name'        => $author ? $author->display_name : '',
			'visibility'         => $note->getVisibility()->getValue(),
			'content'            => $note->getContent(),
			'can_edit'           => $this->policy->canManage( $note, $userId, $isAdmin ),
			'is_mine'            => $userId === $note->getAuthorId(),
			'created_at'         => $note->getCreatedAt()->format( 'c' ),
			'updated_at'         => $note->getUpdatedAt()?->format( 'c' ),
		];
	}

	private function createArgs(): array {
		return [
			'session_booking_id' => $this->argInteger(
				description: __( 'Appointment this note belongs to.', 'allcoach' ),
				required: true,
				min: 1,
			),
			'content'            => $this->argString(
				description: __( 'Note content (HTML allowed).', 'allcoach' ),
				required: true,
				sanitize: 'wp_kses_post',
			),
			'visibility'         => $this->argEnum(
				description: __( 'Note visibility (coach notes only).', 'allcoach' ),
				values: NoteVisibility::all(),
				default: 'private',
			),
		];
	}

	private function updateArgs(): array {
		return array_merge(
			$this->idArg(),
			[
				'content'    => $this->argString(
					description: __( 'Note content (HTML allowed).', 'allcoach' ),
					sanitize: 'wp_kses_post',
				),
				'visibility' => $this->argEnum(
					description: __( 'Note visibility (coach notes only).', 'allcoach' ),
					values: NoteVisibility::all(),
				),
			]
		);
	}

	public function getItemSchema(): array {
		return [
			'$schema'    => 'http://json-schema.org/draft-04/schema#',
			'title'      => 'allcoach_note',
			'type'       => 'object',
			'properties' => [
				'id'                 => [
					'description' => __( 'Unique identifier.', 'allcoach' ),
					'type'        => 'integer',
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
				'session_booking_id' => [
					'description' => __( 'Appointment ID.', 'allcoach' ),
					'type'        => 'integer',
					'context'     => [ 'view', 'edit' ],
				],
				'author_id'          => [
					'description' => __( 'Author user ID.', 'allcoach' ),
					'type'        => 'integer',
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
				'author_type'        => [
					'description' => __( 'Author type.', 'allcoach' ),
					'type'        => 'string',
					'enum'        => NoteAuthorType::all(),
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
				'author_name'        => [
					'description' => __( 'Author display name.', 'allcoach' ),
					'type'        => 'string',
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
				'visibility'         => [
					'description' => __( 'Visibility.', 'allcoach' ),
					'type'        => 'string',
					'enum'        => NoteVisibility::all(),
					'context'     => [ 'view', 'edit' ],
				],
				'content'            => [
					'description' => __( 'Note content (HTML).', 'allcoach' ),
					'type'        => 'string',
					'context'     => [ 'view', 'edit' ],
				],
				'can_edit'           => [
					'description' => __( 'Whether the current user may edit this note.', 'allcoach' ),
					'type'        => 'boolean',
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
				'is_mine'            => [
					'description' => __( 'Whether the current user authored this note.', 'allcoach' ),
					'type'        => 'boolean',
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
				'created_at'         => [
					'description' => __( 'Creation date (ISO 8601).', 'allcoach' ),
					'type'        => 'string',
					'format'      => 'date-time',
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
				'updated_at'         => [
					'description' => __( 'Last update date (ISO 8601).', 'allcoach' ),
					'type'        => [ 'string', 'null' ],
					'format'      => 'date-time',
					'context'     => [ 'view', 'edit' ],
					'readonly'    => true,
				],
			],
		];
	}
}
