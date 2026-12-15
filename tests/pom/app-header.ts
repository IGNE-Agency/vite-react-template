import { expect, type Page } from "@playwright/test";

import { copyFor, type Locale } from "../locale";

/** The header shown on every signed-in page. */
export class AppHeader {
	constructor(private readonly page: Page) {}

	/** Picks a language and waits until the document reports it. */
	async chooseLanguage(from: Locale, to: Locale) {
		await this.languageSelect(from).selectOption(to);
		await expect(this.page.locator("html")).toHaveAttribute(
			"lang",
			to,
		);
	}

	async signOut(locale: Locale) {
		await this.signOutButton(locale).click();
	}

	async expectLanguageSelected(locale: Locale) {
		await expect(this.languageSelect(locale)).toHaveValue(
			locale,
		);
	}

	async expectSignOutOffered(locale: Locale) {
		await expect(this.signOutButton(locale)).toBeVisible();
	}

	private languageSelect(locale: Locale) {
		return this.page.getByRole("combobox", {
			name: copyFor(locale).navLanguage,
		});
	}

	private signOutButton(locale: Locale) {
		return this.page.getByRole("button", {
			name: copyFor(locale).navLogout,
		});
	}
}
