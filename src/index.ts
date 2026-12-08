#!/usr/bin/env node
import { log } from './logging/log';
import { main } from './main';

main(process.argv.slice(2)).catch((error: unknown) => {
    log(error instanceof Error ? error.message : String(error));
    process.exitCode = 1;
});
