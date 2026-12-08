import { chmod, mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
import type { StoredOAuthTokens } from '@modelcontextprotocol/client';
import { EXPIRY_MARGIN_MS, SESSION_DIR_MODE, SESSION_FILE_MODE } from './auth.constant';
import { ISessionFile, IStoredSession } from './session-store.interface';

export class SessionStore {
    constructor(
        private readonly file: string,
        private readonly mcpUrl: string,
        private readonly now: () => number = Date.now,
    ) {}

    async accessToken(): Promise<string | undefined> {
        return (await this.session())?.accessToken;
    }

    async session(): Promise<IStoredSession | undefined> {
        const session = (await this.readAll())[this.mcpUrl];
        if (!session || this.isExpired(session)) {
            return undefined;
        }

        return session;
    }

    async save(tokens: StoredOAuthTokens): Promise<void> {
        const sessions = await this.readAll();
        sessions[this.mcpUrl] = {
            accessToken: tokens.access_token,
            tokenType: tokens.token_type,
            expiresAt: tokens.expires_in === undefined ? undefined : this.now() + tokens.expires_in * 1000,
            scope: tokens.scope,
            issuer: tokens.issuer,
        };
        await this.writeAll(sessions);
    }

    async clear(): Promise<boolean> {
        return this.remove(() => true);
    }

    async clearIfToken(accessToken: string | undefined): Promise<void> {
        await this.remove((session) => session.accessToken === accessToken);
    }

    private async remove(shouldRemove: (session: IStoredSession) => boolean): Promise<boolean> {
        const sessions = await this.readAll();
        const session = sessions[this.mcpUrl];
        if (!session || !shouldRemove(session)) {
            return false;
        }

        delete sessions[this.mcpUrl];
        await this.writeAll(sessions);
        return true;
    }

    private isExpired(session: IStoredSession): boolean {
        return session.expiresAt !== undefined && session.expiresAt - EXPIRY_MARGIN_MS <= this.now();
    }

    private async readAll(): Promise<ISessionFile> {
        try {
            return JSON.parse(await readFile(this.file, 'utf8')) as ISessionFile;
        } catch {
            return {};
        }
    }

    private async writeAll(sessions: ISessionFile): Promise<void> {
        await mkdir(dirname(this.file), { recursive: true, mode: SESSION_DIR_MODE });
        await writeFile(this.file, JSON.stringify(sessions, null, 4), { mode: SESSION_FILE_MODE });
        await chmod(this.file, SESSION_FILE_MODE);
    }
}
