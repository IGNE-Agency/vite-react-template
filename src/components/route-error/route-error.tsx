import type { ErrorComponentProps } from "@tanstack/react-router";
import { ErrorText } from "components/error-text/error-text";
import { parseErrorString } from "lib/api/error-helpers";

/**
 * The router's default `errorComponent`: shown in place of any route that
 * throws, inside its parent layouts. Overwrite by setting `errorComponent` on a route.
 * Tip: for more streamlined error handling, process typed api errors in the route component itself.
 *
 * @example
 * loader: async ({ context }) => {
 *   try {
 *     // fetch data
 *   } catch (error) {
 *     // Handle expected errors by redirect or otherwise
 *     // Re-throwing will move the error up the route tree until it reaches this defaultErrorComponent
 *     throw error
 *   }
 * }
 */
const RouteError = ({ error }: ErrorComponentProps) => (
	<ErrorText>{parseErrorString(error)}</ErrorText>
);

export default RouteError;
