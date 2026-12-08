import { join } from 'node:path';
import { loadConfig } from '../../../src/cli/load-config';

describe('loadConfig', () => {
    it('uses the hosted Veridion MCP and a session file in the home directory by default', () => {
        const config = loadConfig({}, '/home/ana');

        expect(config.mcpUrl.toString()).toBe('https://data.veridion.com/mcp');
        expect(config.sessionFile).toBe(join('/home/ana', '.veridion', 'mcp-session.json'));
    });

    it('takes the MCP URL from VERIDION_MCP_URL', () => {
        const config = loadConfig({ VERIDION_MCP_URL: 'https://data-dev.veridion.com/mcp' }, '/home/ana');

        expect(config.mcpUrl.toString()).toBe('https://data-dev.veridion.com/mcp');
    });

    it('allows plain http for a local server', () => {
        expect(loadConfig({ VERIDION_MCP_URL: 'http://localhost:8000/mcp' }, '/h').mcpUrl.port).toBe('8000');
    });

    it('refuses plain http for a remote server', () => {
        expect(() => loadConfig({ VERIDION_MCP_URL: 'http://data.veridion.com/mcp' }, '/h')).toThrow('must use https');
    });
});
