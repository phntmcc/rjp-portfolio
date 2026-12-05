export type ProjectGalleryImage = {
	id: string;
	src: string;
	alt: string;
	width: number;
	height: number;
};

export const projectsContent = {
	subhead:
		"A closer look at the work. Every project here ships with a full case study, from the problem and the calls I made to what actually happened once it was live.",
} as const;
