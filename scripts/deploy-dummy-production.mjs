import { execFileSync } from "node:child_process";

const schedulesUrl =
	"https://api.cloudflare.com/client/v4/accounts/6015d7a8e1e0a004f327dc612cdd50b1/workers/scripts/project-kelsier/schedules";

export async function requireEmptySchedule(token) {
	if (!token)
		throw new Error("Set DUMMY_SCHEDULE_READ_TOKEN for schedule verification.");
	const response = await fetch(schedulesUrl, {
		headers: { Authorization: `Bearer ${token}` },
		redirect: "error",
		signal: AbortSignal.timeout(15000),
	});
	const body = response.ok ? await response.json() : null;
	const schedules = body?.result?.schedules;
	if (body?.success !== true || !Array.isArray(schedules)) {
		throw new Error("Could not verify dummy-production schedules.");
	}
	if (schedules.length) {
		throw new Error(
			"Remove dummy-production cron triggers in the dashboard and verify before proceeding.",
		);
	}
}

if (import.meta.main) {
	const args = process.argv.slice(2);
	const dryRun = args.length === 1 && args[0] === "--dry-run";
	if (args.length && !dryRun) throw new Error("Only --dry-run is supported.");
	const { DUMMY_SCHEDULE_READ_TOKEN: token, ...env } = process.env;
	if (!dryRun) await requireEmptySchedule(token);
	execFileSync(
		process.execPath,
		[
			"node_modules/cf/bin/cf",
			"deploy",
			"--prebuilt",
			"--mode",
			"dummy-production",
			"--profile",
			"curiousphreak",
			"--no-provision",
			...args,
		],
		{ stdio: "inherit", env },
	);
	if (!dryRun) await requireEmptySchedule(token);
}
