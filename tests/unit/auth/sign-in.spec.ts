import { auth } from '@modelcontextprotocol/client';
import { CallbackServer } from '../../../src/auth/callback-server';
import { SessionStore } from '../../../src/auth/session-store';
import { SignIn } from '../../../src/auth/sign-in';
import { VeridionOAuthProvider } from '../../../src/auth/veridion-oauth-provider';

jest.mock('@modelcontextprotocol/client', () => ({ auth: jest.fn() }));

const MCP_URL = new URL('https://data.veridion.com/mcp');
const CALLBACK_URL = new URL('http://127.0.0.1:53111/callback');
const AUTHORIZE_URL = new URL('https://auth.veridion.com/oauth2/authorize?client_id=veridion-cli-mcp');

describe('SignIn', () => {
    const authMock = auth as jest.MockedFunction<typeof auth>;
    let provider: VeridionOAuthProvider;
    let callbackServer: jest.Mocked<Pick<CallbackServer, 'start' | 'waitForCallback' | 'stop'>>;
    let openUrl: jest.Mock;
    let signIn: SignIn;

    beforeEach(() => {
        jest.spyOn(process.stderr, 'write').mockImplementation(() => true);
        provider = new VeridionOAuthProvider({} as SessionStore);
        callbackServer = {
            start: jest.fn().mockResolvedValue(CALLBACK_URL),
            waitForCallback: jest
                .fn()
                .mockResolvedValue(new URLSearchParams('code=c1&state=s&iss=https://auth.veridion.com')),
            stop: jest.fn().mockResolvedValue(undefined),
        };
        openUrl = jest.fn();
        authMock.mockReset().mockImplementation(async (p, options) => {
            if (options.authorizationCode) {
                return 'AUTHORIZED';
            }
            p.redirectToAuthorization(AUTHORIZE_URL);
            return 'REDIRECT';
        });
        signIn = new SignIn(provider, callbackServer as unknown as CallbackServer, MCP_URL, openUrl, 1_000);
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('opens the sign-in page, waits for the callback and exchanges the code', async () => {
        await signIn.ensureSignedIn();

        expect(provider.redirectUrl).toBe(CALLBACK_URL.toString());
        expect(openUrl).toHaveBeenCalledWith(AUTHORIZE_URL.toString());
        expect(callbackServer.waitForCallback).toHaveBeenCalledWith(provider.state(), 1_000);
        expect(provider.state()).toMatch(/^[A-Za-z0-9_-]{43}$/);
        expect(authMock).toHaveBeenLastCalledWith(provider, {
            serverUrl: MCP_URL,
            authorizationCode: 'c1',
            iss: 'https://auth.veridion.com',
        });
        expect(callbackServer.stop).toHaveBeenCalled();
    });

    it('prints the sign-in URL in case no browser opens', async () => {
        await signIn.ensureSignedIn();

        expect(process.stderr.write).toHaveBeenCalledWith(expect.stringContaining(AUTHORIZE_URL.toString()));
    });

    it('runs one sign-in for calls that arrive while one is in progress', async () => {
        await Promise.all([signIn.ensureSignedIn(), signIn.ensureSignedIn(), signIn.ensureSignedIn()]);

        expect(openUrl).toHaveBeenCalledTimes(1);
        expect(authMock).toHaveBeenCalledTimes(2);
    });

    it('stops listening and lets the next call try again when the sign-in fails', async () => {
        callbackServer.waitForCallback.mockRejectedValueOnce(new Error('Veridion sign-in timed out.'));

        await expect(signIn.ensureSignedIn()).rejects.toThrow('timed out');
        expect(callbackServer.stop).toHaveBeenCalled();

        await signIn.ensureSignedIn();
        expect(openUrl).toHaveBeenCalledTimes(2);
    });

    it('uses a new state for every sign-in', async () => {
        await signIn.ensureSignedIn();
        const firstState = provider.state();
        await signIn.ensureSignedIn();

        expect(provider.state()).not.toBe(firstState);
    });

    it('skips the browser when the server authorizes without one', async () => {
        authMock.mockResolvedValueOnce('AUTHORIZED');

        await signIn.ensureSignedIn();

        expect(openUrl).not.toHaveBeenCalled();
        expect(callbackServer.stop).toHaveBeenCalled();
    });
});
