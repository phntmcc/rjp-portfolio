import type { Metadata } from "next";
import type { ReactNode } from "react";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
	title: "Darkroom",
	robots: { index: false, follow: false },
};

export default function AdminPhotosLayout({
	children,
}: {
	children: ReactNode;
}) {
	return children;
}
