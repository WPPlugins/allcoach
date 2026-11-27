<?php

declare(strict_types=1);

namespace AllCoach\Domain\Note\Events;

defined( 'ABSPATH' ) || exit;

use AllCoach\Core\Events\Event;
use AllCoach\Domain\Note\Note;

class NoteUpdated extends Event {

	public function __construct(
		public readonly Note $note,
	) {}
}
