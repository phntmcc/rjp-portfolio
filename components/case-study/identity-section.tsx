import Image from "next/image";
import type { CSSProperties } from "react";
import { brandFont } from "@/components/case-study/brand-fonts";
import { PhoneFrame } from "@/components/case-study/device-frames";
import { PaletteSwatch } from "@/components/case-study/palette-swatch";
import { SectionIntro } from "@/components/case-study/section-heading";
import { Reveal } from "@/components/motion/reveal";
import type {
	CaseStudyBrandFont,
	CaseStudyIdentitySection,
	CaseStudyLogoTile,
	CaseStudyRule,
	CaseStudyTypeface,
} from "@/content/case-studies/types";

function Logo({
	logo,
	wordFont,
}: {
	logo: CaseStudyLogoTile;
	wordFont: CaseStudyBrandFont | undefined;
}) {
	const ratio = `${logo.width} / ${logo.height}`;
	const art = logo.tint ? (
		<span
			role="img"
			aria-label={logo.alt}
			className="cs-logo-mask"
			style={
				{
					"--mask": `url("${logo.src}")`,
					"--ratio": ratio,
					background: logo.tint,
				} as CSSProperties
			}
		/>
	) : (
		<Image
			src={logo.src}
			alt={logo.alt}
			width={logo.width}
			height={logo.height}
			unoptimized={logo.src.endsWith(".svg")}
			sizes="(min-width: 1280px) 40vw, 80vw"
			className="cs-logo-img"
			style={{ aspectRatio: ratio }}
		/>
	);

	return (
		<li
			className="cs-logo"
			data-hero={logo.hero ? "" : undefined}
			data-word={logo.wordmark ? "" : undefined}
			data-dark={logo.dark ? "" : undefined}
			style={{ background: logo.ground }}
		>
			<span className="cs-logo-art">
				{art}
				{logo.wordmark ? (
					<span
						aria-hidden
						className={`cs-logo-word ${brandFont(wordFont)}`}
						style={{ color: logo.ink }}
					>
						{logo.wordmark}
					</span>
				) : null}
			</span>
			{logo.note ? <span className="cs-logo-note">{logo.note}</span> : null}
		</li>
	);
}

/** The sample line, with its accent phrase in the accent or a second face. */
function Sample({ face }: { face: CaseStudyTypeface }) {
	const { sample, sampleAccent } = face;
	const at = sampleAccent ? sample.indexOf(sampleAccent) : -1;
	if (!sampleAccent || at === -1) return <>{sample}</>;
	return (
		<>
			{sample.slice(0, at)}
			<span
				className={
					face.sampleAccentFont
						? `cs-type-swap ${brandFont(face.sampleAccentFont)}`
						: "cs-type-accent"
				}
			>
				{sampleAccent}
			</span>
			{sample.slice(at + sampleAccent.length)}
		</>
	);
}

function Face({ face, index }: { face: CaseStudyTypeface; index: number }) {
	const font = brandFont(face.font);
	const italic = face.italic ? "italic" : undefined;
	const lead = face.weights[0]?.weight;

	return (
		<Reveal as="li" delay={index * 0.06} className="cs-type">
			<span
				aria-hidden
				className={`cs-type-aa ${font}`}
				style={{ fontStyle: italic, fontWeight: lead }}
			>
				Aa
			</span>
			<div className="cs-type-meta">
				<h3
					className={`cs-type-name ${font}`}
					style={{ fontStyle: italic, fontWeight: lead }}
				>
					{face.name}
				</h3>
				<p className="cs-type-role">{face.role}</p>
				<p
					className={`cs-type-sample ${font}`}
					style={{ fontStyle: italic, fontWeight: lead }}
				>
					<Sample face={face} />
				</p>
				<ul className="cs-type-weights">
					{face.weights.map((weight) => (
						<li key={`${weight.weight}-${weight.label}`}>
							<span
								className={`cs-type-weight ${font}`}
								style={{ fontWeight: weight.weight, fontStyle: italic }}
							>
								{weight.weight}
							</span>
							<span className="cs-type-use">{weight.label}</span>
						</li>
					))}
				</ul>
			</div>
		</Reveal>
	);
}

function Rule({ rule }: { rule: CaseStudyRule }) {
	const { shape } = rule;
	const style = {
		borderRadius:
			shape.kind === "pill" ? 999 : shape.radius ? `${shape.radius}px` : 0,
		background: shape.background,
		color: shape.color,
		border: shape.border,
		fontWeight: shape.weight,
	} as CSSProperties;

	return (
		<li className="cs-rule">
			<span className="cs-rule-stage">
				<span
					className={`cs-rule-shape ${brandFont(shape.font)}`}
					data-kind={shape.kind}
					style={style}
				>
					{shape.text}
				</span>
			</span>
			<span className="cs-rule-label">{rule.label}</span>
		</li>
	);
}

/**
 * The brand system as a showcase: the logos on their real grounds, the
 * palette (click a swatch to copy it), the typefaces set in themselves, the
 * rules drawn as the real thing, and a light and dark pair.
 */
export function IdentitySection({
	section,
}: {
	section: CaseStudyIdentitySection;
}) {
	const wordFont = section.faces[0]?.font;

	return (
		<section id={`sec-${section.id}`} className="cs-section cs-identity">
			<SectionIntro heading={section.heading} body={section.body} />

			<Reveal
				as="ul"
				className="cs-xl cs-logos"
				data-count={String(section.logos.length)}
			>
				{section.logos.map((logo) => (
					<Logo
						key={`${logo.src}-${logo.ground}`}
						logo={logo}
						wordFont={wordFont}
					/>
				))}
			</Reveal>

			<Reveal as="ul" className="cs-xl cs-palette">
				{section.palette.map((swatch, index) => (
					<PaletteSwatch key={swatch.name} swatch={swatch} index={index} />
				))}
			</Reveal>

			<ul className="cs-xl cs-types">
				{section.faces.map((face, index) => (
					<Face key={face.name} face={face} index={index} />
				))}
			</ul>

			{section.rules?.length ? (
				<Reveal as="ul" className="cs-xl cs-rules">
					{section.rules.map((rule) => (
						<Rule key={rule.label} rule={rule} />
					))}
				</Reveal>
			) : null}

			{section.themes ? (
				<Reveal as="figure" className="cs-mid cs-themes">
					<div className="cs-themes-pair">
						<PhoneFrame
							image={section.themes.light}
							sizes="(min-width: 768px) 340px, 42vw"
						/>
						<PhoneFrame
							image={section.themes.dark}
							sizes="(min-width: 768px) 340px, 42vw"
						/>
					</div>
					<figcaption className="cs-caption">
						{section.themes.caption}
					</figcaption>
				</Reveal>
			) : null}
		</section>
	);
}
