import { mkdtemp, readFile, rm, stat, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { SessionStore } from '../../../src/auth/session-store';

const MCP_URL = 'https://data.veridion.com/mcp';
const OTHER_MCP_URL = 'https://data-dev.veridion.com/mcp';
const NOW = 1_700_000_000_000;

describe('SessionStore', () => {
    let dir: string;
    let file: string;
    let now: number;
    let store: SessionStore;

    beforeEach(async () => {
        dir = await mkdtemp(join(tmpdir(), 'veridion-session-'));
        file = join(dir, 'nested', 'mcp-session.json');
        now = NOW;
        store = new SessionStore(file, MCP_URL, () => now);
    });

    afterEach(async () => {
        await rm(dir, { recursive: true, force: true });
    });

    it('has no token before anyone signs in', async () => {
        expect(await store.accessToken()).toBeUndefined();
    });

    it('saves the access token, readable only by the user, and never a refresh token', async () => {
        await store.save({ access_token: 'veridion_a', token_type: 'Bearer', expires_in: 3600, refresh_token: 'r' });

        expect(await store.accessToken()).toBe('veridion_a');
        expect((await stat(file)).mode & 0o777).toBe(0o600);
        expect(await readFile(file, 'utf8')).not.toContain('"r"');
    });

    it('treats a token as gone one minute before it expires', async () => {
        await store.save({ access_token: 'veridion_a', token_type: 'Bearer', expires_in: 3600 });

        now = NOW + 3600_000 - 60_000 - 1;
        expect(await store.accessToken()).toBe('veridion_a');
        now = NOW + 3600_000 - 60_000;
        expect(await store.accessToken()).toBeUndefined();
    });

    it('keeps sessions for different MCP URLs apart', async () => {
        const other = new SessionStore(file, OTHER_MCP_URL, () => now);
        await store.save({ access_token: 'veridion_prod', token_type: 'Bearer' });
        await other.save({ access_token: 'veridion_dev', token_type: 'Bearer' });

        expect(await store.accessToken()).toBe('veridion_prod');
        expect(await other.clear()).toBe(true);
        expect(await store.accessToken()).toBe('veridion_prod');
    });

    it('clears only when the stored token is the one that was rejected', async () => {
        await store.save({ access_token: 'veridion_new', token_type: 'Bearer' });

        await store.clearIfToken('veridion_old');
        expect(await store.accessToken()).toBe('veridion_new');

        await store.clearIfToken('veridion_new');
        expect(await store.accessToken()).toBeUndefined();
    });

    it('reports whether there was a session to clear', async () => {
        expect(await store.clear()).toBe(false);
    });

    it('starts over when the file is not valid JSON', async () => {
        await store.save({ access_token: 'veridion_a', token_type: 'Bearer' });
        await writeFile(file, 'not json');

        expect(await store.accessToken()).toBeUndefined();
    });
});
