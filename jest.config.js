module.exports = {
    rootDir: '.',
    testEnvironment: 'node',
    testMatch: ['<rootDir>/tests/unit/**/*.spec.ts'],
    moduleFileExtensions: ['ts', 'js', 'cjs', 'json'],
    transform: {
        '^.+\\.ts$': ['ts-jest', { tsconfig: '<rootDir>/tsconfig.json' }],
    },
    collectCoverageFrom: ['src/**/*.ts', '!src/**/*.(interface|types|constant).ts', '!src/index.ts'],
    coverageDirectory: 'coverage',
    coverageThreshold: {
        global: {
            branches: 50,
            functions: 50,
            lines: 50,
            statements: 50,
        },
    },
};
