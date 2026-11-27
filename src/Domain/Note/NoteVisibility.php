<?php

declare(strict_types=1);

namespace AllCoach\Domain\Note;

defined( 'ABSPATH' ) || exit;

class NoteVisibility {

	private const PRIVATE_VISIBILITY = 'private';
	private const SHARED             = 'shared';

	private const VALID_VISIBILITIES = [
		self::PRIVATE_VISIBILITY,
		self::SHARED,
	];

	private string $value;

	private function __construct( string $value ) {
		if ( ! in_array( $value, self::VALID_VISIBILITIES, true ) ) {
			throw new \InvalidArgumentException(
				sprintf( 'Invalid note visibility: %s', esc_html( $value ) )
			);
		}
		$this->value = $value;
	}

	public static function private(): self {
		return new self( self::PRIVATE_VISIBILITY );
	}

	public static function shared(): self {
		return new self( self::SHARED );
	}

	public static function fromString( string $value ): self {
		return new self( $value );
	}

	public function getValue(): string {
		return $this->value;
	}

	public function isPrivate(): bool {
		return $this->value === self::PRIVATE_VISIBILITY;
	}

	public function isShared(): bool {
		return $this->value === self::SHARED;
	}

	public function equals( NoteVisibility $other ): bool {
		return $this->value === $other->value;
	}

	public static function all(): array {
		return self::VALID_VISIBILITIES;
	}

	public function __toString(): string {
		return $this->value;
	}
}
