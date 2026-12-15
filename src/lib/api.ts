import { QueryClient } from "@tanstack/react-query";
import env from "env";

import { client } from "./heyapi/client.gen";

// While these defaults are defined to work with
// most of our projects, you might want to edit
// these based on your specific needs.

client.setConfig({
	baseUrl: env.apiBaseUrl,
	headers: {
		Accept: "application/json",
		"Content-Type": "application/json",
	},
});

// TODO: THIS IS FAKE API HANDLING TO MAKE THE TEMPLATE
// WORK, PLEASE REMOVE THIS AND SET YOUR PROXY TO YOUR
// ACTUAL BACKEND.
// document.cookie rather than cookieStore, which is not baseline widely available
const FAKE_AUTH_COOKIE = "FAKE_AUTH=yep";

client.interceptors.response.use(res => {
	// FAKE LOGIN
	if (res.url.endsWith("/api/auth/login")) {
		document.cookie = `${FAKE_AUTH_COOKIE}; path=/; SameSite=Lax`;
		return new Response("", {
			status: 200,
			statusText: "OK",
		});
	}
	// FAKE LOGUT
	if (res.url.endsWith("/api/auth/logout")) {
		document.cookie = "FAKE_AUTH=; path=/; max-age=0";
		return new Response("", {
			status: 200,
			statusText: "OK",
		});
	}
	// FAKE USER
	if (res.url.endsWith("/api/users/current")) {
		if (
			document.cookie.split("; ").includes(FAKE_AUTH_COOKIE)
		) {
			return new Response("{email:'user@example.com'}", {
				status: 200,
				statusText: "OK",
			});
		}
	}
	return res;
});

const FIVE_MINUTES = 5 * 60 * 1000;

export const queryClient = new QueryClient({
	defaultOptions: {
		queries: {
			staleTime: 0,
			gcTime: FIVE_MINUTES,
		},
	},
});
