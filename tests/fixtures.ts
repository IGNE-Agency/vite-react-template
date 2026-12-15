import { test as base } from "@playwright/test";

import { TEST_LOCALE } from "./locale";
import { ApiTraffic } from "./pom/api-traffic";
import { AppHeader } from "./pom/app-header";
import { AppPage } from "./pom/app-page";
import { FormExamplePage } from "./pom/form-example-page";
import {
	type Credentials,
	LoginPage,
} from "./pom/login-page";

export const validCredentials = {
	email: "ada.lovelace@example.test",
	password: "analytical-engine-1843",
} as const satisfies Credentials;

type Fixtures = Readonly<{
	api: ApiTraffic;
	appPage: AppPage;
	formExample: FormExamplePage;
	header: AppHeader;
	loginPage: LoginPage;
}>;

export const test = base.extend<Fixtures>({
	api: async ({ page }, provide) => {
		const api = new ApiTraffic(page);
		api.install();
		await provide(api);
	},
	appPage: async ({ page }, provide) => {
		await provide(new AppPage(page));
	},
	formExample: async ({ page }, provide) => {
		await provide(new FormExamplePage(page));
	},
	header: async ({ page }, provide) => {
		await provide(new AppHeader(page));
	},
	loginPage: async ({ page }, provide) => {
		await provide(new LoginPage(page));
	},
});

/** Signs in through the login page before each test starts. */
export const signedInTest = test.extend<
	Readonly<{ signedIn: void }>
>({
	signedIn: [
		async ({ loginPage, appPage }, provide) => {
			await loginPage.goto();
			await loginPage.signIn(validCredentials);
			await appPage.expectHeading("homeTitle", TEST_LOCALE);
			await provide();
		},
		{ auto: true },
	],
});

export { expect } from "@playwright/test";
