/** @type {import('ts-jest').JestConfigWithTsJest} */
export default {
  preset: "ts-jest",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  transform: {
    // uuid and nanoid ship ESM only, so they need transforming along with our own code
    "^.+\\.[tj]sx?$": "ts-jest",
  },
  transformIgnorePatterns: ["/node_modules/(?!(uuid|nanoid)/)"],
  moduleNameMapper: {
    "^@/(.*)$": "<rootDir>/src/$1",
  },
};
