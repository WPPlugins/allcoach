<?php

declare(strict_types=1);

namespace AllCoach\Domain\Note;

defined( 'ABSPATH' ) || exit;

class NoteAuthorType {

	private const COACH  = 'coach';
	private const CLIENT = 'client';

	private const VALID_TYPES = [
		self::COACH,
		self::CLIENT,
	];

	private string $value;

	private function __construct( string $value ) {
		if ( ! in_array( $value, self::VALID_TYPES, true ) ) {
			throw new \InvalidArgumentException(
				sprintf( 'Invalid note author type: %s', esc_html( $value ) )
			);
		}
		$this->value = $value;
	}

	public static function coach(): self {
		return new self( self::COACH );
	}

	public static function client(): self {
		return new self( self::CLIENT );
	}

	public static function fromString( string $value ): self {
		return new self( $value );
	}

	public function getValue(): string {
		return $this->value;
	}

	public function isCoach(): bool {
		return $this->value === self::COACH;
	}

	public function isClient(): bool {
		return $this->value === self::CLIENT;
	}

	public function equals( NoteAuthorType $other ): bool {
		return $this->value === $other->value;
	}

	public static function all(): array {
		return self::VALID_TYPES;
	}

	public function __toString(): string {
		return $this->value;
	}
}
