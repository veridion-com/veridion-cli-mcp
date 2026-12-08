export interface IStoredSession {
    accessToken: string;
    tokenType: string;
    expiresAt?: number;
    scope?: string;
    issuer?: string;
}

export interface ISessionFile {
    [mcpUrl: string]: IStoredSession;
}
