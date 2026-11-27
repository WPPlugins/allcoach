<?php

declare(strict_types=1);

namespace AllCoach\Domain\Note\Events;

defined( 'ABSPATH' ) || exit;

use AllCoach\Core\Events\Event;

class NoteDeleted extends Event {

	public function __construct(
		public readonly int $noteId,
		public readonly int $sessionBookingId,
	) {}
}
