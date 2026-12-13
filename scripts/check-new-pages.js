// List Hugo sitemap pages missing from each language's api.md and cli.md.
// Usage: node scripts/check-sitemap.js [sitemap-url]
import { existsSync, readdirSync, readFileSync } from 'node:fs';

// Trailing "." skips section home pages; the CLI index lists subcommands only
const INDEXES = {
	'api.md': /^https:\/\/gohugo\.io\/(functions|methods|hugo-pipes)\/./,
	'cli.md': /^https:\/\/gohugo\.io\/commands\/(?!hugo\/$)./,
};

async function load(url) {
	// fetch() does not support file: URLs
	if (url.startsWith('file:')) return readFileSync(new URL(url), 'utf8');
	const res = await fetch(url, { signal: AbortSignal.timeout(10_000) });
	if (!res.ok) throw new Error(`Cannot read sitemap: HTTP ${res.status}`);
	return res.text();
}

async function main() {
	const sitemap = await load(process.argv[2] ?? 'https://gohugo.io/sitemap.xml');
	const urls = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1]).sort();

	let checked = 0;
	for (const lang of readdirSync('content')) {
		for (const [name, pattern] of Object.entries(INDEXES)) {
			const file = `content/${lang}/reference/${name}`;
			if (!existsSync(file)) continue;
			checked++;

			const text = readFileSync(file, 'utf8').toLowerCase();
			const missing = [];
			for (const u of urls) {
				if (pattern.test(u) && !text.includes(`](${u.toLowerCase()})`)) {
					missing.push(u);
				}
			}
			if (!missing.length) continue;

			process.exitCode = 1;
			console.log(`${file}: ${missing.length} missing\n  ${missing.join('\n  ')}`);
		}
	}

	// Otherwise a wrong layout would pass silently
	if (!checked) throw new Error('No api.md or cli.md found under content/*/reference/');
	if (!process.exitCode) console.log('No missing pages');
}

await main();
