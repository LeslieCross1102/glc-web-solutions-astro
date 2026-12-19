/** Public canonical origin: https, no www, matching Search Console. */
export const CANONICAL_ORIGIN = "https://glcwebsolutions.co.uk";
export const CANONICAL_HOST = "glcwebsolutions.co.uk";

const PUBLIC_HOSTS = new Set([CANONICAL_HOST, `www.${CANONICAL_HOST}`]);

/** Hosts that should emit the live canonical origin rather than the request host. */
export function publicOrigin(url: URL | string): string {
	const parsed = typeof url === "string" ? new URL(url) : url;
	if (PUBLIC_HOSTS.has(parsed.hostname) || parsed.hostname.endsWith(".workers.dev")) {
		return CANONICAL_ORIGIN;
	}
	return parsed.origin;
}

export function isPublicSiteHost(hostname: string): boolean {
	return PUBLIC_HOSTS.has(hostname);
}

/** Paths that must keep their exact spelling: files, APIs and the CMS. */
export function keepsExactPath(pathname: string): boolean {
	if (pathname.startsWith("/_emdash") || pathname.startsWith("/api/")) return true;
	const last = pathname.split("/").pop() ?? "";
	return last.includes(".");
}

export function withTrailingSlash(pathname: string): string {
	if (pathname === "/" || pathname.endsWith("/") || keepsExactPath(pathname)) return pathname;
	return `${pathname}/`;
}
