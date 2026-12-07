"use client";

import { useState } from "react";
import { aboutContent } from "@/content/about";

const { idle, playing } = aboutContent.music.record;

/** A record you can drop the needle on. It spins; there's no sound. */
export function RecordPlayer() {
	const [on, setOn] = useState(false);

	return (
		<button
			type="button"
			className="ab-record"
			aria-pressed={on}
			data-on={on ? "" : undefined}
			onClick={() => setOn((value) => !value)}
		>
			<span aria-hidden className="ab-record-deck">
				<span className="ab-record-disc">
					<span className="ab-record-label" />
				</span>
				<span className="ab-record-arm" />
			</span>
			<span className="ab-record-text font-mono">{on ? playing : idle}</span>
		</button>
	);
}
