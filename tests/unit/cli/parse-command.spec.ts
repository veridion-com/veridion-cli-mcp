import { parseCommand } from '../../../src/cli/parse-command';

describe('parseCommand', () => {
    it('starts the server when no command is given', () => {
        expect(parseCommand([])).toBe('serve');
    });

    it.each(['login', 'logout', 'serve'] as const)('accepts %s', (command) => {
        expect(parseCommand([command, 'ignored'])).toBe(command);
    });

    it('rejects an unknown command', () => {
        expect(() => parseCommand(['signin'])).toThrow('Unknown command "signin"');
    });
});
