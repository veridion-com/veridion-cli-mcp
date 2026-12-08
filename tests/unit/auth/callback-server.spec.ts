import { CallbackServer } from '../../../src/auth/callback-server';

describe('CallbackServer', () => {
    let server: CallbackServer;
    let callbackUrl: URL;

    beforeEach(async () => {
        server = new CallbackServer();
        callbackUrl = await server.start();
    });

    afterEach(async () => {
        await server.stop();
    });

    const visit = (query: string, path = callbackUrl.pathname): Promise<Response> =>
        fetch(`${callbackUrl.origin}${path}?${query}`);

    it('listens on the IPv4 loopback address with a free port', () => {
        expect(callbackUrl.hostname).toBe('127.0.0.1');
        expect(callbackUrl.pathname).toBe('/callback');
        expect(Number(callbackUrl.port)).toBeGreaterThan(0);
    });

    it('hands back the callback parameters when the state matches', async () => {
        const callback = server.waitForCallback('s1', 5_000);

        const response = await visit('code=abc&state=s1&iss=https%3A%2F%2Fauth.veridion.com');

        expect(response.status).toBe(200);
        expect(await response.text()).toContain('Signed in to Veridion');
        const params = await callback;
        expect(params.get('code')).toBe('abc');
        expect(params.get('iss')).toBe('https://auth.veridion.com');
    });

    it('ignores a callback with another state and keeps waiting', async () => {
        const callback = server.waitForCallback('s1', 5_000);

        expect((await visit('code=evil&state=other')).status).toBe(404);
        await visit('code=abc&state=s1');

        expect((await callback).get('code')).toBe('abc');
    });

    it('ignores other paths', async () => {
        server.waitForCallback('s1', 5_000).catch(() => undefined);

        expect((await visit('code=abc&state=s1', '/other')).status).toBe(404);
    });

    it('fails the sign-in when the server sends an error instead of a code', async () => {
        const outcome = expect(server.waitForCallback('s1', 5_000)).rejects.toThrow('sign-in was not completed');

        const response = await visit('error=access_denied&error_description=%3Cscript%3E&state=s1');

        expect(response.status).toBe(400);
        expect(await response.text()).not.toContain('<script>');
        await outcome;
    });

    it('gives up after the timeout', async () => {
        await expect(server.waitForCallback('s1', 10)).rejects.toThrow('timed out');
    });

    it('cancels the previous wait when a new sign-in starts', async () => {
        const first = server.waitForCallback('s1', 5_000);
        const second = server.waitForCallback('s2', 5_000);

        await expect(first).rejects.toThrow('new Veridion sign-in');
        await visit('code=abc&state=s2');
        expect((await second).get('code')).toBe('abc');
    });

    it('cancels a pending wait when stopped', async () => {
        const callback = server.waitForCallback('s1', 5_000);

        await server.stop();

        await expect(callback).rejects.toThrow('cancelled');
    });
});
