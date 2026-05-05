declare const __ALLCOACH_ADMIN__: {
	adminUrl: string;
	pluginUrl: string;
	currentUserId: number;
	isAdmin: boolean;
	nonce: string;
	version: string;
	currencies: Array<{
		code: string;
		decimalDigits: number;
		name: string;
		namePlural: string;
		rounding: number;
		symbol: string;
		symbolNative: string;
	}>;
	googleCallbackUrl: string;
	timezones: Array<{
		abbr: string;
		offset: number;
		text: string;
		utc: string[];
		value: string;
	}>;
	homeUrl: string;
	googleIntegration: {
		isConfigured: boolean;
		isConnected: boolean;
	};
};

declare module '*.pcss' {
	const content: Record<string, string>;
	export default content;
}
