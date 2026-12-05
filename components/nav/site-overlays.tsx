"use client";

import { usePathname } from "next/navigation";
import {
	createContext,
	type ReactNode,
	useCallback,
	useContext,
	useEffect,
	useMemo,
	useState,
} from "react";
import { ContactModal } from "@/components/nav/contact-modal";
import { QuickMenu } from "@/components/nav/quick-menu";

type Overlay = "menu" | "contact" | null;

type SiteOverlaysValue = {
	overlay: Overlay;
	toggleMenu: () => void;
	openContact: () => void;
	close: () => void;
};

const SiteOverlaysContext = createContext<SiteOverlaysValue | null>(null);

export function useSiteOverlays() {
	const value = useContext(SiteOverlaysContext);
	if (!value) {
		throw new Error("useSiteOverlays must be used within SiteOverlaysProvider");
	}
	return value;
}

function isTypingTarget(target: EventTarget | null) {
	if (!(target instanceof HTMLElement)) return false;
	if (target.isContentEditable) return true;
	const tag = target.tagName;
	return tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT";
}

/**
 * Owns the two site-wide overlays (quick menu and contact modal) so the nav,
 * the home closing and the keyboard shortcuts all open the same instances.
 * "/" opens the quick menu (unless typing), Cmd/Ctrl+K toggles it.
 */
export function SiteOverlaysProvider({ children }: { children: ReactNode }) {
	const [overlay, setOverlay] = useState<Overlay>(null);
	const pathname = usePathname();

	// Any navigation closes whatever is open (adjusted during render).
	const [lastPathname, setLastPathname] = useState(pathname);
	if (lastPathname !== pathname) {
		setLastPathname(pathname);
		setOverlay(null);
	}

	const close = useCallback(() => setOverlay(null), []);
	const toggleMenu = useCallback(
		() => setOverlay((current) => (current === "menu" ? null : "menu")),
		[],
	);
	const openContact = useCallback(() => setOverlay("contact"), []);

	useEffect(() => {
		const onKeyDown = (event: KeyboardEvent) => {
			if (event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey)) {
				event.preventDefault();
				setOverlay((current) =>
					current === "menu" ? null : current === null ? "menu" : current,
				);
				return;
			}
			if (
				event.key === "/" &&
				!event.metaKey &&
				!event.ctrlKey &&
				!event.altKey &&
				!isTypingTarget(event.target)
			) {
				event.preventDefault();
				setOverlay((current) => current ?? "menu");
			}
		};
		document.addEventListener("keydown", onKeyDown);
		return () => document.removeEventListener("keydown", onKeyDown);
	}, []);

	const value = useMemo(
		() => ({ overlay, toggleMenu, openContact, close }),
		[overlay, toggleMenu, openContact, close],
	);

	return (
		<SiteOverlaysContext.Provider value={value}>
			{children}
			<QuickMenu open={overlay === "menu"} onClose={close} />
			<ContactModal open={overlay === "contact"} onClose={close} />
		</SiteOverlaysContext.Provider>
	);
}
