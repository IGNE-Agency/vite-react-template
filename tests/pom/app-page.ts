import { expect, type Page } from "@playwright/test";

import {
	copyFor,
	type Locale,
	pathFor,
	type RoutePath,
} from "../locale";

type PageHeading = "homeTitle" | "formExampleTitle";

/** Any page, reached by route and recognised by its main heading. */
export class AppPage {
	constructor(private readonly page: Page) {}

	async goto(route: RoutePath, locale: Locale) {
		await this.page.goto(pathFor(route, locale));
	}

	async expectAt(route: RoutePath, locale: Locale) {
		await expect(this.page).toHaveURL(
			url => url.pathname === pathFor(route, locale),
		);
	}

	async expectHeading(
		heading: PageHeading,
		locale: Locale,
	) {
		await expect(
			this.page.getByRole("heading", {
				level: 1,
				name: copyFor(locale)[heading],
			}),
		).toBeVisible();
	}

	async expectDocumentLanguage(locale: Locale) {
		await expect(this.page.locator("html")).toHaveAttribute(
			"lang",
			locale,
		);
	}
}
