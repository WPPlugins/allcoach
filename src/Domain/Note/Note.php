<?php

declare(strict_types=1);

namespace AllCoach\Domain\Note;

defined( 'ABSPATH' ) || exit;

use AllCoach\Domain\Shared\Entity;
use Carbon\CarbonImmutable;

class Note extends Entity {

	private CarbonImmutable $createdAt;
	private ?CarbonImmutable $updatedAt = null;

	public function __construct(
		private int $sessionBookingId,
		private int $clientId,
		private int $coachId,
		private int $authorId,
		private NoteAuthorType $authorType,
		private NoteVisibility $visibility,
		private string $content,
	) {
		$this->createdAt = CarbonImmutable::now();
	}

	public function getSessionBookingId(): int {
		return $this->sessionBookingId;
	}

	public function getClientId(): int {
		return $this->clientId;
	}

	public function getCoachId(): int {
		return $this->coachId;
	}

	public function getAuthorId(): int {
		return $this->authorId;
	}

	public function getAuthorType(): NoteAuthorType {
		return $this->authorType;
	}

	public function getVisibility(): NoteVisibility {
		return $this->visibility;
	}

	public function getContent(): string {
		return $this->content;
	}

	public function getCreatedAt(): CarbonImmutable {
		return $this->createdAt;
	}

	public function getUpdatedAt(): ?CarbonImmutable {
		return $this->updatedAt;
	}

	public function editContent( string $content ): void {
		$content = trim( $content );
		if ( $content === '' ) {
			throw new \DomainException( 'Note content cannot be empty.' );
		}
		$this->content = $content;
		$this->touch();
	}

	public function changeVisibility( NoteVisibility $visibility ): void {
		$this->visibility = $visibility;
		$this->touch();
	}

	public static function reconstitute(
		int $id,
		int $sessionBookingId,
		int $clientId,
		int $coachId,
		int $authorId,
		NoteAuthorType $authorType,
		NoteVisibility $visibility,
		string $content,
		CarbonImmutable $createdAt,
		?CarbonImmutable $updatedAt,
	): self {
		$note            = new self( $sessionBookingId, $clientId, $coachId, $authorId, $authorType, $visibility, $content );
		$note->id        = $id;
		$note->createdAt = $createdAt;
		$note->updatedAt = $updatedAt;
		return $note;
	}

	private function touch(): void {
		$this->updatedAt = CarbonImmutable::now();
	}

	public function toArray(): array {
		return [
			'id'                 => $this->id,
			'session_booking_id' => $this->sessionBookingId,
			'client_id'          => $this->clientId,
			'coach_id'           => $this->coachId,
			'author_id'          => $this->authorId,
			'author_type'        => $this->authorType->getValue(),
			'visibility'         => $this->visibility->getValue(),
			'content'            => $this->content,
			'created_at'         => $this->createdAt->format( 'Y-m-d H:i:s' ),
			'updated_at'         => $this->updatedAt?->format( 'Y-m-d H:i:s' ),
		];
	}
}
