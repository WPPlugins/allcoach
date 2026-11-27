<?php

declare(strict_types=1);

namespace AllCoach\Core;

defined( 'ABSPATH' ) || exit;

final class Constants {

	// Fallback only - each entry file (allcoach.php / allcoach-free.php) defines
	// ALLCOACH_PRODUCT_VERSION with its own product's version before calling
	// init(), since Free and Pro version independently. See version().
	public const VERSION         = '2.0.1';
	public const TEXT_DOMAIN     = 'allcoach';
	public const MIN_PHP_VERSION = '8.2';
	public const MIN_WP_VERSION  = '6.5';

	private static ?string $pluginFile     = null;
	private static ?string $pluginPath     = null;
	private static ?string $pluginUrl      = null;
	private static ?string $pluginBasename = null;
	private static string $environment     = 'production';
	private static ?string $version        = null;

	public static function init( string $pluginFile ): void {
		self::$pluginFile     = $pluginFile;
		self::$pluginPath     = plugin_dir_path( $pluginFile );
		self::$pluginUrl      = plugin_dir_url( $pluginFile );
		self::$pluginBasename = plugin_basename( $pluginFile );
		self::$environment    = defined( 'ALLCOACH_ENV' ) ? constant( 'ALLCOACH_ENV' ) : 'production';
		self::$version        = defined( 'ALLCOACH_PRODUCT_VERSION' ) ? ALLCOACH_PRODUCT_VERSION : self::VERSION;
	}

	public static function version(): string {
		return self::$version ?? self::VERSION;
	}

	public static function textDomain(): string {
		return self::TEXT_DOMAIN;
	}

	public static function pluginFile(): string {
		return self::$pluginFile ?? '';
	}

	public static function pluginPath(): string {
		return self::$pluginPath ?? '';
	}

	public static function pluginUrl(): string {
		return self::$pluginUrl ?? '';
	}

	public static function pluginBasename(): string {
		return self::$pluginBasename ?? '';
	}

	/**
	 * Matches ThemeGrillSDK\Product::get_key() - the sanitized product key
	 * used for SDK filter/option names (e.g. '{key}_logger_data', '{key}_logger_flag').
	 */
	public static function productKey(): string {
		return str_replace( '-', '_', strtolower( trim( dirname( self::pluginBasename() ) ) ) );
	}

	public static function environment(): string {
		return self::$environment;
	}

	/**
	 * The fallback ('yes'/'no') ThemeGrillSDK\Modules\Logger::is_logger_active()
	 * uses when its option ('{key}_logger_flag') has never been explicitly set -
	 * mirrors its own default computation exactly (including its scan of every
	 * SDK-registered product, not just this one) so this plugin's own read of
	 * the same option (see SettingsManager::all()) can never silently disagree
	 * with the SDK's actual state. A site with AllCoach Free alongside another
	 * licensed ThemeGrill product would otherwise compute 'no' here while the
	 * SDK itself resolves 'yes'.
	 */
	public static function loggerFlagDefault(): string {
		$headers = get_file_data(
			self::pluginFile(),
			[ 'WordPressAvailable' => 'WordPress Available' ]
		);

		if ( 'yes' !== ( $headers['WordPressAvailable'] ?? '' ) ) {
			return 'yes';
		}

		if ( class_exists( \ThemeGrillSDK\Loader::class ) ) {
			foreach ( \ThemeGrillSDK\Loader::get_products() as $product ) {
				if ( $product->requires_license() ) {
					return 'yes';
				}
			}
		}

		return 'no';
	}

	public static function path( string $relativePath = '' ): string {
		return self::pluginPath() . ltrim( $relativePath, '/' );
	}

	public static function url( string $relativePath = '' ): string {
		return self::pluginUrl() . ltrim( $relativePath, '/' );
	}

	public static function meetsPHPRequirement(): bool {
		return version_compare( PHP_VERSION, self::MIN_PHP_VERSION, '>=' );
	}

	public static function meetsWPRequirement(): bool {
		global $wp_version;
		return version_compare( $wp_version, self::MIN_WP_VERSION, '>=' );
	}
}
