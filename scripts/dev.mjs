#!/usr/bin/env node
/**
 * `npm run dev`: `next dev` with a guard against runaway worker processes.
 *
 * On Windows, Turbopack runs PostCSS (Tailwind) in Node worker processes
 * (`.next\dev\build\postcss.js`). On 2026-12-04 two things went wrong:
 * - workers outlived restarted or killed servers and piled up as orphans;
 * - a damaged Turbopack cache made a live server respawn workers endlessly,
 *   0 to 2,500 inside a minute, until the machine froze.
 *
 * This script:
 * - clears orphaned workers (parent gone) before starting;
 * - every 10s counts this project's workers. Orphans are killed. Past
 *   RUNAWAY_AT live workers it kills the server, deletes the Turbopack cache
 *   (.next/dev) and restarts, at most twice in 10 minutes, then gives up;
 * - kills the whole server tree on exit (Ctrl+C, terminal closed, crash).
 *
 * `node scripts/dev.mjs --sweep` only clears orphans and exits.
 * Arguments pass through to `next dev` (e.g. `npm run dev -- -p 3417`).
 */
import { execFile, execFileSync, spawn } from "node:child_process";
import { rmSync } from "node:fs";
import { createRequire } from "node:module";
import path from "node:path";

const isWindows = process.platform === "win32";
const PROJECT = path.resolve(process.cwd()).toLowerCase();
const WATCH_INTERVAL_MS = 10_000;
/** Normal is about 3 to 8. Anything past this is a runaway. Env override is for testing the guard. */
const RUNAWAY_AT = Number(process.env.DEV_GUARD_RUNAWAY_AT ?? 40);
const MAX_RESTARTS = 2;
const RESTART_WINDOW_MS = 10 * 60_000;

const QUERY =
	"Get-CimInstance Win32_Process -Filter \"Name='node.exe' AND CommandLine LIKE '%postcss.js%'\" | " +
	"Select-Object ProcessId,ParentProcessId,CommandLine | ConvertTo-Json -Compress";

function parseWorkers(out) {
	const text = out.trim();
	if (!text) return [];
	const rows = JSON.parse(text);
	return (Array.isArray(rows) ? rows : [rows])
		.map((row) => ({
			pid: row.ProcessId,
			ppid: row.ParentProcessId,
			cmd: (row.CommandLine ?? "").toLowerCase(),
		}))
		.filter((p) => p.cmd.includes("\\.next\\dev\\build\\"));
}

function listWorkersSync() {
	try {
		return parseWorkers(
			execFileSync(
				"powershell.exe",
				["-NoProfile", "-NonInteractive", "-Command", QUERY],
				{
					encoding: "utf8",
					maxBuffer: 64 * 1024 * 1024,
					windowsHide: true,
				},
			),
		);
	} catch {
		return [];
	}
}

function listWorkers() {
	return new Promise((resolve) => {
		execFile(
			"powershell.exe",
			["-NoProfile", "-NonInteractive", "-Command", QUERY],
			{ encoding: "utf8", maxBuffer: 64 * 1024 * 1024, windowsHide: true },
			(error, stdout) => {
				if (error) return resolve([]);
				try {
					resolve(parseWorkers(stdout));
				} catch {
					resolve([]);
				}
			},
		);
	});
}

function alivePids() {
	try {
		return new Set(
			execFileSync("tasklist.exe", ["/FO", "CSV", "/NH"], {
				encoding: "utf8",
				maxBuffer: 64 * 1024 * 1024,
				windowsHide: true,
			})
				.split(/\r?\n/)
				.map((line) => Number(line.split('","')[1]))
				.filter(Boolean),
		);
	} catch {
		return new Set();
	}
}

