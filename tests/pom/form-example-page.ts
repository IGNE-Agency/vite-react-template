import { expect, type Page } from "@playwright/test";

import { copyFor, type Locale } from "../locale";

export class FormExamplePage {
	constructor(private readonly page: Page) {}

	/** Submits with a postal code the form must refuse, so its client-side errors show. */
	async submitInvalid(locale: Locale) {
		await this.postalCodeInput(locale).fill(
			"not-a-postal-code",
		);
		await this.page
			.getByRole("button", {
				name: copyFor(locale).formExampleSubmit,
			})
			.click();
	}

	async expectPostalCodeRejected(locale: Locale) {
		await expect(
			this.postalCodeInput(locale),
		).toHaveAttribute("aria-invalid", "true");
	}

	private postalCodeInput(locale: Locale) {
		return this.page.getByRole("textbox", {
			name: copyFor(locale).formExamplePostalCode,
		});
	}
}
