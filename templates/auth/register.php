<?php
/**
 * Registration page template.
 *
 * @var string $pageTitle The page title.
 * @var string $error     Error message, if any.
 * @var string $success   Success message, if any.
 */

defined( 'ABSPATH' ) || exit;
// phpcs:disable WordPress.NamingConventions.PrefixAllGlobals.NonPrefixedVariableFound -- template variables

$accountPageUrl = get_permalink();
$loginUrl       = $accountPageUrl ?: '';
?>
<div class="ac-root">
	<div class="ac-auth">
		<div class="ac-auth__card">
			<div class="ac-auth__header">
				<h1 class="ac-auth__title"><?php echo esc_html( $pageTitle ); ?></h1>
				<p class="ac-auth__subtitle"><?php esc_html_e( 'Create your account to get started.', 'allcoach' ); ?></p>
			</div>

			<?php if ( ! empty( $error ) ) : ?>
				<div class="ac-alert ac-alert--error">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><line x1="15" y1="9" x2="9" y2="15"/><line x1="9" y1="9" x2="15" y2="15"/></svg>
					<span><?php echo esc_html( $error ); ?></span>
				</div>
			<?php endif; ?>

			<?php if ( ! empty( $success ) ) : ?>
				<div class="ac-alert ac-alert--success">
					<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>
					<span><?php echo esc_html( $success ); ?></span>
				</div>
			<?php endif; ?>

			<form method="post">
				<?php wp_nonce_field( 'allcoach_register', '_allcoach_nonce' ); ?>
				<input type="hidden" name="action" value="register">

				<div class="ac-form-row">
					<div class="ac-form-group">
						<label class="ac-label" for="ac-first-name"><?php esc_html_e( 'First name', 'allcoach' ); ?> <span class="ac-req">*</span></label>
						<input
							class="ac-input"
							type="text"
							id="ac-first-name"
							name="first_name"
							value="<?php echo esc_attr( sanitize_text_field( wp_unslash( $_POST['first_name'] ?? '' ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- nonce verified in controller ?>"
							placeholder="<?php esc_attr_e( 'John', 'allcoach' ); ?>"
							autocomplete="given-name"
							required
						>
					</div>
					<div class="ac-form-group">
						<label class="ac-label" for="ac-last-name"><?php esc_html_e( 'Last name', 'allcoach' ); ?> <span class="ac-req">*</span></label>
						<input
							class="ac-input"
							type="text"
							id="ac-last-name"
							name="last_name"
							value="<?php echo esc_attr( sanitize_text_field( wp_unslash( $_POST['last_name'] ?? '' ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- nonce verified in controller ?>"
							placeholder="<?php esc_attr_e( 'Doe', 'allcoach' ); ?>"
							autocomplete="family-name"
							required
						>
					</div>
				</div>

				<div class="ac-form-group">
					<label class="ac-label" for="ac-email"><?php esc_html_e( 'Email address', 'allcoach' ); ?> <span class="ac-req">*</span></label>
					<input
						class="ac-input"
						type="email"
						id="ac-email"
						name="email"
						value="<?php echo esc_attr( sanitize_email( wp_unslash( $_POST['email'] ?? '' ) ) ); // phpcs:ignore WordPress.Security.NonceVerification.Missing -- nonce verified in controller ?>"
						placeholder="<?php esc_attr_e( 'you@example.com', 'allcoach' ); ?>"
						autocomplete="email"
						required
					>
				</div>

				<div class="ac-form-group">
					<label class="ac-label" for="ac-password"><?php esc_html_e( 'Password', 'allcoach' ); ?> <span class="ac-req">*</span></label>
					<input
						class="ac-input"
						type="password"
						id="ac-password"
						name="password"
						placeholder="<?php esc_attr_e( 'Minimum 8 characters', 'allcoach' ); ?>"
						autocomplete="new-password"
						minlength="8"
						required
					>
				</div>

				<button type="submit" class="ac-btn ac-btn--primary ac-btn--full ac-btn--lg">
					<?php esc_html_e( 'Create account', 'allcoach' ); ?>
				</button>
			</form>

			<?php if ( $loginUrl ) : ?>
				<p class="ac-auth__footer">
					<?php esc_html_e( 'Already have an account?', 'allcoach' ); ?>
					<a href="<?php echo esc_url( $loginUrl ); ?>"><?php esc_html_e( 'Sign in', 'allcoach' ); ?></a>
				</p>
			<?php endif; ?>
		</div>
	</div>
</div>