function killPids(pids, { tree = false } = {}) {
	for (let i = 0; i < pids.length; i += 150) {
		const args = ["/F"];
		if (tree) args.push("/T");
		for (const pid of pids.slice(i, i + 150)) args.push("/PID", String(pid));
		try {
			execFileSync("taskkill.exe", args, {
				stdio: "ignore",
				windowsHide: true,
			});
		} catch {
			// Some may have exited already.
		}
	}
}

/** Kill orphaned workers from any project. Returns how many. */
function sweepOrphans(workers, label) {
	if (!workers.length) return 0;
	const alive = alivePids();
	const orphans = workers.filter((p) => !alive.has(p.ppid));
	if (orphans.length) {
		killPids(orphans.map((p) => p.pid));
		console.log(
			`[dev guard] ${label}: stopped ${orphans.length} orphaned worker(s).`,
		);
	}
	return orphans.length;
}

if (process.argv.includes("--sweep")) {
	if (isWindows && !sweepOrphans(listWorkersSync(), "sweep")) {
		console.log("[dev guard] No orphaned workers.");
	}
	process.exit(0);
}

if (isWindows) sweepOrphans(listWorkersSync(), "startup");

const require = createRequire(import.meta.url);
const nextBin = require.resolve("next/dist/bin/next");
const args = process.argv.slice(2);

let child = null;
let stopping = false;
let restarting = false;
const restarts = [];

function startNext() {
	child = spawn(process.execPath, [nextBin, "dev", ...args], {
		stdio: "inherit",
		env: process.env,
	});
	const current = child;
	current.on("exit", (code) => {
		if (restarting || current !== child) return;
		stop(code ?? 0);
	});
}

function killServerAndWorkers() {
	if (child?.pid && child.exitCode === null) {
		if (isWindows) killPids([child.pid], { tree: true });
		else child.kill("SIGTERM");
	}
	if (isWindows) {
		const mine = listWorkersSync().filter((p) => p.cmd.includes(PROJECT));
		killPids(mine.map((p) => p.pid));
	}
}

function handleRunaway(count) {
	const now = Date.now();
	while (restarts.length && now - restarts[0] > RESTART_WINDOW_MS)
		restarts.shift();
	console.error(
		`\n[dev guard] Runaway: ${count} Turbopack workers (normal is under 10). Stopping the server.`,
	);
	restarting = true;
	killServerAndWorkers();
	try {
		// The usual cause is a damaged Turbopack cache.
		rmSync(path.join(process.cwd(), ".next", "dev"), {
			recursive: true,
			force: true,
		});
		console.error("[dev guard] Deleted the Turbopack cache (.next/dev).");
	} catch {
		// Locked files: the restart rebuilds what it can.
	}
	if (restarts.length >= MAX_RESTARTS) {
		console.error(
			"[dev guard] It ran away again after restarting, so the guard stopped. Check the log above for the error that keeps failing.",
		);
		stop(1);
		return;
	}
	restarts.push(now);
	console.error("[dev guard] Restarting next dev.\n");
	restarting = false;
	startNext();
}

let checking = false;
const watchdog = isWindows
	? setInterval(async () => {
			if (checking || stopping || restarting) return;
			checking = true;
			try {
				const workers = await listWorkers();
				sweepOrphans(workers, "watchdog");
				const mine = workers.filter((p) => p.cmd.includes(PROJECT)).length;
				if (mine > RUNAWAY_AT) handleRunaway(mine);
			} finally {
				checking = false;
			}
		}, WATCH_INTERVAL_MS)
	: null;

function stop(code = 0) {
	if (stopping) return;
	stopping = true;
	if (watchdog) clearInterval(watchdog);
	killServerAndWorkers();
	if (isWindows) sweepOrphans(listWorkersSync(), "shutdown");
	process.exit(code);
}

for (const signal of ["SIGINT", "SIGTERM", "SIGHUP", "SIGBREAK"]) {
	process.on(signal, () => stop(0));
}
process.on("uncaughtException", (error) => {
	console.error(error);
	stop(1);
});

startNext();
