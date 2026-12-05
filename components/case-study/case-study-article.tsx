import { AnatomySection } from "@/components/case-study/anatomy-section";
import { BriefSection } from "@/components/case-study/brief-section";
import { ConstraintsSection } from "@/components/case-study/constraints-section";
import { DecisionsSection } from "@/components/case-study/decisions-section";
import { DetailsSection } from "@/components/case-study/details-section";
import { FeaturesSection } from "@/components/case-study/features-section";
import { FlowSection } from "@/components/case-study/flow-section";
import { IdentitySection } from "@/components/case-study/identity-section";
import { MediaSection } from "@/components/case-study/media-section";
import { OutcomeSection } from "@/components/case-study/outcome-section";
import { PhotosSection } from "@/components/case-study/photos-section";
import { ScrollSection } from "@/components/case-study/scroll-section";
import { SpotlightSection } from "@/components/case-study/spotlight-section";
import { StatesSection } from "@/components/case-study/states-section";
import type { FlourishSetId } from "@/components/work/work-flourishes";
import type { CaseStudy } from "@/content/case-studies/types";

/** Renders a case study's reading body from its ordered `sections` blocks. */
export function CaseStudyArticle({ caseStudy }: { caseStudy: CaseStudy }) {
	const stickers = caseStudy.slug as FlourishSetId;
	// byrobbie's own promises are yellow sticky notes; the rest use their pastel.
	const note = caseStudy.slug === "byrobbie" ? "yellow" : "pastel";

	return (
		<>
			{caseStudy.sections.map((section) => {
				switch (section.type) {
					case "brief":
						return <BriefSection key={section.id} section={section} />;
					case "constraints":
						return (
							<ConstraintsSection
								key={section.id}
								section={section}
								stickers={stickers}
							/>
						);
					case "decisions":
						return (
							<DecisionsSection
								key={section.id}
								section={section}
								note={note}
							/>
						);
					case "spotlight":
						return <SpotlightSection key={section.id} section={section} />;
					case "features":
						return <FeaturesSection key={section.id} section={section} />;
					case "media":
						return <MediaSection key={section.id} section={section} />;
					case "identity":
						return <IdentitySection key={section.id} section={section} />;
					case "flow":
						return <FlowSection key={section.id} section={section} />;
					case "scroll":
						return <ScrollSection key={section.id} section={section} />;
					case "details":
						return <DetailsSection key={section.id} section={section} />;
					case "photos":
						return <PhotosSection key={section.id} section={section} />;
					case "anatomy":
						return <AnatomySection key={section.id} section={section} />;
					case "states":
						return <StatesSection key={section.id} section={section} />;
					case "outcome":
						return (
							<OutcomeSection
								key={section.id}
								section={section}
								live={Boolean(caseStudy.liveUrl)}
							/>
						);
					default:
						return null;
				}
			})}
		</>
	);
}
