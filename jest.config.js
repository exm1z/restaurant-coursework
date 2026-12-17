module.exports = {
    testEnvironment: "node",
    testMatch: ["**/test/**/*.test.js"],
    setupFiles: ["<rootDir>/test/setup.js"],
    collectCoverageFrom: [
        "src/services/*.js"
    ],
    coverageThreshold: {
        global: {
            lines: 70
        }
    }
};