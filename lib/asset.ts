export const BASE_PATH = process.env.NEXT_PUBLIC_BASE_PATH ?? "";

/** Абсолютный путь к файлу из public с учётом basePath (GitHub Pages). */
export function asset(path: string): string {
	return `${BASE_PATH}${path.startsWith("/") ? path : `/${path}`}`;
}
