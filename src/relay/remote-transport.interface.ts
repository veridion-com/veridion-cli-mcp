import type { Transport } from '@modelcontextprotocol/client';

export interface IRemoteTransport extends Transport {
    setProtocolVersion(version: string): void;
}
