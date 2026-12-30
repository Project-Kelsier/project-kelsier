// @vitest-environment node
import { describe, expect, it } from "vitest";
import config from "../../cloudflare.config";

describe("Cloudflare deployment boundaries", () => {
	it.each([undefined, "development", "production", "test", "staging"])(
		"keeps %s mode on staging with its own Hyperdrive and cleanup schedule",
		(mode) => {
			const target = config({ mode, isPreview: false });
			expect(target.accountId).toBe("91a80a519a166e4f74105b8868ab2c4f");
			expect(target.worker.env.HYPERDRIVE.id).toBe(
				"280a2e296ce34b2796b63a6ed11f568a",
			);
			expect(target.worker.triggers).toEqual([
				{ type: "scheduled", schedule: "17 3 * * *" },
			]);
		},
	);

	it("uses dummy production's account and Hyperdrive without a cleanup trigger", () => {
		const target = config({ mode: "dummy-production", isPreview: false });
		expect(target.accountId).toBe("6015d7a8e1e0a004f327dc612cdd50b1");
		expect(target.worker.env.HYPERDRIVE.id).toBe(
			"fb35dd8042e34e078d63b3f15f315c07",
		);
		expect(target.worker.triggers).toEqual([]);
	});

	it.each(["staging", "dummy-production"])(
		"preserves runtime, local DB, rate limits and dashboard binding retention in %s",
		(mode) => {
			const { worker } = config({ mode, isPreview: false });
			expect(worker.compatibilityDate).toBe("2026-08-06");
			expect(worker.compatibilityFlags).toEqual(["nodejs_compat"]);
			expect(worker.env.HYPERDRIVE.dev?.connectionString).toBe(
				"postgres://kelsier:kelsier@localhost:55432/kelsier_dev",
			);
			expect(worker.env.ASSESSMENT_ATTEMPT_RATE_LIMITER).toMatchObject({
				namespace: "1001",
				simple: { limit: 10, period: 60 },
			});
			expect(worker.env.ASSESSMENT_ACTIVITY_RATE_LIMITER).toMatchObject({
				namespace: "1002",
				simple: { limit: 120, period: 60 },
			});
			expect(worker.unsafe.metadata.keep_bindings).toEqual([
				"plain_text",
				"json",
				"secret_text",
				"secret_key",
			]);
		},
	);

	it("rejects misspelled modes instead of silently selecting an account", () => {
		expect(() => config({ mode: "dummy-prodution", isPreview: false })).toThrow(
			"Unsupported Cloudflare mode",
		);
	});
});
