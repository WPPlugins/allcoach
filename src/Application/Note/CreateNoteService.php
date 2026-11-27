<?php

declare(strict_types=1);

namespace AllCoach\Application\Note;

defined( 'ABSPATH' ) || exit;

use AllCoach\Core\Events\EventDispatcher;
use AllCoach\Core\Exceptions\ValidationException;
use AllCoach\Domain\Booking\SessionBooking;
use AllCoach\Domain\Note\Events\NoteCreated;
use AllCoach\Domain\Note\Note;
use AllCoach\Domain\Note\NoteAuthorType;
use AllCoach\Domain\Note\NoteRepository;
use AllCoach\Domain\Note\NoteVisibility;

class CreateNoteService {

	public function __construct(
		private readonly NoteRepository $notes,
		private readonly EventDispatcher $events,
	) {}

	/**
	 * Client/coach ids are taken from the appointment, never the request, so a
	 * note can never be misattributed. Both coaches and clients choose whether
	 * their own note is private (only themselves + admin) or shared with the
	 * other party.
	 */
	public function execute(
		SessionBooking $booking,
		int $authorId,
		NoteAuthorType $authorType,
		NoteVisibility $visibility,
		string $content,
	): Note {
		$content = wp_kses_post( trim( $content ) );

		if ( $content === '' ) {
			throw ValidationException::withErrors(
				[ 'content' => esc_html__( 'Note content cannot be empty.', 'allcoach' ) ]
			);
		}

		$note = new Note(
			sessionBookingId: (int) $booking->getId(),
			clientId:         $booking->getClientId(),
			coachId:          $booking->getCoachId(),
			authorId:         $authorId,
			authorType:       $authorType,
			visibility:       $visibility,
			content:          $content,
		);

		$note = $this->notes->save( $note );

		$this->events->dispatch( new NoteCreated( $note ) );

		return $note;
	}
}
