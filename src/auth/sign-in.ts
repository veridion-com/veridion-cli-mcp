import { randomBytes } from 'node:crypto';
import { auth } from '@modelcontextprotocol/client';
import { log } from '../logging/log';
import { SIGN_IN_TIMEOUT_MS, STATE_BYTES } from './auth.constant';
import { SIGN_IN_PROMPT_MESSAGE, SIGNED_IN_MESSAGE } from './auth-messages.constant';
import { CallbackServer } from './callback-server';
import { openBrowser } from './open-browser';
import { VeridionOAuthProvider } from './veridion-oauth-provider';

export class SignIn {
    private inFlight?: Promise<void>;

    constructor(
        private readonly provider: VeridionOAuthProvider,
        private readonly callbackServer: CallbackServer,
        private readonly mcpUrl: URL,
        private readonly openUrl: (url: string) => void = openBrowser,
        private readonly timeoutMs: number = SIGN_IN_TIMEOUT_MS,
    ) {}

    ensureSignedIn(): Promise<void> {
        if (!this.inFlight) {
            this.inFlight = this.run().finally(() => {
                this.inFlight = undefined;
            });
        }

        return this.inFlight;
    }

    private async run(): Promise<void> {
        try {
            const state = randomBytes(STATE_BYTES).toString('base64url');
            this.provider.beginSignIn(await this.callbackServer.start(), state);

            const result = await auth(this.provider, { serverUrl: this.mcpUrl });
            if (result === 'AUTHORIZED') {
                return;
            }

            const authorizationUrl = this.provider.takeAuthorizationUrl().toString();
            const callback = this.callbackServer.waitForCallback(state, this.timeoutMs);
            log(SIGN_IN_PROMPT_MESSAGE(authorizationUrl));
            this.openUrl(authorizationUrl);

            const params = await callback;
            await auth(this.provider, {
                serverUrl: this.mcpUrl,
                authorizationCode: params.get('code') ?? undefined,
                iss: params.get('iss') ?? undefined,
            });
            log(SIGNED_IN_MESSAGE);
        } finally {
            await this.callbackServer.stop();
        }
    }
}
