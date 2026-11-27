<?php

declare(strict_types=1);

namespace AllCoach\Application\Note;

defined( 'ABSPATH' ) || exit;

use AllCoach\Core\Events\EventDispatcher;
use AllCoach\Domain\Note\Events\NoteDeleted;
use AllCoach\Domain\Note\Note;
use AllCoach\Domain\Note\NoteRepository;

class DeleteNoteService {

	public function __construct(
		private readonly NoteRepository $notes,
		private readonly EventDispatcher $events,
	) {}

	public function execute( Note $note ): void {
		$id               = (int) $note->getId();
		$sessionBookingId = $note->getSessionBookingId();

		$this->notes->delete( $id );

		$this->events->dispatch( new NoteDeleted( $id, $sessionBookingId ) );
	}
}
