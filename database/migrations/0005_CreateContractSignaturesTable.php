<?php

declare(strict_types=1);

namespace AllCoach\Database\Migrations;

defined( 'ABSPATH' ) || exit;

use AllCoach\Infrastructure\Database\Migration;

/**
 * Immutable, append-only audit trail for e-signed contracts.
 *
 * Each row is a single signing event and is never updated after insert: it
 * stores a snapshot of the fully-rendered agreement (merge tags already
 * resolved) plus a SHA-256 hash of that snapshot, so the record stays valid and
 * tamper-evident even if the source template (the allcoach_contract CPT) is
 * later edited or deleted. Signing at checkout backfills enrollment_id/order_id
 * once the enrollment row exists; post-enrollment/manual signing sets them up
 * front.
 */
class CreateContractSignaturesTable extends Migration {

	public function up(): void {
		$charset = $this->charsetCollate();

		$this->dbDelta(
			"CREATE TABLE IF NOT EXISTS {$this->table('allcoach_contract_signatures')} (
			id bigint(20) unsigned NOT NULL AUTO_INCREMENT,
			contract_id bigint(20) unsigned NOT NULL,
			contract_revision_id bigint(20) unsigned NOT NULL DEFAULT 0,
			enrollment_id bigint(20) unsigned DEFAULT NULL,
			order_id bigint(20) unsigned DEFAULT NULL,
			client_id bigint(20) unsigned NOT NULL,
			program_id bigint(20) unsigned NOT NULL,
			coach_id bigint(20) unsigned NOT NULL DEFAULT 0,
			signer_name varchar(255) NOT NULL,
			signer_email varchar(255) NOT NULL DEFAULT '',
			rendered_html longtext NOT NULL,
			content_hash char(64) NOT NULL,
			consent_text text NOT NULL,
			consent_version varchar(20) NOT NULL DEFAULT '1',
			ip_address varchar(45) NOT NULL DEFAULT '',
			user_agent varchar(255) NOT NULL DEFAULT '',
			signed_at datetime NOT NULL,
			created_at datetime NOT NULL,
			PRIMARY KEY (id),
			KEY contract_id (contract_id),
			KEY enrollment_id (enrollment_id),
			KEY client_id (client_id),
			KEY program_id (program_id),
			KEY content_hash (content_hash)
		) {$charset};"
		);
	}

	public function down(): void {
		global $wpdb;
		// phpcs:ignore WordPress.DB.DirectDatabaseQuery.SchemaChange, WordPress.DB.DirectDatabaseQuery.DirectQuery, WordPress.DB.PreparedSQL.InterpolatedNotPrepared
		$wpdb->query( "DROP TABLE IF EXISTS {$this->table('allcoach_contract_signatures')}" );
	}
}
