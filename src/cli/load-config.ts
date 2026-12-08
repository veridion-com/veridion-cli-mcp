import { homedir } from 'node:os';
import { join } from 'node:path';
import { DEFAULT_MCP_URL, LOCAL_HOSTS, MCP_URL_ENV, SESSION_DIR_NAME, SESSION_FILE_NAME } from './cli.constant';
import { ICliConfig } from './cli-config.interface';
import { INSECURE_MCP_URL_MESSAGE } from './cli-messages.constant';

export function loadConfig(env: NodeJS.ProcessEnv = process.env, home: string = homedir()): ICliConfig {
    const mcpUrl = new URL(env[MCP_URL_ENV] || DEFAULT_MCP_URL);
    const isSecure =
        mcpUrl.protocol === 'https:' || (mcpUrl.protocol === 'http:' && LOCAL_HOSTS.includes(mcpUrl.hostname));
    if (!isSecure) {
        throw new Error(INSECURE_MCP_URL_MESSAGE(mcpUrl.toString()));
    }

    return { mcpUrl, sessionFile: join(home, SESSION_DIR_NAME, SESSION_FILE_NAME) };
}
