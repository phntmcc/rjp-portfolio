"use client";

import { usePathname } from "next/navigation";
import { type MouseEvent, useCallback, useEffect, useRef } from "react";
import { Kbd } from "@/components/nav/kbd";
import {
	getActiveNavId,
	getCaseStudySections,
} from "@/components/nav/nav-model";
import { useDialog } from "@/components/nav/use-dialog";
import { useSlidingPill } from "@/components/nav/use-sliding-pill";
import { type QuickMenuItem, quickMenu } from "@/content/home";
import { scrollToElement, scrollToTop } from "@/lib/scroll";

type QuickMenuProps = {
	open: boolean;
	onClose: () => void;
};

/**
 * The quick menu ("/" or Cmd/Ctrl+K): a frosted panel dropping from the nav.
 * Rows read like the nav links, with the same sliding pill following focus
 * (the pointer moves focus). Each row's letter triggers it, arrows move,
 * Enter opens, Esc closes.
 */
export function QuickMenu({ open, onClose }: QuickMenuProps) {
	const panelRef = useRef<HTMLDivElement>(null);
	const pillRef = useRef<HTMLSpanElement>(null);
	const pathname = usePathname();
	const activeId = pathname === "/" ? "home" : getActiveNavId(pathname);
	const onThisPage = getCaseStudySections(pathname);

	useDialog({
		open,
		onClose,
		containerRef: panelRef,
		initialFocus: () =>
			panelRef.current?.querySelector<HTMLElement>("[data-qm-row]"),
	});
	useSlidingPill(panelRef, pillRef, { followPointer: false, restKey: open });

	useEffect(() => {
		if (!open) return;
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.metaKey || event.ctrlKey || event.altKey) return;
			// Rows hidden at this width (the "On this page" group) are skipped.
			const rows = Array.from(
				panelRef.current?.querySelectorAll<HTMLAnchorElement>(
					"[data-qm-row]",
				) ?? [],
			).filter((row) => row.offsetParent !== null);
			if (rows.length === 0) return;
			const index = rows.indexOf(document.activeElement as HTMLAnchorElement);

			if (event.key === "ArrowDown" || event.key === "ArrowUp") {
				event.preventDefault();
				const step = event.key === "ArrowDown" ? 1 : -1;
				const from = index === -1 ? (step === 1 ? -1 : 0) : index;
				rows[(from + step + rows.length) % rows.length]?.focus();
				return;
			}
			if (event.key === "Home" || event.key === "End") {
				event.preventDefault();
				rows[event.key === "Home" ? 0 : rows.length - 1]?.focus();
				return;
			}
			if (event.key.length === 1) {
				const row = rows.find(
					(candidate) => candidate.dataset.shortcut === event.key.toLowerCase(),
				);
				if (row) {
					event.preventDefault();
					row.click();
				}
			}
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, [open]);

	const onRowClick = useCallback(
		(event: MouseEvent<HTMLAnchorElement>, item: QuickMenuItem) => {
			// Home while already home: close, then glide up once scroll unlocks.
			if (item.href === "/" && pathname === "/") {
				event.preventDefault();
				onClose();
				window.setTimeout(scrollToTop, 60);
				return;
			}
			onClose();
		},
		[pathname, onClose],
	);

	const onSectionClick = useCallback(
		(event: MouseEvent<HTMLAnchorElement>, id: string) => {
			event.preventDefault();
			onClose();
			// Glide once the menu has let go of the scroll lock.
			window.setTimeout(() => {
				const element = document.getElementById(`sec-${id}`);
				if (element) scrollToElement(element, { extraOffset: 24 });
			}, 60);
		},
		[onClose],
	);

	return (
		<div className="quick-menu" data-open={open ? "" : undefined} inert={!open}>
			<div aria-hidden className="quick-menu-backdrop" onClick={onClose} />
			<div className="quick-menu-frame">
				<div
					ref={panelRef}
					role="dialog"
					aria-modal="true"
					aria-label="Quick menu"
					data-lenis-prevent
					className="quick-menu-panel frost"
				>
					<span ref={pillRef} aria-hidden className="slide-pill" />
					{quickMenu.map((group) => (
						<ul
							key={group.id}
							aria-label={group.label}
							className="quick-menu-group"
						>
							{group.items.map((item) => {
								const current = item.id === activeId;
								const sameHome = item.href === "/" && pathname === "/";
								return (
									<li key={item.id}>
										<a
											href={item.href}
											data-qm-row
											data-pill-item
											data-shortcut={item.shortcut}
											data-no-transition={sameHome ? "true" : undefined}
											target={item.newTab ? "_blank" : undefined}
											rel={item.newTab ? "noopener noreferrer" : undefined}
											aria-current={current ? "page" : undefined}
											aria-keyshortcuts={item.shortcut.toUpperCase()}
											onClick={(event) => onRowClick(event, item)}
											onPointerMove={(event) => {
												if (document.activeElement !== event.currentTarget) {
													event.currentTarget.focus({ preventScroll: true });
												}
											}}
											className="quick-menu-row"
										>
											<span className="flex-1">{item.label}</span>
											<Kbd className="quick-menu-kbd">
												{item.shortcut.toUpperCase()}
											</Kbd>
										</a>
									</li>
								);
							})}
						</ul>
					))}
					{onThisPage.length > 0 ? (
						<ul
							aria-label="On this page"
							className="quick-menu-group quick-menu-onpage"
						>
							{onThisPage.map((section, index) => (
								<li key={section.id}>
									<a
										href={`#sec-${section.id}`}
										data-qm-row
										data-pill-item
										data-shortcut={String(index + 1)}
										data-no-transition="true"
										aria-keyshortcuts={String(index + 1)}
										onClick={(event) => onSectionClick(event, section.id)}
										onPointerMove={(event) => {
											if (document.activeElement !== event.currentTarget) {
												event.currentTarget.focus({ preventScroll: true });
											}
										}}
										className="quick-menu-row"
									>
										<span className="flex-1">{section.label}</span>
										<Kbd className="quick-menu-kbd">{index + 1}</Kbd>
									</a>
								</li>
							))}
						</ul>
					) : null}
				</div>
			</div>
		</div>
	);
}
