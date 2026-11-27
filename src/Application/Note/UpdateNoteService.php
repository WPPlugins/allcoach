<?php

declare(strict_types=1);

namespace AllCoach\Application\Note;

defined( 'ABSPATH' ) || exit;

use AllCoach\Core\Events\EventDispatcher;
use AllCoach\Core\Exceptions\ValidationException;
use AllCoach\Domain\Note\Events\NoteUpdated;
use AllCoach\Domain\Note\Note;
use AllCoach\Domain\Note\NoteRepository;
use AllCoach\Domain\Note\NoteVisibility;

class UpdateNoteService {

	public function __construct(
		private readonly NoteRepository $notes,
		private readonly EventDispatcher $events,
	) {}

	/**
	 * The author (coach or client) may edit their note's content and toggle its
	 * private/shared visibility.
	 */
	public function execute( Note $note, ?string $content, ?NoteVisibility $visibility ): Note {
		if ( $content !== null ) {
			$content = wp_kses_post( trim( $content ) );
			if ( $content === '' ) {
				throw ValidationException::withErrors(
					[ 'content' => esc_html__( 'Note content cannot be empty.', 'allcoach' ) ]
				);
			}
			$note->editContent( $content );
		}

		if ( $visibility !== null ) {
			$note->changeVisibility( $visibility );
		}

		$note = $this->notes->save( $note );

		$this->events->dispatch( new NoteUpdated( $note ) );

		return $note;
	}
}
