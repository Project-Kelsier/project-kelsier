import assert from "node:assert/strict";
import { test } from "node:test";
import { requireEmptySchedule } from "./deploy-dummy-production.mjs";

test("dummy promotion requires a confirmed empty schedule", async (t) => {
	const request = t.mock.method(globalThis, "fetch", async () =>
		Response.json({
			success: true,
			result: { schedules: [] },
		}),
	);
	await assert.rejects(requireEmptySchedule());
	assert.equal(request.mock.callCount(), 0);
	await requireEmptySchedule("synthetic");
	assert.equal(
		request.mock.calls[0].arguments[0],
		"https://api.cloudflare.com/client/v4/accounts/6015d7a8e1e0a004f327dc612cdd50b1/workers/scripts/project-kelsier/schedules",
	);
	for (const body of [
		{ success: true, result: { schedules: [{ cron: "17 3 * * *" }] } },
		{ success: false, result: { schedules: [] } },
		{ success: true, result: {} },
	]) {
		request.mock.mockImplementation(async () => Response.json(body));
		await assert.rejects(requireEmptySchedule("synthetic"));
	}
});
