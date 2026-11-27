<?php

declare(strict_types=1);

namespace AllCoach\Domain\Note;

defined( 'ABSPATH' ) || exit;

interface NoteRepository {

	public function findById( int $id ): ?Note;

	/**
	 * @return array<Note>
	 */
	public function findWithFilter(
		NoteFilter $filter,
		int $limit = 100,
		int $offset = 0
	): array;

	public function countWithFilter( NoteFilter $filter ): int;

	public function save( Note $note ): Note;

	public function delete( int $id ): bool;

	/**
	 * Delete every note authored by, or about (as client), the given user.
	 * Used by the GDPR eraser. Returns the number of rows removed.
	 */
	public function deleteForUser( int $userId ): int;
}
