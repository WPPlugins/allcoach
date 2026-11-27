<?php

declare(strict_types=1);

namespace AllCoach\Domain\Note;

defined( 'ABSPATH' ) || exit;

use AllCoach\Domain\Shared\QueryFilter;

final class NoteFilter extends QueryFilter {

	public function __construct(
		public readonly ?int $sessionBookingId = null,
		public readonly ?int $clientId = null,
		public readonly ?int $coachId = null,
		public readonly ?int $authorId = null,
		public readonly ?string $visibility = null,
		?string $search = null,
		string $orderBy = 'date',
		string $order = 'DESC',
	) {
		parent::__construct( $search, $orderBy, $order );
	}
}
