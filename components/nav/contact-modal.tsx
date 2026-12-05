"use client";

import { useRef } from "react";
import { CopyEmail } from "@/components/home/copy-email";
import { TorontoTime } from "@/components/home/toronto-time";
import { useDialog } from "@/components/nav/use-dialog";
import { useSlidingPill } from "@/components/nav/use-sliding-pill";
import { contact, homeContent } from "@/content/home";

type ContactModalProps = {
	open: boolean;
	onClose: () => void;
};

/** "Say hi.": a frosted card with the email (copyable) and two links. */
export function ContactModal({ open, onClose }: ContactModalProps) {
	const cardRef = useRef<HTMLDivElement>(null);
	const linksRef = useRef<HTMLUListElement>(null);
	const pillRef = useRef<HTMLSpanElement>(null);
	const { heading, body } = homeContent.contactModal;

	useDialog({ open, onClose, containerRef: cardRef });
	useSlidingPill(linksRef, pillRef);

	return (
		<div
			className="contact-modal"
			data-open={open ? "" : undefined}
			inert={!open}
		>
			<div aria-hidden className="contact-modal-backdrop" onClick={onClose} />
			<div className="contact-modal-frame">
				<div
					ref={cardRef}
					role="dialog"
					aria-modal="true"
					aria-labelledby="contact-modal-heading"
					data-lenis-prevent
					className="contact-modal-card frost"
				>
					<div className="absolute top-4 right-4 md:top-6 md:right-6">
						<button
							type="button"
							onClick={onClose}
							className="nav-item nav-item-solid"
						>
							Close
						</button>
					</div>

					<h2
						id="contact-modal-heading"
						className="font-display text-[clamp(56px,6vw,84px)] leading-[0.95] font-bold tracking-[-0.045em] text-ink"
					>
						{heading}
					</h2>
					<p className="mt-4 max-w-[34ch] text-[clamp(18px,1.2vw,21px)] leading-[1.5] text-ink-muted">
						{body}
					</p>

					<div className="mt-8">
						<CopyEmail email={contact.email} />
					</div>

					<ul
						ref={linksRef}
						className="relative mt-6 -ml-[13px] flex flex-wrap md:-ml-[25px]"
					>
						<span ref={pillRef} aria-hidden className="slide-pill" />
						<li>
							<a
								href={contact.linkedin}
								target="_blank"
								rel="noopener noreferrer"
								data-pill-item
								className="nav-item"
							>
								LinkedIn
							</a>
						</li>
						<li>
							<a
								href={contact.github}
								target="_blank"
								rel="noopener noreferrer"
								data-pill-item
								className="nav-item"
							>
								GitHub
							</a>
						</li>
					</ul>

					<p className="mt-6 text-[clamp(18px,1.2vw,21px)] leading-[1.5] text-ink-muted">
						It&apos;s <TorontoTime className="text-ink" /> in Toronto.
					</p>
				</div>
			</div>
		</div>
	);
}
