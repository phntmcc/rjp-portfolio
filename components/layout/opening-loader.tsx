"use client";

import { usePathname } from "next/navigation";
import { type CSSProperties, useLayoutEffect, useRef } from "react";
import { getCaseStudyAccent } from "@/components/nav/nav-model";
import { BRAND_MARK_PATHS } from "@/lib/brand-mark";

/** Stop steering after this long, whatever happens. */
const GIVE_UP_MS = 1600;

function MarkPaths() {
	return BRAND_MARK_PATHS.map((d) => (
		<path key={d} className="rp-loader-piece" d={d} fill="currentColor" />
	));
}

/**
 * The opening loader: the RP mark assembles itself on the page ground, fills
 * with the accent, then flies into the nav mark's place as the ground fades
 * and the page's own entrance plays. The whole timeline is CSS (globals.css,
 * "Opening loader"), so it clears itself without JavaScript, landing on the
 * nav mark's CSS position. Once hydrated, this steers the flight onto the
 * nav mark's measured rect every frame (it moves if the nav docks), then
 * retires the loader.
 */
export function OpeningLoader() {
	const pathname = usePathname();
	const accent = getCaseStudyAccent(pathname);
	const slotRef = useRef<HTMLDivElement>(null);
	const flightRef = useRef<HTMLDivElement>(null);

	useLayoutEffect(() => {
		const html = document.documentElement;
		const slot = slotRef.current;
		const flight = flightRef.current;
		if (html.dataset.loader !== "on" || !slot || !flight) return;

		let frame = 0;
		let safety = 0;
		let cancelled = false;
		let last = "";

		const retire = () => {
			if (cancelled || html.dataset.loader !== "on") return;
			cancelled = true;
			cancelAnimationFrame(frame);
			window.clearTimeout(safety);
			// The entrance keeps the clock it started on once the attribute goes.
			for (const main of document.querySelectorAll<HTMLElement>(
				"main[data-direct]",
			)) {
				const base = getComputedStyle(main)
					.getPropertyValue("--enter-base")
					.trim();
				if (base) main.style.setProperty("--enter-base", base);
			}
			html.dataset.loader = "done";
		};

		const aim = () => {
			const glyph = document.querySelector(".site-header-mark .nav-mark-glyph");
			if (!glyph) return;
			const to = glyph.getBoundingClientRect();
			const from = slot.getBoundingClientRect();
			if (!to.width || !from.width) return;
			const dx = to.left - from.left;
			const dy = to.top - from.top;
			const scale = to.width / from.width;
			const key = `${dx.toFixed(2)},${dy.toFixed(2)},${scale.toFixed(4)}`;
			if (key === last) return;
			last = key;
			slot.style.setProperty("--rp-dx", `${dx}px`);
			slot.style.setProperty("--rp-dy", `${dy}px`);
			slot.style.setProperty("--rp-scale", `${scale}`);
		};

		const steer = () => {
			aim();
			frame = requestAnimationFrame(steer);
		};

		safety = window.setTimeout(retire, GIVE_UP_MS);
		const animation = flight
			.getAnimations()
			.find(
				(item) =>
					item instanceof CSSAnimation &&
					item.animationName === "rp-loader-fly-x",
			);
		if (!animation || animation.playState === "finished") {
			retire();
			return;
		}
		steer();
		animation.finished.then(retire, retire);

		return () => {
			cancelled = true;
			cancelAnimationFrame(frame);
			window.clearTimeout(safety);
		};
	}, []);

	return (
		<div className="rp-loader" aria-hidden="true">
			<div className="rp-loader-ground" />
			<div ref={slotRef} className="rp-loader-slot">
				<div className="rp-loader-fly-y">
					<div ref={flightRef} className="rp-loader-fly-x">
						<div className="rp-loader-nod">
							<svg
								aria-hidden="true"
								className="rp-loader-ink"
								viewBox="0 0 24 24"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<MarkPaths />
							</svg>
							<svg
								aria-hidden="true"
								className="rp-loader-accent"
								style={
									accent
										? ({ "--rp-accent": accent } as CSSProperties)
										: undefined
								}
								viewBox="0 0 24 24"
								fill="none"
								xmlns="http://www.w3.org/2000/svg"
							>
								<MarkPaths />
							</svg>
						</div>
					</div>
				</div>
			</div>
		</div>
	);
}
