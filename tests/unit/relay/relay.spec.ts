import { JSONRPCMessage, Transport, UnauthorizedError } from '@modelcontextprotocol/client';
import { SessionStore } from '../../../src/auth/session-store';
import { SignIn } from '../../../src/auth/sign-in';
import { Relay } from '../../../src/relay/relay';
import { IRemoteTransport } from '../../../src/relay/remote-transport.interface';

const TOOLS_LIST: JSONRPCMessage = { jsonrpc: '2.0', id: 2, method: 'tools/list' };
const INITIALIZED: JSONRPCMessage = { jsonrpc: '2.0', method: 'notifications/initialized' };

const flush = (): Promise<void> => new Promise((resolve) => setImmediate(resolve));

function fakeTransport(): jest.Mocked<IRemoteTransport> {
    return {
        start: jest.fn().mockResolvedValue(undefined),
        send: jest.fn().mockResolvedValue(undefined),
        close: jest.fn().mockResolvedValue(undefined),
        setProtocolVersion: jest.fn(),
    };
}

describe('Relay', () => {
    let local: jest.Mocked<Transport>;
    let remote: jest.Mocked<IRemoteTransport>;
    let store: jest.Mocked<Pick<SessionStore, 'accessToken' | 'clearIfToken'>>;
    let signIn: jest.Mocked<Pick<SignIn, 'ensureSignedIn'>>;
    let relay: Relay;

    const fromClient = async (message: JSONRPCMessage): Promise<void> => {
        local.onmessage!(message);
        await flush();
    };

    beforeEach(async () => {
        jest.spyOn(process.stderr, 'write').mockImplementation(() => true);
        local = fakeTransport();
        remote = fakeTransport();
        store = { accessToken: jest.fn().mockResolvedValue('veridion_a'), clearIfToken: jest.fn() };
        signIn = { ensureSignedIn: jest.fn().mockResolvedValue(undefined) };
        relay = new Relay(local, remote, store as unknown as SessionStore, signIn as unknown as SignIn);
        await relay.start();
    });

    afterEach(() => {
        jest.restoreAllMocks();
    });

    it('starts both sides', () => {
        expect(remote.start).toHaveBeenCalled();
        expect(local.start).toHaveBeenCalled();
    });

    it('forwards client messages to Veridion when signed in', async () => {
        await fromClient(TOOLS_LIST);

        expect(remote.send).toHaveBeenCalledWith(TOOLS_LIST);
        expect(signIn.ensureSignedIn).not.toHaveBeenCalled();
    });

    it('signs in before forwarding when there is no token', async () => {
        store.accessToken.mockResolvedValueOnce(undefined).mockResolvedValue('veridion_new');

        await fromClient(TOOLS_LIST);

        expect(signIn.ensureSignedIn).toHaveBeenCalledTimes(1);
        expect(remote.send).toHaveBeenCalledWith(TOOLS_LIST);
    });

    it('drops a rejected token, signs in again and retries once', async () => {
        store.accessToken
            .mockResolvedValueOnce('veridion_a')
            .mockResolvedValueOnce(undefined)
            .mockResolvedValue('veridion_new');
        remote.send.mockRejectedValueOnce(new UnauthorizedError()).mockResolvedValueOnce(undefined);

        await fromClient(TOOLS_LIST);

        expect(store.clearIfToken).toHaveBeenCalledWith('veridion_a');
        expect(signIn.ensureSignedIn).toHaveBeenCalledTimes(1);
        expect(remote.send).toHaveBeenCalledTimes(2);
        expect(local.send).not.toHaveBeenCalled();
    });

    it('answers a request with a JSON-RPC error when it still cannot get through', async () => {
        store.accessToken.mockResolvedValue(undefined);
        signIn.ensureSignedIn.mockRejectedValue(new Error('Veridion sign-in timed out.'));

        await fromClient(TOOLS_LIST);

        expect(remote.send).not.toHaveBeenCalled();
        expect(local.send).toHaveBeenCalledWith({
            jsonrpc: '2.0',
            id: 2,
            error: { code: -32603, message: 'Veridion sign-in timed out.' },
        });
    });

    it('does not answer a failed notification, since notifications have no reply', async () => {
        remote.send.mockRejectedValue(new Error('network down'));

        await fromClient(INITIALIZED);

        expect(local.send).not.toHaveBeenCalled();
    });

    it('passes Veridion messages back to the client', async () => {
        const reply: JSONRPCMessage = { jsonrpc: '2.0', id: 2, result: { tools: [] } };

        remote.onmessage!(reply);
        await flush();

        expect(local.send).toHaveBeenCalledWith(reply);
        expect(remote.setProtocolVersion).not.toHaveBeenCalled();
    });

    it('adopts the protocol version Veridion negotiates in its initialize reply', async () => {
        await fromClient({ jsonrpc: '2.0', id: 1, method: 'initialize', params: {} });

        remote.onmessage!({ jsonrpc: '2.0', id: 1, result: { protocolVersion: '2025-11-25' } });
        await flush();

        expect(remote.setProtocolVersion).toHaveBeenCalledWith('2025-11-25');
    });

    it('closes both sides once when the client goes away', async () => {
        local.onclose!();
        await relay.close();

        expect(remote.close).toHaveBeenCalledTimes(1);
        expect(local.close).toHaveBeenCalledTimes(1);
    });
});
