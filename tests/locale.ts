import { readFileSync } from "node:fs";

import * as m from "lib/paraglide/messages";
import {
	baseLocale,
	type Locale,
	locales,
} from "lib/paraglide/runtime";
import { z } from "zod";

import inlangSettings from "../project.inlang/settings.json" with { type: "json" };
import { translatedPathnames } from "../router-i18n";
import type { FileRoutesByTo } from "../src/routeTree.gen";

export type { Locale };
export type RoutePath = keyof FileRoutesByTo;

/** The locale functional tests run in. Language tests cover the others. */
export const TEST_LOCALE: Locale = baseLocale;
export { baseLocale, locales };

/**
 * Every ordered pair of distinct locales, for tests that switch between them.
 *
 * @example
 * localePairs // [["nl-NL", "en-US"], ["en-US", "nl-NL"]]
 */
export const localePairs = locales.flatMap(from =>
	locales
		.filter(to => to !== from)
		.map(to => [from, to] as const),
);

/**
 * The path a route is served at in a locale, read from the app's own
 * `translatedPathnames`. Routes without translations (index routes) keep their path.
 *
 * @example
 * pathFor("/login", "nl-NL") // "/inloggen"
 * pathFor("/", "en-US") // "/"
 */
export const pathFor = (route: RoutePath, locale: Locale) =>
	translatedPathnames
		.find(({ pattern }) => pattern === route)
		?.localized.find(([candidate]) => candidate === locale)
		?.at(1) ?? route;

/**
 * The copy tests locate elements by, read from the message catalogue so a
 * wording change never breaks a test.
 *
 * @example
 * copyFor("en-US").loginSubmit // "Login"
 */
export const copyFor = (locale: Locale) => {
	const options = { locale };
	return {
		loginTitle: m.login_title({}, options),
		loginEmail: m.login_email({}, options),
		loginPassword: m.login_password({}, options),
		loginSubmit: m.login_submit({}, options),
		homeTitle: m.home_title({}, options),
		formExampleTitle: m.form_example_title({}, options),
		formExamplePostalCode: m.form_example_postal_code(
			{},
			options,
		),
		formExampleSubmit: m.form_example_submit({}, options),
		navLanguage: m.nav_language({}, options),
		navLogout: m.nav_logout({}, options),
	} as const;
};

export type Copy = ReturnType<typeof copyFor>;

const catalogueSchema = z.record(z.string(), z.string());

const readCatalogue = (locale: Locale) =>
	catalogueSchema.parse(
		JSON.parse(
			readFileSync(
				inlangSettings[
					"plugin.inlang.messageFormat"
				].pathPattern.replace("{locale}", locale),
				"utf-8",
			),
		),
	);

/**
 * Message texts that every locale translates identically (such as "Home"),
 * which a page may therefore show unchanged in every language.
 *
 * @example
 * identicallyTranslatedCopy() // Set { "Home" }
 */
export const identicallyTranslatedCopy = () => {
	const [first, ...rest] = locales.map(readCatalogue);
	return new Set(
		Object.values(first).filter(text =>
			rest.every(catalogue =>
				Object.values(catalogue).includes(text),
			),
		),
	);
};

/**
 * Runs a step once per locale, one after another, and collects the results.
 *
 * @example
 * await inEachLocale(async locale => locale.length) // [5, 5]
 */
export const inEachLocale = async <T>(
	step: (locale: Locale) => Promise<T>,
) => {
	const results: T[] = [];
	for (const locale of locales) {
		// oxlint-disable-next-line no-await-in-loop -- the steps share one page, so they must run in turn
		results.push(await step(locale));
	}
	return results;
};
