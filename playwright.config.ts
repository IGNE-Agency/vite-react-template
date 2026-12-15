import { defineConfig, devices } from "@playwright/test";

const isCi = Boolean(process.env.CI);
const port = 4173;
const baseURL = `https://localhost:${port}`;

export default defineConfig({
	testDir: "./tests",
	fullyParallel: true,
	forbidOnly: isCi,
	retries: isCi ? 1 : 0,
	failOnFlakyTests: isCi,
	reporter: isCi ? "github" : "list",
	use: {
		baseURL,
		ignoreHTTPSErrors: true,
		locale: "nl-NL",
		timezoneId: "Europe/Amsterdam",
		trace: "on-first-retry",
	},
	// One engine per browser family in the browserslist target ("baseline widely available")
	projects: [
		{ name: "chromium", use: devices["Desktop Chrome"] },
		{ name: "firefox", use: devices["Desktop Firefox"] },
		{ name: "webkit", use: devices["Desktop Safari"] },
	],
	webServer: {
		command: `bun vite preview --port ${port} --strictPort --no-open`,
		url: baseURL,
		ignoreHTTPSErrors: true,
		reuseExistingServer: !isCi,
	},
});
