import {
	expect,
	type Page,
	type Request,
} from "@playwright/test";

type Endpoint = "/api/auth/login";

/** Records what the app sends to its API, without changing the responses. */
export class ApiTraffic {
	private readonly sent: Request[] = [];

	constructor(private readonly page: Page) {}

	install() {
		this.page.on("request", request => {
			if (
				new URL(request.url()).pathname.startsWith("/api/")
			) {
				this.sent.push(request);
			}
		});
	}

	/** Waits for the next request to an endpoint and returns it. */
	async nextRequestTo(endpoint: Endpoint) {
		return this.page.waitForRequest(
			request =>
				new URL(request.url()).pathname === endpoint,
		);
	}

	/** Fails with the offending URLs if anything was sent to the endpoint. */
	expectNothingSentTo(endpoint: Endpoint) {
		const offenders = this.sent
			.map(request => request.url())
			.filter(url => new URL(url).pathname === endpoint);
		expect(
			offenders,
			`requests sent: ${offenders.join(", ")}`,
		).toHaveLength(0);
	}
}
