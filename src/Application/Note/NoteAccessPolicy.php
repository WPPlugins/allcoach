<?php

declare(strict_types=1);

namespace AllCoach\Application\Note;

defined( 'ABSPATH' ) || exit;

use AllCoach\Domain\Note\Note;

/**
 * Central authorization rules for notes. Kept free of WordPress globals so it
 * can be unit-tested; callers pass the viewer's user id and admin status.
 */
class NoteAccessPolicy {

	/**
	 * Whether the viewer may read this note. Visibility is symmetric: each party
	 * always sees their own notes, and sees the other party's note only when it
	 * is marked shared. So a coach's private note is hidden from the client, and
	 * a client's private note is hidden from the coach.
	 *
	 * - Author: always their own note (private or shared).
	 * - A client-authored private note is hidden from everyone else, including
	 *   admin — the client's privacy choice isn't overridable from wp-admin.
	 * - Admin: any coach-authored note, and any shared client-authored note.
	 * - The appointment's coach: client-authored notes only when shared.
	 * - The appointment's client: coach-authored notes only when shared.
	 */
	public function canView( Note $note, int $userId, bool $isAdmin ): bool {
		if ( $userId === $note->getAuthorId() ) {
			return true;
		}

		if ( $note->getAuthorType()->isClient() ) {
			return $note->getVisibility()->isShared();
		}

		if ( $isAdmin ) {
			return true;
		}

		if ( $userId === $note->getClientId() && $note->getAuthorType()->isCoach() ) {
			return $note->getVisibility()->isShared();
		}

		return false;
	}

	/**
	 * Whether the viewer may edit or delete this note. Only the author (or an
	 * admin) may — coaches and clients never modify each other's notes.
	 */
	public function canManage( Note $note, int $userId, bool $isAdmin ): bool {
		return $isAdmin || $userId === $note->getAuthorId();
	}

	/**
	 * Whether the user may create a note on an appointment they are party to.
	 */
	public function canCreate( int $bookingCoachId, int $bookingClientId, int $userId, bool $isAdmin ): bool {
		return $isAdmin || $userId === $bookingCoachId || $userId === $bookingClientId;
	}
}
