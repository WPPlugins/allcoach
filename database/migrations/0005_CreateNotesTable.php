<?php

declare(strict_types=1);

namespace AllCoach\Database\Migrations;

defined( 'ABSPATH' ) || exit;

use AllCoach\Infrastructure\Database\Migration;

class CreateNotesTable extends Migration {

	public function up(): void {
		$charset = $this->charsetCollate();

		$this->dbDelta(
			"CREATE TABLE IF NOT EXISTS {$this->table('allcoach_notes')} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			session_booking_id bigint(20) unsigned NOT NULL,
			client_id bigint(20) unsigned NOT NULL,
			coach_id bigint(20) unsigned NOT NULL,
			author_id bigint(20) unsigned NOT NULL,
			author_type varchar(20) NOT NULL DEFAULT 'coach',
			visibility varchar(20) NOT NULL DEFAULT 'private',
			content longtext NOT NULL,
			created_at datetime NOT NULL,
			updated_at datetime DEFAULT NULL,
			PRIMARY KEY (id),
			KEY session_booking_id (session_booking_id),
			KEY client_id (client_id),
			KEY coach_id (coach_id),
			KEY author_id (author_id)
		) {$charset};"
		);
	}

	public function down(): void {
		global $wpdb;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.SchemaChange, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$wpdb->query( "DROP TABLE IF EXISTS {$this->table('allcoach_notes')}" );
	}
}
