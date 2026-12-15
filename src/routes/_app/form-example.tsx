import { ParaglideMessage } from "@inlang/paraglide-js-react";
import { revalidateLogic } from "@tanstack/react-form";
import { useMutation } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { ErrorText } from "components/error-text/error-text";
import { Button, Form } from "components/form";
import { H1 } from "components/heading/heading";
import { useAppForm } from "lib/forms";
import {
	getFieldErrors,
	mutateAndValidate,
} from "lib/forms/validation-helpers";
import type { ValidationError } from "lib/heyapi";
import * as m from "lib/paraglide/messages";
import { makePageTitle } from "lib/title";
import { type ReactNode, useState } from "react";
import { z } from "zod";

import style from "./form-example.module.scss";
import formStyle from "components/form/form.module.scss";

// Note: this whole file is an example, you should always prefer to use generated schema's.
// The main takeaway of this page is to show how to use tanstack form AppFields and showing errors!
const validationSchema = z.object({
	email: z.email(),
	postalCode: z.string().regex(/\d{4}\s?[a-zA-Z]{2}/, {
		error: () => m.form_example_postal_code_invalid(),
	}),
	houseNumber: z.string().regex(/\d+/),
	houseNumberAdd: z.string(),
	agree: z.literal<boolean>(true),
	options: z.array(z.string()).min(1, {
		error: () => m.form_example_options_min(),
	}),
});
type ValidationType = z.infer<typeof validationSchema>;

const fakeSubmit = async (_value: unknown, ok = true) =>
	new Promise((resolve, reject) =>
		setTimeout(() => {
			if (ok) {
				resolve({ message: "Success" });
			} else {
				// Note: this error object mimics the agreed upon format with BE, but the actual
				// implementation may be slightly different
				reject({
					type: "ValidationError",
					code: "invalid_form",
					status: 422,
					title: "There was an issue with your input",
					errors: {
						// -- Try out errors on these fields
						email: [
							{
								code: "exists",
								title: "This email already exists",
								properties: { attribute: "unique" },
							},
							{
								code: "unimaginative",
								title:
									"Your emailaddress is unimaginative 🤪",
								properties: { attribute: "unimaginative" },
							},
						],
						postal_code: [
							{
								code: "not_found",
								title:
									"Could not find an address with the data you supplied",
								properties: { attribute: "not_found" },
							},
						],
					},
				} satisfies ValidationError);
			}
		}, 500),
	);

// ---

const Code = ({ children }: { children?: ReactNode }) => (
	<code className={style.code}>{children}</code>
);

const FormTest = () => {
	const [disabled, setDisabled] = useState(false);
	const { allOptions } = Route.useLoaderData();

	const mutation = useMutation({
		mutationFn: ({ body }: { body: ValidationType }) => {
			// oxlint-disable-next-line no-console -- DEV: show what is submitted
			console.log("Will submit data:", body);
			return fakeSubmit(body, false); // CHANGE this to false to test erros
		},
	});

	// Note: Has values so it's easier to test/play the form
	const defaultValues: ValidationType = {
		email: "test@test.nl",
		postalCode: "1234AZ",
		houseNumber: "123",
		houseNumberAdd: "",
		agree: false,
		options: [],
	};

	const form = useAppForm({
		defaultValues,
		validationLogic: revalidateLogic(),
		validators: {
			onDynamic: validationSchema,
			onSubmitAsync: ({ value }) =>
				mutateAndValidate(mutation, { body: value }),
		},
	});

	return (
		<div className={style.page}>
			<H1 size="medium">{m.form_example_title()}</H1>

			<Form
				className={formStyle.form}
				onSubmit={evt => {
					evt.preventDefault();
					void form.handleSubmit();
				}}
				disabled={mutation.isPending || disabled}>
				<form.AppField name="email">
					{field => (
						<field.Input
							label={m.form_example_email()}
							autoComplete="email"
						/>
					)}
				</form.AppField>

				{/*
				  Good candidate to use with `withFieldGroup`:
				  https://tanstack.com/form/latest/docs/framework/solid/guides/form-composition#reusing-groups-of-fields-in-multiple-forms
				*/}
				<div className={style.address}>
					<form.AppField name="postalCode">
						{field => (
							<field.Input
								label={m.form_example_postal_code()}
								noError
							/>
						)}
					</form.AppField>
					<form.AppField name="houseNumber">
						{field => (
							<field.Input
								label={m.form_example_house_number()}
								noError
							/>
						)}
					</form.AppField>
					<form.AppField name="houseNumberAdd">
						{field => (
							<field.Input
								label={m.form_example_house_number_addition()}
								noError
							/>
						)}
					</form.AppField>
					<form.Subscribe
						selector={state =>
							getFieldErrors(state, [
								"postalCode",
								"houseNumber",
								"houseNumberAdd",
							])
						}>
						{errors =>
							errors.length > 0 ? (
								<ErrorText className={style.addressError}>
									{errors}
								</ErrorText>
							) : null
						}
					</form.Subscribe>
				</div>

				<form.AppField name="agree">
					{field => (
						<field.Checkbox
							fieldLabel={m.form_example_agree_label()}
							label={m.form_example_agree()}
							required
						/>
					)}
				</form.AppField>

				<form.AppField name="options">
					{field => (
						<field.CheckboxGroup
							fieldLabel={m.form_example_options()}
							items={allOptions}
						/>
					)}
				</form.AppField>

				<Button type="submit">
					{m.form_example_submit()}
				</Button>
			</Form>
			<Button
				type="button"
				onClick={() => setDisabled(d => !d)}>
				{m.form_example_toggle_disabled()}
			</Button>
			{!mutation.isSuccess && (
				<p className={style.devMessage}>
					<ParaglideMessage
						message={m.form_example_dev_hint}
						inputs={{ fn: "fakeSubmit" }}
						markup={{ code: Code }}
					/>
				</p>
			)}
			{mutation.isSuccess && (
				<p className={style.success}>
					{m.form_example_success()}
				</p>
			)}
		</div>
	);
};

export const Route = createFileRoute("/_app/form-example")({
	head: () => ({
		meta: [
			{ title: makePageTitle(m.form_example_title()) },
		],
	}),
	component: FormTest,
	loader: () => ({
		// Suppose options are set by cms
		allOptions: [
			{
				label: m.form_example_option_apples(),
				value: "apples",
			},
			{
				label: m.form_example_option_puppies(),
				value: "puppies",
			},
			{
				label: m.form_example_option_squirrels(),
				value: "squirrels",
			},
		],
	}),
});
