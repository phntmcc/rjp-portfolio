import Link from "next/link";
import type { QuickMenuItem } from "@/content/home";

type NavLinkProps = {
	item: QuickMenuItem;
	/** Visually active: the sliding pill rests here. */
	active: boolean;
	/** The page this link points to is the one open (Home shows Work active but isn't it). */
	current?: boolean;
};

/** A nav text link. The sliding pill behind the row rests under the active one. */
export function NavLink({ item, active, current = active }: NavLinkProps) {
	return (
		<Link
			href={item.href}
			aria-current={current ? "page" : undefined}
			data-pill-item
			data-pill-rest={active ? "" : undefined}
			className="nav-item"
		>
			{item.label}
		</Link>
	);
}
