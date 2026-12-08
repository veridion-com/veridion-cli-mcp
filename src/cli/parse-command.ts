import { CLI_COMMANDS } from './cli.constant';
import { CliCommand } from './cli-command.types';
import { UNKNOWN_COMMAND_MESSAGE } from './cli-messages.constant';

export function parseCommand(argv: readonly string[]): CliCommand {
    const [command] = argv;
    if (command === undefined) {
        return 'serve';
    }

    const match = CLI_COMMANDS.find((known) => known === command);
    if (!match) {
        throw new Error(UNKNOWN_COMMAND_MESSAGE(command));
    }

    return match;
}
