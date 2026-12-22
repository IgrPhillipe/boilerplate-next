import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, test, vi } from "vitest";
import { z } from "zod";

import { useZodForm } from "./useZodForm";

const schema = z.object({
	name: z.string().trim().min(2, "Name is too short"),
});

/** The form of one render of the hook, started with `name` in its field. */
const renderForm = (name: string) => {
	let form: ReturnType<typeof useZodForm<z.infer<typeof schema>>> | undefined;
	const Probe = () => {
		form = useZodForm({ schema, defaultValues: { name } });
		form.register("name");
		return null;
	};
	renderToStaticMarkup(createElement(Probe));
	if (!form) throw new Error("The hook didn't render");
	return form;
};

describe("useZodForm", () => {
	test("submitting valid values gives the schema's parsed output", async () => {
		const form = renderForm("  Ana  ");
		const onValid = vi.fn();

		await form.handleSubmit(onValid)();

		expect(onValid).toHaveBeenCalledWith({ name: "Ana" }, undefined);
	});

	test("submitting invalid values gives each field its error", async () => {
		const form = renderForm(" A ");
		const onValid = vi.fn();

		await form.handleSubmit(onValid)();

		expect(form.getFieldState("name").error?.message).toBe("Name is too short");
		expect(onValid).not.toHaveBeenCalled();
	});
});
