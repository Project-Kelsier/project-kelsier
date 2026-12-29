import { expect, test } from "./fixtures";

test("blocks deletion until the pending save settles", async ({ page }) => {
	await page.goto("/");
	await expect(
		page.locator(".kelsier-page[data-hydrated='true']"),
	).toBeVisible();
	const start = page.getByRole("button", { name: "Start and save progress" });
	// The scroll reveal can move the button out from under a pressed pointer.
	await start.scrollIntoViewIfNeeded();
	await expect(page.locator(".k-cta-action")).toHaveCSS("opacity", "1");
	await start.click();
	await expect(page.getByText("Question 1 of 10")).toBeVisible();
	await page.getByText("Strongly disagree", { exact: true }).click();
	let release = () => {};
	let entered = () => {};
	const gate = new Promise<void>((resolve) => {
		release = resolve;
	});
	const started = new Promise<void>((resolve) => {
		entered = resolve;
	});
	await page.route("**/*", async (route) => {
		if (route.request().method() === "POST") {
			entered();
			await gate;
		}
		await route.fallback();
	});
	try {
		await page.getByRole("button", { name: "Next question" }).click();
		await started;
		await expect(
			page.getByRole("button", { name: "Delete saved attempt" }),
		).toBeDisabled();
		await expect(page.getByRole("button", { name: "Saving…" })).toBeDisabled();
	} finally {
		release();
	}
	await expect(page.getByText("Question 2 of 10")).toBeVisible();
	await page.unroute("**/*");
	await page.getByRole("button", { name: "Delete saved attempt" }).click();
	await page.getByRole("button", { name: "Confirm deletion" }).click();
	await expect(start).toBeVisible();
});
