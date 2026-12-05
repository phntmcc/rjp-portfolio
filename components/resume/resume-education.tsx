import { Reveal } from "@/components/motion/reveal";
import { Throwable } from "@/components/motion/throwable";
import { GpaCount } from "@/components/resume/gpa-count";
import { resumeContent } from "@/content/resume";

const GPA = /GPA\s+(\d+(?:\.\d+)?)\s*\/\s*(\d+(?:\.\d+)?)\.?\s*/;

/**
 * Education: the diploma and college on the left, the GPA as one big
 * number that counts up on the right, and a "Top Graduate" seal to fling.
 */
export function ResumeEducation() {
	const { degree, institution, details } = resumeContent.education;
	const match = details.match(GPA);
	const gpa = match?.[1];
	const scale = match?.[2];
	const honours = match ? details.replace(GPA, "").trim() : details;
	const topGraduate = /top graduate/i.test(honours);

	return (
		<section aria-labelledby="rs-education" className="rs-section">
			<Reveal
				as="h2"
				id="rs-education"
				className="rs-section-title font-display"
			>
				Education
			</Reveal>
			<Reveal className="rs-edu">
				<div className="rs-edu-main">
					<h3 className="rs-edu-degree font-display">{degree}</h3>
					<p className="rs-edu-school">{institution}</p>
					<p className="rs-edu-honours">{honours}</p>
				</div>
				{gpa && scale ? (
					<p className="rs-edu-gpa">
						<span className="rs-edu-gpa-value font-display">
							<span className="rs-screen-only">
								<GpaCount value={gpa} />
							</span>
							{/* Paper never scrolls the count into view, so print gets the number. */}
							<span className="rs-print-only">{gpa}</span>
						</span>
						<span className="rs-edu-gpa-label">
							GPA out of <span className="tabular">{scale}</span>
						</span>
					</p>
				) : null}
				{topGraduate ? (
					<span aria-hidden className="rs-edu-seal">
						<Throwable className="size-full">
							<span className="rs-seal font-display">
								<span>Top</span>
								<span>Graduate</span>
							</span>
						</Throwable>
					</span>
				) : null}
			</Reveal>
		</section>
	);
}
