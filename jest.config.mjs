import nextJest from 'next/jest.js';

const createJestConfig = nextJest({ dir: './' });

export default createJestConfig({
  testEnvironment: 'jsdom',
  setupFilesAfterEnv: ['<rootDir>/jest.setup.ts'],
  testMatch: ['<rootDir>/tests/unit/**/*.test.ts', '<rootDir>/tests/unit/**/*.test.tsx'],
  moduleNameMapper: { '^@/(.*)$': '<rootDir>/src/$1' },
  clearMocks: true,
  restoreMocks: true,
  coverageProvider: 'v8',
  coverageDirectory: '.qa/coverage',
  collectCoverageFrom: [
    'src/core/**/*.{ts,tsx}',
    'src/feature/books/book-utils.ts',
    'src/feature/books/components/*.{ts,tsx}',
    'src/feature/books/controller/*.ts',
    '!src/core/components/styles.ts',
  ],
  coverageThreshold: { global: { statements: 80, branches: 70, functions: 80, lines: 80 } },
});
