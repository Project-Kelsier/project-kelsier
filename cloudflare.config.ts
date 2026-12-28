import { bindings, defineConfig, triggers } from "cf/config";

export default defineConfig(({ mode }) => {
	if (
		mode !== undefined &&
		![
			"development",
			"production",
			"test",
			"staging",
			"dummy-production",
		].includes(mode)
	) {
		throw new Error(`Unsupported Cloudflare mode: ${mode}`);
	}

	const dummyProduction = mode === "dummy-production";
	return {
		accountId: dummyProduction
			? "6015d7a8e1e0a004f327dc612cdd50b1"
			: "91a80a519a166e4f74105b8868ab2c4f",
		worker: {
			name: "project-kelsier",
			entrypoint: "src/worker.ts",
			compatibilityDate: "2026-08-06",
			compatibilityFlags: ["nodejs_compat"],
			workersDev: true,
			observability: { enabled: true, logs: { headSamplingRate: 1 } },
			triggers: dummyProduction
				? []
				: [triggers.scheduled({ schedule: "17 3 * * *" })],
			env: {
				HYPERDRIVE: bindings.hyperdrive({
					id: dummyProduction
						? "fb35dd8042e34e078d63b3f15f315c07"
						: "280a2e296ce34b2796b63a6ed11f568a",
					dev: {
						connectionString:
							"postgres://kelsier:kelsier@localhost:55432/kelsier_dev",
					},
				}),
				ASSESSMENT_ATTEMPT_RATE_LIMITER: bindings.rateLimit({
					namespace: "1001",
					simple: { limit: 10, period: 60 },
				}),
				ASSESSMENT_ACTIVITY_RATE_LIMITER: bindings.rateLimit({
					namespace: "1002",
					simple: { limit: 120, period: 60 },
				}),
			},
			// cf has no --keep-vars flag. Retain the same dashboard variable and
			// secret binding kinds as Wrangler's keepVars + keepSecrets upload.
			unsafe: {
				metadata: {
					keep_bindings: ["plain_text", "json", "secret_text", "secret_key"],
				},
			},
		},
	};
});
