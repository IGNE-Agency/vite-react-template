import { expect, signedInTest, test } from "./fixtures";
import {
	identicallyTranslatedCopy,
	inEachLocale,
	locales,
	type RoutePath,
	TEST_LOCALE,
} from "./locale";
import { readVisibleCopy } from "./pom/visible-copy";

type Access = "signed-in" | "signed-out";

// A Record, so adding a route without listing it here fails the type-check.
const pages = {
	"/": "signed-in",
	"/form-example": "signed-in",
	"/login": "signed-out",
	"/forgot-password": "signed-out",
} as const satisfies Record<RoutePath, Access>;

const isListedRoute = (route: string): route is RoutePath =>
	Object.hasOwn(pages, route);

const routesFor = (access: Access) =>
	Object.keys(pages)
		.filter(isListedRoute)
		.filter(route => pages[route] === access);

// Text that is the same in every language on purpose, rather than by omission.
const languageIndependentCopy = new Set([
	// The language picker names each language in that language
	...locales.map(locale =>
		new Intl.DisplayNames([locale], {
			type: "language",
		}).of(locale),
	),
	// The app name in every page title
	"Template",
	// The form example's navigation icon and the identifier in its developer hint
	"📋",
	"fakeSubmit",
]);

/**
 * Copy shown unchanged in every locale that neither the catalogue nor the
 * allowlist accounts for: hardcoded text, or a message missing a translation.
 *
 * @example
 * findUntranslated([["Inloggen", "Submit"], ["Login", "Submit"]]) // ["Submit"]
 */
const findUntranslated = (copyPerLocale: string[][]) => {
	const [first = [], ...rest] = copyPerLocale;
	const allowed = identicallyTranslatedCopy();
	return first.filter(
		text =>
			rest.every(other => other.includes(text)) &&
			!allowed.has(text) &&
			!languageIndependentCopy.has(text),
	);
};

test.describe("translations", () => {
	for (const route of routesFor("signed-out")) {
		test(`${route} shows no untranslated copy`, async ({
			page,
			appPage,
		}) => {
			const copyPerLocale = await inEachLocale(
				async locale => {
					await appPage.goto(route, locale);
					await appPage.expectDocumentLanguage(locale);
					return readVisibleCopy(page);
				},
			);

			expect(findUntranslated(copyPerLocale)).toEqual([]);
		});
	}

	for (const route of routesFor("signed-in")) {
		signedInTest(
			`${route} shows no untranslated copy`,
			async ({ page, appPage, header }) => {
				const copyPerLocale = await inEachLocale(
					async locale => {
						await appPage.goto(route, TEST_LOCALE);
						await header.chooseLanguage(
							TEST_LOCALE,
							locale,
						);
						await appPage.expectAt(route, locale);
						return readVisibleCopy(page);
					},
				);

				expect(findUntranslated(copyPerLocale)).toEqual([]);
			},
		);
	}

	signedInTest(
		"form example validation errors show no untranslated copy",
		async ({ page, appPage, header, formExample }) => {
			const copyPerLocale = await inEachLocale(
				async locale => {
					await appPage.goto("/form-example", TEST_LOCALE);
					await header.chooseLanguage(TEST_LOCALE, locale);
					await formExample.submitInvalid(locale);
					await formExample.expectPostalCodeRejected(
						locale,
					);
					return readVisibleCopy(page);
				},
			);

			expect(findUntranslated(copyPerLocale)).toEqual([]);
		},
	);
});
