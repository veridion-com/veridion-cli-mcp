export const INITIALIZE_METHOD = 'initialize';

export const FORWARD_FAILED_MESSAGE = (error: unknown): string =>
    `Could not reach Veridion: ${error instanceof Error ? error.message : String(error)}`;
export const DELIVER_FAILED_MESSAGE = (error: unknown): string =>
    `Could not pass a Veridion reply to your AI assistant: ${error instanceof Error ? error.message : String(error)}`;
export const TRANSPORT_ERROR_MESSAGE = (side: string, error: Error): string =>
    `${side} connection error: ${error.message}`;
