import { setTimeout as delay } from "node:timers/promises";
import { expect, test } from "./fixtures";

test("rejects cross-site writes and requests without the owner cookie", async ({
	page,
	context,
	browser,
}) => {
	const document = await page.goto("/");
	expect(document?.headers()["cache-control"]).toContain("no-store");
	await expect(
		page.locator(".kelsier-page[data-hydrated='true']"),
	).toBeVisible();
	await page.getByRole("button", { name: "Start and save progress" }).click();
	await page.getByText("Strongly disagree", { exact: true }).click();
	const saving = page.waitForRequest((request) => request.method() === "POST");
	await page.getByRole("button", { name: "Next question" }).click();
	const savedRequest = await saving;
	await expect(
		page.getByRole("heading", {
			name: "Important concerns are raised directly and respectfully.",
		}),
	).toBeVisible();
	const headers = await savedRequest.allHeaders();
	for (const name of [
		"cookie",
		"host",
		"content-length",
		"origin",
		"referer",
		"sec-fetch-site",
		"sec-fetch-mode",
		"sec-fetch-dest",
	])
		delete headers[name];
	const payload = savedRequest.postData() ?? "";
	const attacks: Record<string, string>[] = [
		{ origin: "https://attacker.example", "sec-fetch-site": "cross-site" },
		{ origin: "https://attacker.example" },
		{ origin: "null" },
	];
	for (const attackHeaders of attacks) {
		const rejected = await context.request.post(savedRequest.url(), {
			headers: { ...headers, ...attackHeaders },
			data: payload,
		});
		expect(rejected.status()).toBe(403);
		expect(rejected.headers()["cache-control"]).toContain("no-store");
	}
	const anonymous = await browser.newContext();
	try {
		const rejected = await anonymous.request.post(savedRequest.url(), {
			headers: { ...headers, origin: new URL(page.url()).origin },
			data: payload,
		});
		expect(rejected.status()).toBe(404);
		expect(rejected.headers()["cache-control"]).toContain("no-store");
		const wrongOwner = await anonymous.request.post(savedRequest.url(), {
			headers: {
				...headers,
				origin: new URL(page.url()).origin,
				cookie: `kelsier_guest=${"x".repeat(43)}`,
			},
			data: payload,
		});
		expect(wrongOwner.status()).toBe(404);
		expect(wrongOwner.headers()["cache-control"]).toContain("no-store");
	} finally {
		await anonymous.close();
	}
	// Corrupt a UUID in the captured request without depending on the RPC codec.
	const invalidPayload = payload.replace(
		/[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}/i,
		"invalid-uuid",
	);
	expect(invalidPayload).not.toBe(payload);
	const invalid = await context.request.post(savedRequest.url(), {
		headers: { ...headers, origin: new URL(page.url()).origin },
		data: invalidPayload,
	});
	expect(invalid.status()).toBe(400);
	expect(invalid.headers()["cache-control"]).toContain("no-store");
	const ownRetry = await context.request.post(savedRequest.url(), {
		headers: { ...headers, origin: new URL(page.url()).origin },
		data: payload,
	});
	expect(ownRetry.status()).toBe(200);
	expect(ownRetry.headers()["cache-control"]).toContain("no-store");
	await page.getByRole("button", { name: "Delete saved attempt" }).click();
	await page.getByRole("button", { name: "Confirm deletion" }).click();
	await expect(
		page.getByRole("button", { name: "Start and save progress" }),
	).toBeVisible();
});

