import { INTERNAL_ERROR, JSONRPCErrorResponse, RequestId } from '@modelcontextprotocol/client';

export function toJsonRpcError(id: RequestId, error: unknown): JSONRPCErrorResponse {
    return {
        jsonrpc: '2.0',
        id,
        error: { code: INTERNAL_ERROR, message: error instanceof Error ? error.message : String(error) },
    };
}
