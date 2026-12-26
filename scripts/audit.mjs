#!/usr/bin/env node
/**
 * Run Lighthouse three times on the five plan pages and fail when a mobile limit is missed.
 * Usage: npm run audit -- [origin]
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync } from "node:fs";
import { join } from "node:path";

const origin = process.argv[2] || "http://localhost:4330";
const out = "/tmp/glc-audit";
mkdirSync(out, { recursive: true });

const pages = [
	{ path: "/", name: "home", article: false },
	{ path: "/services/website-design-and-development-services-in-gravesend/", name: "gravesend", article: false },
	{ path: "/costs/", name: "costs", article: false },
	{ path: "/website-design-for-dog-walkers/", name: "case-study", article: false },
	{ path: "/google-rank-trackers-showing-false-drops/", name: "article", article: true },
];

function median(values) {
	const sorted = [...values].sort((a, b) => a - b);
	return sorted[Math.floor(sorted.length / 2)];
}

function runOnce(page, run) {
	const file = join(out, `${page.name}-${run}.json`);
	const result = spawnSync(
		"npx",
		[
			"-y",
			"lighthouse@12",
			`${origin}${page.path}`,
			"--quiet",
			"--output=json",
			`--output-path=${file}`,
			"--chrome-flags=--headless=new --no-sandbox",
			"--only-categories=performance,accessibility,best-practices,seo",
		],
		{ stdio: "inherit" },
	);
	if (result.status !== 0) {
		throw new Error(`Lighthouse failed for ${page.path} run ${run}`);
	}
	const report = JSON.parse(readFileSync(file, "utf8"));
	const score = (key) => Math.round((report.categories[key]?.score || 0) * 100);
	const metric = (key) => report.audits[key]?.numericValue ?? 0;
	return {
		performance: score("performance"),
		accessibility: score("accessibility"),
		bestPractices: score("best-practices"),
		seo: score("seo"),
		lcp: metric("largest-contentful-paint") / 1000,
		tbt: metric("total-blocking-time"),
		cls: metric("cumulative-layout-shift"),
	};
}

let failed = false;
for (const page of pages) {
	const runs = [1, 2, 3].map((run) => runOnce(page, run));
	const mid = {
		performance: median(runs.map((r) => r.performance)),
		accessibility: median(runs.map((r) => r.accessibility)),
		bestPractices: median(runs.map((r) => r.bestPractices)),
		seo: median(runs.map((r) => r.seo)),
		lcp: median(runs.map((r) => r.lcp)),
		tbt: median(runs.map((r) => r.tbt)),
		cls: median(runs.map((r) => r.cls)),
	};
	const limits = {
		performance: page.article ? 90 : 95,
		accessibility: 100,
		bestPractices: 100,
		seo: 100,
		lcp: page.article ? 2.5 : 2.0,
		tbt: 150,
		cls: 0.05,
	};
	const misses = [];
	if (mid.performance < limits.performance) misses.push(`performance ${mid.performance} < ${limits.performance}`);
	if (mid.accessibility < limits.accessibility) misses.push(`accessibility ${mid.accessibility} < ${limits.accessibility}`);
	if (mid.bestPractices < limits.bestPractices) misses.push(`best practices ${mid.bestPractices} < ${limits.bestPractices}`);
	if (mid.seo < limits.seo) misses.push(`seo ${mid.seo} < ${limits.seo}`);
	if (mid.lcp > limits.lcp) misses.push(`LCP ${mid.lcp.toFixed(2)}s > ${limits.lcp}s`);
	if (mid.tbt > limits.tbt) misses.push(`TBT ${Math.round(mid.tbt)}ms > ${limits.tbt}ms`);
	if (mid.cls > limits.cls) misses.push(`CLS ${mid.cls} > ${limits.cls}`);
	console.log(page.path, mid, misses.length ? `FAIL ${misses.join("; ")}` : "OK");
	if (misses.length) failed = true;
}

process.exit(failed ? 1 : 0);
