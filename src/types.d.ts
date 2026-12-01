// A module, so declarations below augment existing types instead of replacing them
export {};

declare module "react" {
	// oxlint-disable-next-line typescript/consistent-type-definitions -- module augmentation merges into an interface
	interface CSSProperties {
		/** Allow setting CSS custom properties, e.g. `style={{ "--prop": 3 }}`. */
		[property: `--${string}`]: string | number | undefined;
	}
}
