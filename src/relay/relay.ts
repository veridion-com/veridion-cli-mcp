import {
    isJSONRPCRequest,
    isJSONRPCResultResponse,
    JSONRPCMessage,
    RequestId,
    Transport,
    UnauthorizedError,
} from '@modelcontextprotocol/client';
import { SessionStore } from '../auth/session-store';
import { SignIn } from '../auth/sign-in';
import { log } from '../logging/log';
import { toJsonRpcError } from './json-rpc-error';
import {
    DELIVER_FAILED_MESSAGE,
    FORWARD_FAILED_MESSAGE,
    INITIALIZE_METHOD,
    TRANSPORT_ERROR_MESSAGE,
} from './relay.constant';
import { IRemoteTransport } from './remote-transport.interface';

export class Relay {
    private readonly initializeIds = new Set<RequestId>();
    private closed = false;

    constructor(
        private readonly local: Transport,
        private readonly remote: IRemoteTransport,
        private readonly store: SessionStore,
        private readonly signIn: SignIn,
    ) {}

    async start(): Promise<void> {
        this.local.onmessage = (message) => void this.handleLocalMessage(message);
        this.remote.onmessage = (message) => void this.handleRemoteMessage(message);
        this.local.onerror = (error) => log(TRANSPORT_ERROR_MESSAGE('Local', error));
        this.remote.onerror = (error) => log(TRANSPORT_ERROR_MESSAGE('Veridion', error));
        this.local.onclose = () => void this.close();

        await this.remote.start();
        await this.local.start();
    }

    async close(): Promise<void> {
        if (this.closed) {
            return;
        }

        this.closed = true;
        await Promise.allSettled([this.remote.close(), this.local.close()]);
    }

    private async handleLocalMessage(message: JSONRPCMessage): Promise<void> {
        if (isJSONRPCRequest(message) && message.method === INITIALIZE_METHOD) {
            this.initializeIds.add(message.id);
        }

        try {
            await this.sendSignedIn(message);
        } catch (error) {
            log(FORWARD_FAILED_MESSAGE(error));
            if (isJSONRPCRequest(message)) {
                await this.deliver(toJsonRpcError(message.id, error));
            }
        }
    }

    private async handleRemoteMessage(message: JSONRPCMessage): Promise<void> {
        if (isJSONRPCResultResponse(message) && this.initializeIds.delete(message.id)) {
            const protocolVersion = message.result.protocolVersion;
            if (typeof protocolVersion === 'string') {
                this.remote.setProtocolVersion(protocolVersion);
            }
        }

        await this.deliver(message);
    }

    private async sendSignedIn(message: JSONRPCMessage): Promise<void> {
        const token = await this.tokenOrSignIn();
        try {
            await this.remote.send(message);
        } catch (error) {
            if (!(error instanceof UnauthorizedError)) {
                throw error;
            }

            await this.store.clearIfToken(token);
            await this.tokenOrSignIn();
            await this.remote.send(message);
        }
    }

    private async tokenOrSignIn(): Promise<string | undefined> {
        const token = await this.store.accessToken();
        if (token) {
            return token;
        }

        await this.signIn.ensureSignedIn();
        return this.store.accessToken();
    }

    private async deliver(message: JSONRPCMessage): Promise<void> {
        try {
            await this.local.send(message);
        } catch (error) {
            log(DELIVER_FAILED_MESSAGE(error));
        }
    }
}
