import { signedInTest, test } from "./fixtures";
import { baseLocale, localePairs } from "./locale";

test.describe("language", () => {
	test("a first visit is shown in the base language", async ({
		appPage,
		loginPage,
	}) => {
		await appPage.goto("/", baseLocale);

		await loginPage.expectShown();
		await appPage.expectDocumentLanguage(baseLocale);
	});

	for (const [from, to] of localePairs) {
		signedInTest(
			`switching from ${from} to ${to} translates the page and its address`,
			async ({ appPage, header }) => {
				await appPage.goto("/form-example", from);
				await header.chooseLanguage(from, to);

				await appPage.expectAt("/form-example", to);
				await appPage.expectHeading("formExampleTitle", to);
				await header.expectLanguageSelected(to);
			},
		);

		signedInTest(
			`a page without a translated address remembers ${to} after switching from ${from}`,
			async ({ appPage, header }) => {
				await appPage.goto("/form-example", from);
				await header.chooseLanguage(from, to);

				await appPage.goto("/", to);

				await appPage.expectDocumentLanguage(to);
				await header.expectSignOutOffered(to);
			},
		);
	}
});
