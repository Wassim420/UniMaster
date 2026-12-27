const { defineConfig } = require('@playwright/test');

module.exports = defineConfig({
    testDir: './tests',
    timeout: 20_000,
    use: {
        baseURL: 'http://localhost:4173',
        // Lets you test with a browser that is already installed
        launchOptions: { executablePath: process.env.CHROMIUM_PATH || undefined },
    },
    webServer: {
        command: 'npx http-server -s -p 4173 -c-1 .',
        port: 4173,
        reuseExistingServer: !process.env.CI,
    },
});