test("preserves rate-limit status and retry headers while allowing deletion", async ({
	page,
	context,
	browserName,
	localClient,
}, testInfo) => {
	const observations: {
		sequence: number;
		sentAt: number;
		receivedAt: number;
		startWindow: number;
		endWindow: number;
		status: number;
		retryAfter: string | null;
		cacheControl: string | null;
		serverDate: string | null;
		errorKind: string | null;
	}[] = [];
	let endpoint: string | null = null;
	let capturedClientIp: string | null = null;
	const configuredClientIp = `192.0.2.${{ chromium: 21, firefox: 22, webkit: 23 }[browserName]}`;
	let ownerCookiePresent = false;
	const rateLimitWindowMs = 60_000;
	let windowCoordination: {
		observedAt: number;
		waitMs: number;
		readyAt: number;
	} | null = null;
	const observe = async (
		response: {
			status(): number;
			headers(): Record<string, string>;
			text(): Promise<string>;
		},
		sentAt: number,
	) => {
		const receivedAt = Date.now();
		const headers = response.headers();
		let errorKind: string | null = null;
		if (response.status() >= 400) {
			try {
				const body = await response.text();
				errorKind = body.includes(
					"An unfinished assessment already belongs to this browser session.",
				)
					? "unfinished-attempt"
					: body.includes("Too many assessment requests.")
						? "rate-limited"
						: "other";
			} catch {
				errorKind = "unreadable";
			}
		}
		observations.push({
			sequence: observations.length + 1,
			sentAt,
			receivedAt,
			startWindow: Math.floor(sentAt / 60_000),
			endWindow: Math.floor(receivedAt / 60_000),
			status: response.status(),
			retryAfter: headers["retry-after"] ?? null,
			cacheControl: headers["cache-control"] ?? null,
			serverDate: headers.date ?? null,
			errorKind,
		});
	};
	try {
		// Isolate this intentional exhaustion from the other real-rate-limit tests.
		localClient.setIp(configuredClientIp);
		await page.goto("/");
		await expect(
			page.locator(".kelsier-page[data-hydrated='true']"),
		).toBeVisible();
		// The real local limiter resets at wall-clock minute boundaries. Leave
		// at least 15 seconds for the burst; coordinate before creating anything,
		// never retry mutations or extend the existing test timeout.
		const observedAt = Date.now();
		const remainingMs = rateLimitWindowMs - (observedAt % rateLimitWindowMs);
		const waitMs = remainingMs < 15_000 ? remainingMs + 1 : 0;
		if (waitMs > 0) await delay(waitMs);
		windowCoordination = { observedAt, waitMs, readyAt: Date.now() };
		const creation = page.waitForResponse(
			(response) => response.request().method() === "POST",
		);
		const initialSentAt = Date.now();
		const creationWindow = Math.floor(initialSentAt / rateLimitWindowMs);
		await page.getByRole("button", { name: "Start and save progress" }).click();
		const created = await creation;
		await observe(created, initialSentAt);
		expect(created.status()).toBe(200);
		const request = created.request();
		const url = new URL(request.url());
		endpoint = `${url.origin}${url.pathname}`;
		const headers = await request.allHeaders();
		const clientIp = headers["cf-connecting-ip"];
		capturedClientIp = clientIp?.startsWith("192.0.2.")
			? clientIp
			: clientIp
				? "non-test-address"
				: null;
		ownerCookiePresent = (await context.cookies(request.url())).some(
			(cookie) => cookie.name === "kelsier_guest",
		);
		for (const name of ["cookie", "host", "content-length"])
			delete headers[name];
		try {
			// An existing attempt rejects duplicate creation, but still uses the bucket.
			for (let index = 0; index < 9; index += 1) {
				const sentAt = Date.now();
				const duplicate = await context.request.post(request.url(), {
					headers,
					data: request.postData() ?? "",
				});
				await observe(duplicate, sentAt);
				expect(duplicate.status()).toBe(409);
				expect(duplicate.headers()["cache-control"]).toContain("no-store");
			}
			const sentAt = Date.now();
			expect(
				Math.floor(sentAt / rateLimitWindowMs),
				"The creation burst must stay within one local limiter window",
			).toBe(creationWindow);
			const throttled = await context.request.post(request.url(), {
				headers,
				data: request.postData() ?? "",
			});
			await observe(throttled, sentAt);
			expect(
				observations.at(-1)?.endWindow,
				"The throttled response must arrive within the creation window",
			).toBe(creationWindow);
			expect(throttled.status()).toBe(429);
			expect(throttled.headers()["retry-after"]).toBe("60");
			expect(throttled.headers()["cache-control"]).toContain("no-store");
		} finally {
			await page.getByRole("button", { name: "Delete saved attempt" }).click();
			await page.getByRole("button", { name: "Confirm deletion" }).click();
			await expect(
				page.getByRole("button", { name: "Start and save progress" }),
			).toBeVisible();
		}
	} finally {
		// Client timestamps bracket server work; they do not prove its window.
		// Attach only selected metadata, never cookies, capabilities or RPC bodies.
		await testInfo.attach("rate-limit-diagnostics", {
			body: JSON.stringify(
				{
					browserName,
					configuredClientIp,
					endpoint,
					capturedClientIp,
					ownerCookiePresent,
					windowCoordination,
					observations,
				},
				null,
				2,
			),
			contentType: "application/json",
		});
	}
});
