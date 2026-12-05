"use client";

import { useSyncExternalStore } from "react";

const formatter = new Intl.DateTimeFormat("en-CA", {
	timeZone: "America/Toronto",
	hour: "numeric",
	minute: "2-digit",
	hour12: true,
});

function formatNow() {
	// en-CA renders "a.m."; the shorter "AM" reads cleaner at small sizes.
	return formatter
		.format(new Date())
		.replace(/\s?a\.m\./i, " AM")
		.replace(/\s?p\.m\./i, " PM");
}

let current = "";
const listeners = new Set<() => void>();
let timer: number | null = null;

function tick() {
	current = formatNow();
	for (const listener of listeners) listener();
	// Re-align to the next minute boundary every time, so drift never builds.
	const now = new Date();
	const delay = (60 - now.getSeconds()) * 1000 - now.getMilliseconds() + 50;
	timer = window.setTimeout(tick, delay);
}

function subscribe(listener: () => void) {
	listeners.add(listener);
	if (timer === null) tick();
	return () => {
		listeners.delete(listener);
		if (listeners.size === 0 && timer !== null) {
			window.clearTimeout(timer);
			timer = null;
		}
	};
}

function getSnapshot() {
	if (!current) current = formatNow();
	return current;
}

function getServerSnapshot() {
	return "";
}

/** Live Toronto wall-clock time ("2:41 PM"), updated on the minute. Empty on the server. */
export function useTorontoTime() {
	return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
