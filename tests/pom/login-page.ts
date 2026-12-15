import { expect, type Page } from "@playwright/test";

import {
	copyFor,
	type Locale,
	pathFor,
	TEST_LOCALE,
} from "../locale";

export type Credentials = Readonly<{
	email: string;
	password: string;
}>;

export class LoginPage {
	private readonly copy;

	constructor(
		private readonly page: Page,
		private readonly locale: Locale = TEST_LOCALE,
	) {
		this.copy = copyFor(locale);
	}

	async goto() {
		await this.page.goto(pathFor("/login", this.locale));
	}

	async signIn({ email, password }: Credentials) {
		await this.emailInput().fill(email);
		await this.passwordInput().fill(password);
		await this.page
			.getByRole("button", { name: this.copy.loginSubmit })
			.click();
	}

	async expectShown() {
		await expect(
			this.page.getByRole("heading", {
				level: 1,
				name: this.copy.loginTitle,
			}),
		).toBeVisible();
	}

	async expectEmailRejected() {
		await expect(this.emailInput()).toHaveAttribute(
			"aria-invalid",
			"true",
		);
	}

	/** Required fields are labelled without the "optional" marker. */
	async expectCredentialsRequired() {
		await expect(this.emailInput()).toHaveAccessibleName(
			this.copy.loginEmail,
		);
		await expect(this.passwordInput()).toHaveAccessibleName(
			this.copy.loginPassword,
		);
	}

	private passwordInput() {
		return this.page.getByLabel(this.copy.loginPassword);
	}

	private emailInput() {
		return this.page.getByRole("textbox", {
			name: this.copy.loginEmail,
		});
	}
}
