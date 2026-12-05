import Image from "next/image";
import type { ReactNode } from "react";
import type { CaseStudyImage } from "@/content/case-studies/types";

/**
 * A phone: a slim ink bezel, its padding and corners scaled to the phone's
 * own width so it reads the same at any size. The screen shows whole.
 */
export function PhoneFrame({
	image,
	sizes,
	className,
	children,
}: {
	image?: CaseStudyImage;
	sizes: string;
	className?: string;
	/** In place of the image, e.g. a scrolling track. */
	children?: ReactNode;
}) {
	return (
		<span className={`cs-phone ${className ?? ""}`}>
			<span className="cs-phone-bezel">
				<span className="cs-phone-screen">
					{children ??
						(image ? (
							<Image
								src={image.src}
								alt={image.alt}
								width={image.width}
								height={image.height}
								sizes={sizes}
								draggable={false}
								className="block h-auto w-full"
							/>
						) : null)}
				</span>
			</span>
		</span>
	);
}

/** A browser window: three dots and the address, over a viewport. */
export function BrowserFrame({
	url,
	children,
	className,
}: {
	url: string;
	children: ReactNode;
	className?: string;
}) {
	return (
		<span className={`cs-browser ${className ?? ""}`}>
			<span aria-hidden className="cs-browser-bar">
				<span className="cs-browser-dots">
					<span />
					<span />
					<span />
				</span>
				<span className="cs-browser-url">{url}</span>
			</span>
			<span className="cs-browser-view">{children}</span>
		</span>
	);
}
