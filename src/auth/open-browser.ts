import { spawn } from 'node:child_process';

export function openBrowser(url: string, platform: NodeJS.Platform = process.platform): void {
    const [command, args] = browserCommand(url, platform);
    const child = spawn(command, args, { stdio: 'ignore', detached: true });
    child.on('error', () => undefined);
    child.unref();
}

function browserCommand(url: string, platform: NodeJS.Platform): [string, string[]] {
    if (platform === 'darwin') {
        return ['open', [url]];
    }

    if (platform === 'win32') {
        return ['rundll32', ['url.dll,FileProtocolHandler', url]];
    }

    return ['xdg-open', [url]];
}
