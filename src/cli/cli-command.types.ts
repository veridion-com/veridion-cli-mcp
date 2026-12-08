import { CLI_COMMANDS } from './cli.constant';

export type CliCommand = (typeof CLI_COMMANDS)[number];
