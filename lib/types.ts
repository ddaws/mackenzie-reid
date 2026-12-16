export interface Piece {
  slug: string;
  name: string;
  number: number;
  material: string;
  made: string;
  image: string; // as written in frontmatter, e.g. '/images/pieces/hollow-band.jpg' (no basePath)
  imageAlt: string;
  summary: string;
  ctaHeading: string; // frontmatter cta_heading or 'Want one like this?'
  bodyHtml: string; // rendered Markdown story
}

export type PieceListName = 'gallery' | 'landing';
