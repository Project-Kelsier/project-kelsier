import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { isDeepStrictEqual } from "node:util";

// Deliberately independent of cloudflare.config.ts: verify what the plugin emitted.
const targets = {
	staging: {
		accountId: "91a80a519a166e4f74105b8868ab2c4f",
		hyperdriveId: "280a2e296ce34b2796b63a6ed11f568a",
		triggers: [{ type: "scheduled", schedule: "17 3 * * *" }],
	},
	"dummy-production": {
		accountId: "6015d7a8e1e0a004f327dc612cdd50b1",
		hyperdriveId: "fb35dd8042e34e078d63b3f15f315c07",
		triggers: [],
	},
};
const keepBindings = ["plain_text", "json", "secret_text", "secret_key"];
const [target, output = ".cloudflare/output/v1", ...extra] =
	process.argv.slice(2);

function readMetadata(relativePath) {
	try {
		return JSON.parse(readFileSync(join(output, relativePath), "utf8"));
	} catch {
		// Never print file contents, parse excerpts or arbitrary error messages.
		throw new Error(`Cannot read valid JSON metadata: ${relativePath}`);
	}
}

try {
	if (!Object.hasOwn(targets, target ?? "") || extra.length > 0) {
		throw new Error(
			"Usage: node scripts/check-cloudflare-artifact.mjs <staging|dummy-production> [output-directory]",
		);
	}
	const expected = targets[target];
	const build = readMetadata("config.json");
	const worker = readMetadata("workers/default/worker.config.json");
	const mismatches = [];
	const check = (condition, field) => {
		if (!condition) mismatches.push(field);
	};
	check(build?.buildContext?.mode === target, "buildContext.mode");
	check(build?.buildContext?.isPreview === false, "buildContext.isPreview");
	check(
		build?.settings?.accountId === expected.accountId,
		"settings.accountId",
	);
	check(worker?.name === "project-kelsier", "worker.name");
	check(worker?.env?.HYPERDRIVE?.type === "hyperdrive", "env.HYPERDRIVE.type");
	check(
		worker?.env?.HYPERDRIVE?.id === expected.hyperdriveId,
		"env.HYPERDRIVE.id",
	);
	const retained = worker?.unsafe?.metadata?.keep_bindings;
	check(
		Array.isArray(retained) &&
			retained.length === keepBindings.length &&
			keepBindings.every((kind) => retained.includes(kind)),
		"unsafe.metadata.keep_bindings (exact required binding kinds)",
	);
	check(
		isDeepStrictEqual(worker?.triggers, expected.triggers),
		"worker.triggers",
	);
	check(worker?.compatibilityDate === "2026-08-06", "compatibilityDate");
	check(
		isDeepStrictEqual(worker?.compatibilityFlags, ["nodejs_compat"]),
		"compatibilityFlags",
	);
	for (const [name, namespace, limit] of [
		["ASSESSMENT_ATTEMPT_RATE_LIMITER", "1001", 10],
		["ASSESSMENT_ACTIVITY_RATE_LIMITER", "1002", 120],
	]) {
		check(
			isDeepStrictEqual(worker?.env?.[name], {
				type: "rate-limit",
				namespace,
				simple: { limit, period: 60 },
			}),
			name,
		);
	}

	const root = join(output, "workers/default");
	const bundle = join(root, "bundle");
	const assets = join(root, "assets");
	const serverMap = readMetadata("workers/default/bundle/index.js.map");
	check(
		serverMap?.version === 3 && serverMap?.sources?.length > 0,
		"private server map",
	);
	check(worker?.manifest?.mainModule === "index.js", "mainModule");
	// Vite removes the unreachable cleanup implementation from the dummy bundle.
	const entry = readFileSync(join(bundle, "index.js"), "utf8");
	check(
		entry.includes("assessment_cleanup_completed") === (target === "staging"),
		"compiled cleanup ownership",
	);
	for (const file of readdirSync(assets, { recursive: true })) {
		if (
			/\.map(?:\.(gz|br))?$/i.test(file) ||
			(/\.(?:[cm]?js|css)$/i.test(file) &&
				/[#@]\s*sourceMappingURL\s*=\s*data:/i.test(
					readFileSync(join(assets, file), "utf8"),
				))
		) {
			mismatches.push("public source map");
			break;
		}
	}
	if (mismatches.length > 0) {
		throw new Error(
			`${target} artifact mismatch: ${mismatches.join(", ")}. Rebuild the intended target; metadata values are withheld.`,
		);
	}
	console.log(`Cloudflare ${target} artifact metadata verified.`);
} catch (error) {
	console.error(error.message);
	process.exitCode = 1;
}
