<?php

declare(strict_types=1);

namespace AllCoach\Infrastructure\Database;

defined( 'ABSPATH' ) || exit;

use AllCoach\Domain\Note\Note;
use AllCoach\Domain\Note\NoteAuthorType;
use AllCoach\Domain\Note\NoteFilter;
use AllCoach\Domain\Note\NoteRepository as NoteRepositoryInterface;
use AllCoach\Domain\Note\NoteVisibility;
use Carbon\CarbonImmutable;

// phpcs:disable WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.DirectDatabaseQuery.NoCaching, PluginCheck.Security.DirectDB.UnescapedDBParameter

class NoteRepository implements NoteRepositoryInterface {

	private string $table;

	public function __construct() {
		global $wpdb;
		$this->table = $wpdb->prefix . 'allcoach_notes';
	}

	public function findById( int $id ): ?Note {
		global $wpdb;

		$row = $wpdb->get_row(
			$wpdb->prepare(
				"SELECT * FROM {$this->table} WHERE id = %d LIMIT 1", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$id
			),
			ARRAY_A
		);

		return $row ? $this->hydrate( $row ) : null;
	}

	public function findWithFilter( NoteFilter $filter, int $limit = 100, int $offset = 0 ): array {
		global $wpdb;

		[ $where, $bindings ] = $this->buildWhere( $filter );

		$sql = "SELECT * FROM {$this->table}{$where} ORDER BY created_at DESC LIMIT %d OFFSET %d"; // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared

		$bindings[] = $limit;
		$bindings[] = $offset;

		$rows = $wpdb->get_results(
			$wpdb->prepare( $sql, $bindings ), // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
			ARRAY_A
		) ?: [];

		return array_map( [ $this, 'hydrate' ], $rows );
	}

	public function countWithFilter( NoteFilter $filter ): int {
		global $wpdb;

		[ $where, $bindings ] = $this->buildWhere( $filter );

		$sql = "SELECT COUNT(*) FROM {$this->table}{$where}"; // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared

		if ( empty( $bindings ) ) {
			// phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
			return (int) $wpdb->get_var( $sql );
		}

		return (int) $wpdb->get_var(
			$wpdb->prepare( $sql, $bindings ) // phpcs:ignore WordPress.DB.PreparedSQL.NotPrepared
		);
	}

	public function save( Note $note ): Note {
		return $note->isNew() ? $this->insert( $note ) : $this->update( $note );
	}

	public function delete( int $id ): bool {
		global $wpdb;

		return $wpdb->delete( $this->table, [ 'id' => $id ], [ '%d' ] ) !== false;
	}

	public function deleteForUser( int $userId ): int {
		global $wpdb;

		$deleted = $wpdb->query(
			$wpdb->prepare(
				"DELETE FROM {$this->table} WHERE author_id = %d OR client_id = %d", // phpcs:ignore WordPress.DB.PreparedSQL.InterpolatedNotPrepared
				$userId,
				$userId
			)
		);

		return (int) $deleted;
	}

	private function insert( Note $note ): Note {
		global $wpdb;

		$result = $wpdb->insert(
			$this->table,
			[
				'session_booking_id' => $note->getSessionBookingId(),
				'client_id'          => $note->getClientId(),
				'coach_id'           => $note->getCoachId(),
				'author_id'          => $note->getAuthorId(),
				'author_type'        => $note->getAuthorType()->getValue(),
				'visibility'         => $note->getVisibility()->getValue(),
				'content'            => $note->getContent(),
				'created_at'         => $note->getCreatedAt()->format( 'Y-m-d H:i:s' ),
				'updated_at'         => $note->getUpdatedAt()?->format( 'Y-m-d H:i:s' ),
			],
			[ '%d', '%d', '%d', '%d', '%s', '%s', '%s', '%s', '%s' ]
		);

		if ( false === $result ) {
			throw new \RuntimeException( 'Failed to create note.' );
		}

		return Note::reconstitute(
			id:               $wpdb->insert_id,
			sessionBookingId: $note->getSessionBookingId(),
			clientId:         $note->getClientId(),
			coachId:          $note->getCoachId(),
			authorId:         $note->getAuthorId(),
			authorType:       $note->getAuthorType(),
			visibility:       $note->getVisibility(),
			content:          $note->getContent(),
			createdAt:        $note->getCreatedAt(),
			updatedAt:        $note->getUpdatedAt(),
		);
	}

	private function update( Note $note ): Note {
		global $wpdb;

		$result = $wpdb->update(
			$this->table,
			[
				'visibility' => $note->getVisibility()->getValue(),
				'content'    => $note->getContent(),
				'updated_at' => current_time( 'mysql' ),
			],
			[ 'id' => $note->getId() ],
			[ '%s', '%s', '%s' ],
			[ '%d' ]
		);

		if ( false === $result ) {
			throw new \RuntimeException( 'Failed to update note.' );
		}

		return $note;
	}

	/**
	 * @return array{0: string, 1: array<mixed>}
	 */
	private function buildWhere( NoteFilter $filter ): array {
		$conditions = [];
		$bindings   = [];

		if ( $filter->sessionBookingId !== null ) {
			$conditions[] = 'session_booking_id = %d';
			$bindings[]   = $filter->sessionBookingId;
		}

		if ( $filter->clientId !== null ) {
			$conditions[] = 'client_id = %d';
			$bindings[]   = $filter->clientId;
		}

		if ( $filter->coachId !== null ) {
			$conditions[] = 'coach_id = %d';
			$bindings[]   = $filter->coachId;
		}

		if ( $filter->authorId !== null ) {
			$conditions[] = 'author_id = %d';
			$bindings[]   = $filter->authorId;
		}

		if ( $filter->visibility !== null ) {
			$conditions[] = 'visibility = %s';
			$bindings[]   = $filter->visibility;
		}

		$where = empty( $conditions )
			? ''
			: ' WHERE ' . implode( ' AND ', $conditions );

		return [ $where, $bindings ];
	}

	/**
	 * @param array<string, mixed> $row
	 */
	private function hydrate( array $row ): Note {
		return Note::reconstitute(
			id:               (int) $row['id'],
			sessionBookingId: (int) $row['session_booking_id'],
			clientId:         (int) $row['client_id'],
			coachId:          (int) $row['coach_id'],
			authorId:         (int) $row['author_id'],
			authorType:       NoteAuthorType::fromString( $row['author_type'] ),
			visibility:       NoteVisibility::fromString( $row['visibility'] ),
			content:          (string) $row['content'],
			createdAt:        CarbonImmutable::parse( $row['created_at'] ),
			updatedAt:        ! empty( $row['updated_at'] ) ? CarbonImmutable::parse( $row['updated_at'] ) : null,
		);
	}
}
