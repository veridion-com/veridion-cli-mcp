import { createServer, IncomingMessage, Server, ServerResponse } from 'node:http';
import { AddressInfo } from 'node:net';
import { CALLBACK_PATH, LOOPBACK_HOST } from './auth.constant';
import {
    SIGN_IN_CANCELLED_MESSAGE,
    SIGN_IN_NOT_COMPLETED_MESSAGE,
    SIGN_IN_SUPERSEDED_MESSAGE,
    SIGN_IN_TIMED_OUT_MESSAGE,
} from './auth-messages.constant';
import { CONTENT_TYPE_HTML, SIGN_IN_FAILED_PAGE, SIGNED_IN_PAGE } from './callback-page.constant';
import { IPendingCallback } from './pending-callback.interface';

export class CallbackServer {
    private server?: Server;
    private pending?: IPendingCallback;

    async start(): Promise<URL> {
        if (!this.server) {
            this.server = await this.listen();
        }

        const { port } = this.server.address() as AddressInfo;
        return new URL(`http://${LOOPBACK_HOST}:${port}${CALLBACK_PATH}`);
    }

    waitForCallback(state: string, timeoutMs: number): Promise<URLSearchParams> {
        this.settlePending(new Error(SIGN_IN_SUPERSEDED_MESSAGE));

        return new Promise((resolve, reject) => {
            const timer = setTimeout(() => this.settlePending(new Error(SIGN_IN_TIMED_OUT_MESSAGE)), timeoutMs);
            this.pending = { state, resolve, reject, timer };
        });
    }

    async stop(): Promise<void> {
        this.settlePending(new Error(SIGN_IN_CANCELLED_MESSAGE));
        const server = this.server;
        this.server = undefined;
        if (server) {
            await new Promise<void>((resolve) => server.close(() => resolve()));
        }
    }

    private listen(): Promise<Server> {
        const server = createServer((request, response) => this.handleRequest(request, response));

        return new Promise((resolve, reject) => {
            server.once('error', reject);
            server.listen(0, LOOPBACK_HOST, () => resolve(server));
        });
    }

    private handleRequest(request: IncomingMessage, response: ServerResponse): void {
        const url = new URL(request.url ?? '/', `http://${LOOPBACK_HOST}`);
        const pending = this.pending;
        if (url.pathname !== CALLBACK_PATH || !pending || url.searchParams.get('state') !== pending.state) {
            response.writeHead(404).end();
            return;
        }

        if (!url.searchParams.has('code')) {
            this.respond(response, 400, SIGN_IN_FAILED_PAGE);
            this.settlePending(new Error(SIGN_IN_NOT_COMPLETED_MESSAGE));
            return;
        }

        this.respond(response, 200, SIGNED_IN_PAGE);
        this.settlePending(url.searchParams);
    }

    private respond(response: ServerResponse, status: number, html: string): void {
        response.writeHead(status, { 'content-type': CONTENT_TYPE_HTML, 'cache-control': 'no-store' }).end(html);
    }

    private settlePending(outcome: URLSearchParams | Error): void {
        const pending = this.pending;
        if (!pending) {
            return;
        }

        this.pending = undefined;
        clearTimeout(pending.timer);
        if (outcome instanceof Error) {
            pending.reject(outcome);
        } else {
            pending.resolve(outcome);
        }
    }
}
