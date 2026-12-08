export const UNKNOWN_COMMAND_MESSAGE = (command: string): string =>
    `Unknown command "${command}". Run with no command to start the server, or use "login" or "logout".`;

export const INSECURE_MCP_URL_MESSAGE = (url: string): string =>
    `${url} must use https (http is allowed only for localhost).`;

export const SIGNED_OUT_MESSAGE = 'Signed out of Veridion.';
export const NOT_SIGNED_IN_MESSAGE = 'You were not signed in to Veridion.';
