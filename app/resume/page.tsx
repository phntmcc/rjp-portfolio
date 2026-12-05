import type { Metadata } from "next";
import { SiteFooter } from "@/components/layout/site-footer";
import { EntranceMain } from "@/components/navigation/entrance-main";
import { ResumeEducation } from "@/components/resume/resume-education";
import { ResumeExperience } from "@/components/resume/resume-experience";
import { ResumeHero } from "@/components/resume/resume-hero";
import { ResumeSkills } from "@/components/resume/resume-skills";
import { resumeContent } from "@/content/resume";

export const metadata: Metadata = {
	title: "Resume",
	description: resumeContent.header.summary,
	alternates: {
		canonical: "/resume",
	},
	openGraph: {
		title: "Resume | Robbie Patterson",
		description: resumeContent.header.summary,
		url: "/resume",
	},
	twitter: {
		card: "summary_large_image",
		title: "Resume | Robbie Patterson",
		description: resumeContent.header.summary,
	},
};

export default function ResumePage() {
	return (
		<EntranceMain className="pg rs-page">
			<ResumeHero />
			<ResumeExperience />
			<ResumeSkills />
			<ResumeEducation />
			<SiteFooter />
		</EntranceMain>
	);
}
