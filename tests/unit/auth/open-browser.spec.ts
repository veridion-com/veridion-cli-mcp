import { spawn } from 'node:child_process';
import { openBrowser } from '../../../src/auth/open-browser';

jest.mock('node:child_process', () => ({ spawn: jest.fn() }));

const URL_WITH_QUERY = 'https://auth.veridion.com/oauth2/authorize?client_id=veridion-cli-mcp&state=a&scope=openid';

describe('openBrowser', () => {
    const spawnMock = spawn as jest.MockedFunction<typeof spawn>;
    const child = { on: jest.fn(), unref: jest.fn() };

    beforeEach(() => {
        spawnMock.mockReset().mockReturnValue(child as never);
        child.on.mockClear();
        child.unref.mockClear();
    });

    it.each([
        ['darwin', 'open', [URL_WITH_QUERY]],
        ['win32', 'rundll32', ['url.dll,FileProtocolHandler', URL_WITH_QUERY]],
        ['linux', 'xdg-open', [URL_WITH_QUERY]],
    ] as const)('on %s runs %s with the URL as a single argument, without a shell', (platform, command, args) => {
        openBrowser(URL_WITH_QUERY, platform);

        expect(spawnMock).toHaveBeenCalledWith(command, args, { stdio: 'ignore', detached: true });
        expect(child.unref).toHaveBeenCalled();
    });

    it('swallows a missing browser command, since the URL is also printed', () => {
        openBrowser(URL_WITH_QUERY, 'linux');

        const [event, handler] = child.on.mock.calls[0];
        expect(event).toBe('error');
        expect(() => handler(new Error('ENOENT'))).not.toThrow();
    });
});
