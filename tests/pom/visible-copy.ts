import type { Page } from "@playwright/test";

/**
 * Every piece of text a user can see or hear on the page: visible text,
 * accessible labels, and the parts of the document title. The title is split
 * on the "·" that `makePageTitle` puts between the page title and the app name.
 *
 * @example
 * await readVisibleCopy(page) // ["Inloggen", "Template", "E-mailadres", "Optioneel", ...]
 */
export const readVisibleCopy = (page: Page) =>
	page.evaluate(() => {
		const textNodes = document.createTreeWalker(
			document.body,
			NodeFilter.SHOW_TEXT,
		);
		const texts: string[] = document.title.split("·");
		for (
			let node = textNodes.nextNode();
			node;
			node = textNodes.nextNode()
		) {
			if (node.parentElement?.checkVisibility()) {
				texts.push(node.textContent ?? "");
			}
		}
		const labelled = document.body.querySelectorAll(
			"[aria-label], [title], [placeholder], [alt]",
		);
		for (const element of labelled) {
			for (const attribute of [
				"aria-label",
				"title",
				"placeholder",
				"alt",
			]) {
				texts.push(element.getAttribute(attribute) ?? "");
			}
		}
		return [
			...new Set(texts.map(text => text.trim())),
		].filter(Boolean);
	});
