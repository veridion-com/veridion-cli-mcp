import { StreamableHTTPClientTransport } from '@modelcontextprotocol/client';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { CallbackServer } from './auth/callback-server';
import { SessionStore } from './auth/session-store';
import { SignIn } from './auth/sign-in';
import { VeridionOAuthProvider } from './auth/veridion-oauth-provider';
import { NOT_SIGNED_IN_MESSAGE, SIGNED_OUT_MESSAGE } from './cli/cli-messages.constant';
import { loadConfig } from './cli/load-config';
import { parseCommand } from './cli/parse-command';
import { log } from './logging/log';
import { Relay } from './relay/relay';

export async function main(argv: readonly string[]): Promise<void> {
    const command = parseCommand(argv);
    const { mcpUrl, sessionFile } = loadConfig();
    const store = new SessionStore(sessionFile, mcpUrl.toString());

    if (command === 'logout') {
        log((await store.clear()) ? SIGNED_OUT_MESSAGE : NOT_SIGNED_IN_MESSAGE);
        return;
    }

    const signIn = new SignIn(new VeridionOAuthProvider(store), new CallbackServer(), mcpUrl);

    if (command === 'login') {
        await store.clear();
        await signIn.ensureSignedIn();
        return;
    }

    const remote = new StreamableHTTPClientTransport(mcpUrl, { authProvider: { token: () => store.accessToken() } });
    const relay = new Relay(new StdioServerTransport(), remote, store, signIn);
    process.stdin.once('end', () => void relay.close().finally(() => process.exit(0)));
    await relay.start();
}
