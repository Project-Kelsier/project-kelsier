// @vitest-environment node
import { describe, expect, it } from "vitest";
import projectConfig from "../../cloudflare.config";

const { worker: config } = projectConfig({
	mode: "production",
	isPreview: false,
});

describe("production Worker configuration", () => {
	it("keeps the assessment protections and cleanup schedule enabled", () => {
		expect(config.entrypoint).toBe("src/worker.ts");
		expect(config.env.HYPERDRIVE).toMatchObject({ type: "hyperdrive" });
		expect([
			config.env.ASSESSMENT_ATTEMPT_RATE_LIMITER,
			config.env.ASSESSMENT_ACTIVITY_RATE_LIMITER,
		]).toEqual([
			{
				type: "rate-limit",
				namespace: "1001",
				simple: { limit: 10, period: 60 },
			},
			{
				type: "rate-limit",
				namespace: "1002",
				simple: { limit: 120, period: 60 },
			},
		]);
		expect(config.triggers).toEqual([
			{ type: "scheduled", schedule: "17 3 * * *" },
		]);
		expect(config.observability).toMatchObject({
			enabled: true,
			logs: { headSamplingRate: 1 },
		});
		expect(config.env).not.toHaveProperty("ENABLE_DEMO_IDENTITY");
	});
});
