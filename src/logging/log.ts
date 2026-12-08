import { LOG_PREFIX } from './log.constant';

export function log(message: string): void {
    process.stderr.write(`${LOG_PREFIX} ${message}\n`);
}
