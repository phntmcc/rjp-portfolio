/* The work index sets its own Open Graph fields, which stops it inheriting
   the site card from the root, so it re-exports that card here. */
export const runtime = "nodejs";

export { alt, contentType, default, size } from "../opengraph-image";
