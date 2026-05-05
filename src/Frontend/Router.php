<?php

declare(strict_types=1);

namespace AllCoach\Frontend;

defined( 'ABSPATH' ) || exit;

use AllCoach\Traits\Hooks;

/**
 * Endpoints are appended to the account page URL:
 *   /my-account/programs/
 *   /my-account/programs/123/
 *   /my-account/bookings/
 */
class Router {

	use Hooks;

	public const ENDPOINTS = [
		'programs',
		'appointments',
		'profile',
	];

	public function register(): void {
		$this->addAction( 'init', [ $this, 'addEndpoints' ], 10 );
		$this->addFilter( 'query_vars', [ $this, 'registerQueryVars' ] );
	}

	public function addEndpoints(): void {
		foreach ( self::getEndpoints() as $endpoint ) {
			add_rewrite_endpoint( $endpoint, EP_PAGES );
		}
	}

	/**
	 * @param string[] $vars
	 * @return string[]
	 */
	public function registerQueryVars( array $vars ): array {
		foreach ( self::getEndpoints() as $endpoint ) {
			$vars[] = $endpoint;
		}

		return $vars;
	}

	/**
	 * @return string[]
	 */
	public static function getEndpoints(): array {
		return apply_filters( 'allcoach:router:endpoints', self::ENDPOINTS );
	}

	/**
	 * Returns the endpoint slug (e.g. 'programs', 'bookings') or
	 * empty string for the dashboard (account page root).
	 */
	public static function getCurrentEndpoint(): string {
		global $wp;

		foreach ( self::getEndpoints() as $endpoint ) {
			if ( isset( $wp->query_vars[ $endpoint ] ) ) {
				return $endpoint;
			}
		}

		return '';
	}

	/**
	 * For /my-account/programs/123/ this returns '123'.
	 * For /my-account/programs/ this returns ''.
	 */
	public static function getCurrentEndpointValue(): string {
		$endpoint = self::getCurrentEndpoint();

		if ( $endpoint === '' ) {
			return '';
		}

		global $wp;

		return (string) ( $wp->query_vars[ $endpoint ] ?? '' );
	}

	/**
	 * @param string     $endpoint Endpoint slug (e.g. 'programs'). Empty for dashboard.
	 * @param string|int $value    Optional value appended after the endpoint (e.g. program ID).
	 */
	public static function url( string $endpoint = '', string|int $value = '' ): string {
		$pageId = AccountPages::getAccountPageId();

		if ( $pageId <= 0 ) {
			return home_url();
		}

		$base = get_permalink( $pageId );

		if ( ! $base ) {
			return home_url();
		}

		if ( $endpoint === '' ) {
			return $base;
		}

		$url = self::buildEndpointUrl( $base, $endpoint );

		if ( $value !== '' ) {
			$url = trailingslashit( $url ) . rawurlencode( (string) $value ) . '/';
		}

		return $url;
	}

	private static function buildEndpointUrl( string $base, string $endpoint ): string {
		if ( get_option( 'permalink_structure' ) ) {
			return trailingslashit( $base ) . $endpoint . '/';
		}

		return add_query_arg( $endpoint, '', $base );
	}
}
