import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { Reporter, TestCase, TestResult } from "@playwright/test/reporter";

// Never serialize Playwright objects, titles, paths, errors or arbitrary attachment fields.
function rateLimitTimings(result: TestResult) {
	const body = result.attachments.find(
		(item) => item.name === "rate-limit-diagnostics",
	)?.body;
	if (!body) return [];
	try {
		const { observations } = JSON.parse(body.toString());
		if (!Array.isArray(observations)) return [];
		return observations.flatMap((item) => {
			const { sequence, sentAt, receivedAt, status } = item;
			return [sequence, sentAt, receivedAt, status].every(Number.isSafeInteger)
				? [{ sequence, sentAt, receivedAt, status }]
				: [];
		});
	} catch {
		return [];
	}
}

export default class FailureDiagnostics implements Reporter {
	private failures: object[] = [];

	onTestEnd(test: TestCase, result: TestResult) {
		if (result.status === test.expectedStatus || result.status === "skipped")
			return;
		const browser = test.parent.project()?.use.browserName;
		this.failures.push({
			browser:
				browser && ["chromium", "firefox", "webkit"].includes(browser)
					? browser
					: "unknown",
			line: test.location.line,
			status: result.status,
			durationMs: result.duration,
			requests: rateLimitTimings(result),
		});
	}

	onEnd() {
		const directory = process.env.PLAYWRIGHT_DIAGNOSTICS_DIR;
		if (!directory || !this.failures.length) return;
		mkdirSync(directory, { recursive: true });
		writeFileSync(
			join(directory, "failures.json"),
			JSON.stringify(this.failures, null, 2),
		);
	}
}
