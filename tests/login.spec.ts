import {
	expect,
	signedInTest,
	test,
	validCredentials,
} from "./fixtures";
import { TEST_LOCALE } from "./locale";

test.describe("login", () => {
	test("signing in lands on the home page", async ({
		loginPage,
		appPage,
	}) => {
		await loginPage.goto();
		await loginPage.signIn(validCredentials);

		await appPage.expectAt("/", TEST_LOCALE);
		await appPage.expectHeading("homeTitle", TEST_LOCALE);
	});

	test("email and password are not marked optional", async ({
		loginPage,
	}) => {
		await loginPage.goto();

		await loginPage.expectCredentialsRequired();
	});

	test("sends the entered credentials to the login endpoint", async ({
		loginPage,
		api,
	}) => {
		await loginPage.goto();
		const request = api.nextRequestTo("/api/auth/login");
		await loginPage.signIn(validCredentials);

		const sent = await request;
		expect(sent.method()).toBe("POST");
		expect(sent.postDataJSON()).toEqual(validCredentials);
	});

	test("an invalid email address is refused without contacting the server", async ({
		loginPage,
		api,
	}) => {
		await loginPage.goto();
		await loginPage.signIn({
			...validCredentials,
			email: "ada.lovelace",
		});

		await loginPage.expectEmailRejected();
		api.expectNothingSentTo("/api/auth/login");
	});

	test("a signed-out visitor is sent to the login page and returned after signing in", async ({
		loginPage,
		appPage,
	}) => {
		await appPage.goto("/form-example", TEST_LOCALE);
		await loginPage.expectShown();

		await loginPage.signIn(validCredentials);

		await appPage.expectAt("/form-example", TEST_LOCALE);
		await appPage.expectHeading(
			"formExampleTitle",
			TEST_LOCALE,
		);
	});

	signedInTest(
		"signing out ends the session",
		async ({ header, loginPage, appPage }) => {
			await header.signOut(TEST_LOCALE);
			await loginPage.expectShown();

			await appPage.goto("/", TEST_LOCALE);
			await loginPage.expectShown();
		},
	);
});
