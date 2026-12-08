export const CLI_COMMANDS = ['serve', 'login', 'logout'] as const;

export const DEFAULT_MCP_URL = 'https://data.veridion.com/mcp';
export const MCP_URL_ENV = 'VERIDION_MCP_URL';

export const SESSION_DIR_NAME = '.veridion';
export const SESSION_FILE_NAME = 'mcp-session.json';

export const LOCAL_HOSTS: readonly string[] = ['localhost', '127.0.0.1', '[::1]'];
