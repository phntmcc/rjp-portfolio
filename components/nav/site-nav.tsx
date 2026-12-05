"use client";

import { usePathname } from "next/navigation";
import {
	useEffect,
	useLayoutEffect,
	useRef,
	useState,
	useSyncExternalStore,
} from "react";
import { Kbd } from "@/components/nav/kbd";
import { NavLink } from "@/components/nav/nav-link";
import { NavMark } from "@/components/nav/nav-mark";
import {
	getActiveNavId,
	getCaseStudyAccent,
	NAV_LINKS,
} from "@/components/nav/nav-model";
import { NavProgress } from "@/components/nav/nav-progress";
import { useSiteOverlays } from "@/components/nav/site-overlays";
import { useSlidingPill } from "@/components/nav/use-sliding-pill";
import {
	getPendingPathname,
	subscribePendingPathname,
} from "@/components/navigation/transition-routing";
import { useScrollDirection } from "@/hooks/use-scroll-subscription";

/** Width each docked item takes in the pill (44px button + 5px margins). */
const SLOT = 54;
/** The row's own padding. */
const ROW_PADDING = 10;
const DESKTOP = "(min-width: 768px)";

/**
 * The site nav: one centred row of text links plus Contact, with the RP mark
 * far left and a Menu button far right. At the top the links float on the
 * ground. Once scrolled, the row becomes a frosted pill and (on desktop) the
 * mark and the Menu button travel into it as its first and last items, the
 * button collapsing to its "/" chip. A soft pill slides behind whichever item
 * is hovered and rests under the current link.
 */
export function SiteNav() {
	const pathname = usePathname();
	const { overlay, openContact, toggleMenu } = useSiteOverlays();
	const [scrolled, setScrolled] = useState(false);
	const [desktop, setDesktop] = useState(false);
	const rowRef = useRef<HTMLDivElement>(null);
	const navRef = useRef<HTMLElement>(null);
	const listRef = useRef<HTMLUListElement>(null);
	const pillRef = useRef<HTMLSpanElement>(null);
	const markRef = useRef<HTMLDivElement>(null);
	const menuRef = useRef<HTMLDivElement>(null);
	const markSlotRef = useRef<HTMLLIElement>(null);
	const menuSlotRef = useRef<HTMLLIElement>(null);

	useScrollDirection(({ scrolled: value }) => setScrolled(value));

	useEffect(() => {
		const query = window.matchMedia(DESKTOP);
		const sync = () => setDesktop(query.matches);
		sync();
		query.addEventListener("change", sync);
		return () => query.removeEventListener("change", sync);
	}, []);

	const docked = scrolled && desktop;

	// The page being navigated to, from the click on: the pill glides there
	// while the old page leaves rather than waiting for the new one.
	const pendingPathname = useSyncExternalStore(
		subscribePendingPathname,
		getPendingPathname,
		() => null,
	);
	const pillPathname = pendingPathname ?? pathname;

	// Home counts as Work, so the pill always has somewhere to rest.
	const currentId = getActiveNavId(pathname);
	const pillId = getActiveNavId(pillPathname);
	const activeId = pillPathname === "/" ? "work" : pillId;
	const accent = getCaseStudyAccent(pathname);

	useSlidingPill(listRef, pillRef, { restKey: activeId, rootRef: rowRef });

	// Send the mark and the Menu button to where their slots will end up once
	// the pill has grown to make room (the slots ease open alongside).
	useLayoutEffect(() => {
		const row = rowRef.current;
		const nav = navRef.current;
		const list = listRef.current;
		const mark = markRef.current;
		const menu = menuRef.current;
		const markSlot = markSlotRef.current;
		const menuSlot = menuSlotRef.current;
		if (!row || !nav || !list || !mark || !menu || !markSlot || !menuSlot) {
			return;
		}

		const update = () => {
			if (!docked) {
				mark.style.transform = "";
				menu.style.transform = "";
				return;
			}
			const slotsNow =
				markSlot.getBoundingClientRect().width +
				menuSlot.getBoundingClientRect().width;
			const finalWidth =
				list.getBoundingClientRect().width - slotsNow + SLOT * 2;
			const navRect = nav.getBoundingClientRect();
			const rowRect = row.getBoundingClientRect();
			const listLeft = navRect.left + (navRect.width - finalWidth) / 2;
			const inset = ROW_PADDING + (SLOT - 44) / 2;
			const markX = listLeft + inset - rowRect.left;
			const menuX = listLeft + finalWidth - inset - rowRect.right;
			mark.style.transform = `translate3d(${markX}px, 0, 0)`;
			menu.style.transform = `translate3d(${menuX}px, 0, 0)`;
		};

		update();
		const observer = new ResizeObserver(update);
		observer.observe(row);
		observer.observe(list);
		return () => observer.disconnect();
	}, [docked]);

	return (
		<header className="site-header">
			<div
				ref={rowRef}
				className="site-header-row"
				data-docked={docked ? "" : undefined}
			>
				<div ref={markRef} className="site-header-mark">
					<NavMark accent={accent} />
				</div>

				<nav ref={navRef} aria-label="Main" className="site-header-nav">
					<ul
						ref={listRef}
						data-blurred={scrolled ? "" : undefined}
						className="nav-row"
					>
						<span ref={pillRef} aria-hidden className="slide-pill" />
						{accent ? <NavProgress /> : null}
						<li ref={markSlotRef} aria-hidden className="nav-slot" />
						{NAV_LINKS.map((item) => (
							<li key={item.id}>
								<NavLink
									item={item}
									active={item.id === activeId}
									current={item.id === currentId}
								/>
							</li>
						))}
						<li>
							<button
								type="button"
								onClick={openContact}
								aria-haspopup="dialog"
								data-pill-item
								className="nav-item"
							>
								Contact
							</button>
						</li>
						<li ref={menuSlotRef} aria-hidden className="nav-slot" />
					</ul>
				</nav>

				<div ref={menuRef} className="site-header-menu">
					<button
						type="button"
						onClick={toggleMenu}
						aria-haspopup="dialog"
						aria-expanded={overlay === "menu"}
						aria-keyshortcuts="/"
						data-pill-item={docked ? "" : undefined}
						className="nav-item menu-trigger"
					>
						<span className="menu-trigger-label">Menu</span>
						<Kbd className="menu-trigger-kbd">/</Kbd>
					</button>
					<span aria-hidden className="menu-hint">
						Press <Kbd>/</Kbd> anytime
					</span>
				</div>
			</div>
		</header>
	);
}
