<?php

declare(strict_types=1);

namespace AllCoach\API\Controllers\V1;

defined( 'ABSPATH' ) || exit;

use AllCoach\API\RestController;
use AllCoach\Application\Auth\LoginDTO;
use AllCoach\Application\Auth\LoginService;
use AllCoach\Application\Client\ClientDTO;
use AllCoach\Application\Client\CreateClientService;
use AllCoach\Application\Coach\CoachDTO;
use AllCoach\Application\Coach\CreateCoachService;
use AllCoach\Core\RoleManager;

class AuthController extends RestController {

	protected string $restBase = 'auth';

	public function __construct(
		private readonly CreateClientService $createClientService,
		private readonly CreateCoachService $createCoachService,
		private readonly LoginService $loginService,
	) {}

	public function registerRoutes(): void {
		register_rest_route(
			$this->namespace,
			'/' . $this->restBase . '/register-client',
			[
				[
					'methods'             => \WP_REST_Server::CREATABLE,
					'callback'            => [ $this, 'registerClient' ],
					'permission_callback' => '__return_true',
					'args'                => [
						'first_name' => $this->argString(
							description: __( 'Client first name.', 'allcoach' ),
							required: false,
						),
						'last_name'  => $this->argString(
							description: __( 'Client last name.', 'allcoach' ),
							required: false,
						),
						'email'    => $this->argString(
							description: __( 'Client email address.', 'allcoach' ),
							required: true,
						),
						'password' => [
							'description'       => __( 'Password for the new account.', 'allcoach' ),
							'type'              => 'string',
							'required'          => true,
							'sanitize_callback' => fn( $v ) => (string) $v,
							'validate_callback' => 'rest_validate_request_arg',
							'minLength'         => 8,
						],
						'phone'    => $this->argString(
							description: __( 'Client phone number.', 'allcoach' ),
							required: false,
						),
						'notes'    => $this->argString(
							description: __( 'Internal notes.', 'allcoach' ),
							required: false,
						),
						'coach_id' => $this->argInteger(
							description: __( 'Optional coach ID to associate with this client.', 'allcoach' ),
							required: false,
							min: 1,
						),
					],
				],
			]
		);

		register_rest_route(
			$this->namespace,
			'/' . $this->restBase . '/register-coach',
			[
				[
					'methods'             => \WP_REST_Server::CREATABLE,
					'callback'            => [ $this, 'registerCoach' ],
					'permission_callback' => '__return_true',
					'args'                => [
						'name'     => $this->argString(
							description: __( 'Coach full name.', 'allcoach' ),
							required: true,
						),
						'email'    => $this->argString(
							description: __( 'Coach email address.', 'allcoach' ),
							required: true,
						),
						'password' => [
							'description'       => __( 'Password for the new account.', 'allcoach' ),
							'type'              => 'string',
							'required'          => true,
							'sanitize_callback' => fn( $v ) => (string) $v,
							'validate_callback' => 'rest_validate_request_arg',
							'minLength'         => 8,
						],
						'bio'      => $this->argString(
							description: __( 'Short coach bio.', 'allcoach' ),
							required: false,
						),
					],
				],
			]
		);

		register_rest_route(
			$this->namespace,
			'/' . $this->restBase . '/login',
			[
				[
					'methods'             => \WP_REST_Server::CREATABLE,
					'callback'            => [ $this, 'login' ],
					'permission_callback' => '__return_true',
					'args'                => [
						'login'    => $this->argString(
							description: __( 'Username or email.', 'allcoach' ),
							required: true,
						),
						'password' => [
							'description'       => __( 'Account password.', 'allcoach' ),
							'type'              => 'string',
							'required'          => true,
							'sanitize_callback' => fn( $v ) => (string) $v,
							'validate_callback' => 'rest_validate_request_arg',
						],
						'role'     => $this->argEnum(
							description: __( 'Expected role for this login (client or coach).', 'allcoach' ),
							values: [ 'client', 'coach' ],
							required: false,
						),
					],
				],
			]
		);

		register_rest_route(
			$this->namespace,
			'/' . $this->restBase . '/logout',
			[
				[
					'methods'             => \WP_REST_Server::CREATABLE,
					'callback'            => [ $this, 'logout' ],
					'permission_callback' => fn() => is_user_logged_in(),
				],
			]
		);

		register_rest_route(
			$this->namespace,
			'/' . $this->restBase . '/me',
			[
				[
					'methods'             => \WP_REST_Server::READABLE,
					'callback'            => [ $this, 'me' ],
					'permission_callback' => fn() => is_user_logged_in(),
				],
			]
		);
	}

	public function registerClient( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$data = $request->get_params();

		try {
			$password = (string) ( $data['password'] ?? '' );

			$dto    = ClientDTO::fromArray( $data );
			$client = $this->createClientService->execute( $dto );

			if ( $password !== '' ) {
				wp_set_password( $password, (int) $client->getId() );
			}

			return $this->successResponse(
				[
					'id'         => $client->getId(),
					'first_name' => $client->getFirstName(),
					'last_name'  => $client->getLastName(),
					'name'       => $client->getName(),
					'email'      => $client->getEmail(),
					'role'       => RoleManager::ROLE_CLIENT,
				],
				201
			);
		} catch ( \Throwable $e ) {
			return $this->exceptionToResponse( $e );
		}
	}

	public function registerCoach( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$data = $request->get_params();

		try {
			$password = (string) ( $data['password'] ?? '' );

			$dto   = CoachDTO::fromArray( $data );
			$coach = $this->createCoachService->execute( $dto );

			if ( $password !== '' ) {
				wp_set_password( $password, (int) $coach->getId() );
			}

			return $this->successResponse(
				[
					'id'    => $coach->getId(),
					'name'  => $coach->getName(),
					'email' => $coach->getEmail(),
					'role'  => RoleManager::ROLE_COACH,
				],
				201
			);
		} catch ( \Throwable $e ) {
			return $this->exceptionToResponse( $e );
		}
	}

	public function login( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$data = $request->get_params();

		try {
			$dto  = LoginDTO::fromArray( $data );
			$user = $this->loginService->execute( $dto );

			return $this->successResponse(
				[
					'id'    => $user->ID,
					'name'  => $user->display_name,
					'email' => $user->user_email,
					'roles' => (array) $user->roles,
				]
			);
		} catch ( \Throwable $e ) {
			return $this->exceptionToResponse( $e );
		}
	}

	public function logout( \WP_REST_Request $request ): \WP_REST_Response {
		wp_logout();
		return $this->successResponse(
			[
				'logged_out' => true,
			]
		);
	}

	public function me( \WP_REST_Request $request ): \WP_REST_Response|\WP_Error {
		$user = wp_get_current_user();
		if ( ! $user || ! $user->exists() ) {
			return $this->forbiddenResponse();
		}

		return $this->successResponse(
			[
				'id'        => $user->ID,
				'name'      => $user->display_name,
				'email'     => $user->user_email,
				'roles'     => (array) $user->roles,
				'is_client' => in_array( RoleManager::ROLE_CLIENT, (array) $user->roles, true ),
				'is_coach'  => in_array( RoleManager::ROLE_COACH, (array) $user->roles, true ),
			]
		);
	}
}
