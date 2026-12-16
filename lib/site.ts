export const SITE_NAME = 'Mackenzie Reid';

export const ROUTES = {
  home: '/',
  gallery: '/gallery/',
  about: '/about/',
  commissions: '/commissions/',
} as const;

export function withBasePath(path: string): string {
  if (!path.startsWith('/')) {
    throw new Error(`withBasePath: path must start with "/", got "${path}"`);
  }
  const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
  return `${basePath}${path}`;
}

export function formatPieceNumber(n: number): string {
  return String(n).padStart(2, '0');
}

export function pieceHref(slug: string): string {
  return `/pieces/${slug}/`;
}
