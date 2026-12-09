// Semua tautan internal lewat sini supaya situs tetap jalan kalau di-deploy di subpath.
const base = import.meta.env.BASE_URL.replace(/\/$/, '');

export function href(path: string): string {
  return base + (path.startsWith('/') ? path : '/' + path);
}
