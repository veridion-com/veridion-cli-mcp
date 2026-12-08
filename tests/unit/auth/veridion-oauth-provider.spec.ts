import { SessionStore } from '../../../src/auth/session-store';
import { VeridionOAuthProvider } from '../../../src/auth/veridion-oauth-provider';

const NOW = 1_700_000_000_000;
const CALLBACK_URL = new URL('http://127.0.0.1:53111/callback');

describe('VeridionOAuthProvider', () => {
    let store: jest.Mocked<Pick<SessionStore, 'session' | 'save' | 'clear'>>;
    let provider: VeridionOAuthProvider;

    beforeEach(() => {
        store = { session: jest.fn(), save: jest.fn(), clear: jest.fn() };
        provider = new VeridionOAuthProvider(store as unknown as SessionStore, () => NOW);
    });

    it('is the pre-registered public client: fixed client id, no secret, bound to the discovered issuer', () => {
        expect(provider.clientInformation({ issuer: 'https://auth.veridion.com' })).toEqual({
            client_id: 'veridion-cli-mcp',
            issuer: 'https://auth.veridion.com',
        });
        expect(provider.clientMetadata).toMatchObject({
            grant_types: ['authorization_code'],
            token_endpoint_auth_method: 'none',
            scope: 'openid profile api:use',
        });
    });

    it('has no redirect URL until a sign-in begins, then uses the loopback callback and state', () => {
        expect(provider.redirectUrl).toBeUndefined();

        provider.beginSignIn(CALLBACK_URL, 'state-1');

        expect(provider.redirectUrl).toBe(CALLBACK_URL.toString());
        expect(provider.clientMetadata.redirect_uris).toEqual([CALLBACK_URL.toString()]);
        expect(provider.state()).toBe('state-1');
    });

    it('keeps the authorization URL for the sign-in to open, once', () => {
        const url = new URL('https://auth.veridion.com/oauth2/authorize?client_id=veridion-cli-mcp');
        provider.redirectToAuthorization(url);

        expect(provider.takeAuthorizationUrl()).toBe(url);
        expect(() => provider.takeAuthorizationUrl()).toThrow('did not return a sign-in page');
    });

    it('forgets the code verifier when a new sign-in begins', () => {
        provider.saveCodeVerifier('v1');
        expect(provider.codeVerifier()).toBe('v1');

        provider.beginSignIn(CALLBACK_URL, 'state-2');

        expect(() => provider.codeVerifier()).toThrow('No sign-in is in progress');
    });

    it('reads tokens from the session store with the time left', async () => {
        store.session.mockResolvedValue({
            accessToken: 'veridion_a',
            tokenType: 'Bearer',
            expiresAt: NOW + 600_000,
            issuer: 'https://auth.veridion.com',
        });

        expect(await provider.tokens()).toEqual({
            access_token: 'veridion_a',
            token_type: 'Bearer',
            expires_in: 540,
            scope: undefined,
            issuer: 'https://auth.veridion.com',
        });
    });

    it('has no tokens when the store has no session', async () => {
        store.session.mockResolvedValue(undefined);

        expect(await provider.tokens()).toBeUndefined();
    });

    it('saves tokens to the session store', async () => {
        await provider.saveTokens({ access_token: 'veridion_a', token_type: 'Bearer' });

        expect(store.save).toHaveBeenCalledWith({ access_token: 'veridion_a', token_type: 'Bearer' });
    });

    it('keeps discovery state in memory for the callback leg', () => {
        const state = { authorizationServerUrl: 'https://auth.veridion.com' };
        provider.saveDiscoveryState(state);

        expect(provider.discoveryState()).toBe(state);
    });

    it('invalidates only what it is asked to', async () => {
        provider.saveCodeVerifier('v1');
        provider.saveDiscoveryState({ authorizationServerUrl: 'https://auth.veridion.com' });

        await provider.invalidateCredentials('discovery');
        expect(provider.discoveryState()).toBeUndefined();
        expect(provider.codeVerifier()).toBe('v1');
        expect(store.clear).not.toHaveBeenCalled();

        await provider.invalidateCredentials('all');
        expect(store.clear).toHaveBeenCalled();
        expect(() => provider.codeVerifier()).toThrow();
    });
});
