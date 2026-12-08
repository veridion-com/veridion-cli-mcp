import type {
    OAuthClientInformationContext,
    OAuthClientMetadata,
    OAuthClientProvider,
    OAuthDiscoveryState,
    StoredOAuthClientInformation,
    StoredOAuthTokens,
} from '@modelcontextprotocol/client';
import { CLIENT_ID, CLIENT_NAME, EXPIRY_MARGIN_MS, REQUESTED_SCOPE } from './auth.constant';
import { NO_AUTHORIZATION_URL_MESSAGE, NO_CODE_VERIFIER_MESSAGE } from './auth-messages.constant';
import { SessionStore } from './session-store';

export class VeridionOAuthProvider implements OAuthClientProvider {
    private callbackUrl?: URL;
    private signInState?: string;
    private verifier?: string;
    private discovery?: OAuthDiscoveryState;
    private authorizationUrl?: URL;

    constructor(
        private readonly store: SessionStore,
        private readonly now: () => number = Date.now,
    ) {}

    beginSignIn(callbackUrl: URL, state: string): void {
        this.callbackUrl = callbackUrl;
        this.signInState = state;
        this.verifier = undefined;
        this.authorizationUrl = undefined;
    }

    takeAuthorizationUrl(): URL {
        const url = this.authorizationUrl;
        this.authorizationUrl = undefined;
        if (!url) {
            throw new Error(NO_AUTHORIZATION_URL_MESSAGE);
        }

        return url;
    }

    get redirectUrl(): string | undefined {
        return this.callbackUrl?.toString();
    }

    get clientMetadata(): OAuthClientMetadata {
        return {
            client_name: CLIENT_NAME,
            redirect_uris: this.callbackUrl ? [this.callbackUrl.toString()] : [],
            grant_types: ['authorization_code'],
            response_types: ['code'],
            token_endpoint_auth_method: 'none',
            scope: REQUESTED_SCOPE,
        };
    }

    state(): string {
        return this.signInState ?? '';
    }

    clientInformation(context?: OAuthClientInformationContext): StoredOAuthClientInformation {
        return { client_id: CLIENT_ID, issuer: context?.issuer };
    }

    async tokens(): Promise<StoredOAuthTokens | undefined> {
        const session = await this.store.session();
        if (!session) {
            return undefined;
        }

        return {
            access_token: session.accessToken,
            token_type: session.tokenType,
            expires_in:
                session.expiresAt === undefined
                    ? undefined
                    : Math.max(0, Math.floor((session.expiresAt - EXPIRY_MARGIN_MS - this.now()) / 1000)),
            scope: session.scope,
            issuer: session.issuer,
        };
    }

    async saveTokens(tokens: StoredOAuthTokens): Promise<void> {
        await this.store.save(tokens);
    }

    redirectToAuthorization(authorizationUrl: URL): void {
        this.authorizationUrl = authorizationUrl;
    }

    saveCodeVerifier(codeVerifier: string): void {
        this.verifier = codeVerifier;
    }

    codeVerifier(): string {
        if (!this.verifier) {
            throw new Error(NO_CODE_VERIFIER_MESSAGE);
        }

        return this.verifier;
    }

    saveDiscoveryState(state: OAuthDiscoveryState): void {
        this.discovery = state;
    }

    discoveryState(): OAuthDiscoveryState | undefined {
        return this.discovery;
    }

    async invalidateCredentials(scope: 'all' | 'client' | 'tokens' | 'verifier' | 'discovery'): Promise<void> {
        if (scope === 'all' || scope === 'tokens') {
            await this.store.clear();
        }
        if (scope === 'all' || scope === 'verifier') {
            this.verifier = undefined;
        }
        if (scope === 'all' || scope === 'discovery') {
            this.discovery = undefined;
        }
    }
}
