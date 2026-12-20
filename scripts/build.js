// usage: node scripts/build.js [--fonts] [--site] [--pdf]
import { execFileSync } from 'node:child_process'
import { createHash } from 'node:crypto'
import { existsSync, mkdirSync, readFileSync, readdirSync, renameSync, statSync, writeFileSync } from 'node:fs'
import { dirname, join, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { parseArgs } from 'node:util'

process.chdir(resolve(dirname(fileURLToPath(import.meta.url)), '..'))

const log = (msg) => console.log(`[${new Date().toTimeString().slice(0, 8)}] ${msg}`)

function run(cmd, ...args) {
	log(`$ ${cmd} ${args.join(' ')}`)
	try {
		execFileSync(cmd, args, { stdio: 'inherit' })
	} catch (e) {
		throw new Error(`FAILED (exit ${e.status}): ${cmd} ${args.join(' ')}`)
	}
}

const out = (cmd, ...args) => execFileSync(cmd, args, { encoding: 'utf8' }).trim()

const USAGE = 'Usage: node scripts/build.mjs [--fonts] [--site] [--pdf]'

let flags
try {
	flags = parseArgs({
		options: {
			fonts: { type: 'boolean' },
			site: { type: 'boolean' },
			pdf: { type: 'boolean' },
		},
	}).values
	if (Object.keys(flags).length === 0) throw new Error('No option given')
} catch (e) {
	console.error(`${e.message}\n${USAGE}`)
	process.exit(2)
}

try {
	if (flags.fonts) {
		const NOTO = 'https://raw.githubusercontent.com/notofonts/noto-cjk'
		const SERIF = `${NOTO}/Serif2.003/Serif/SubsetOTF/TC`
		const SANS = `${NOTO}/Sans2.004/Sans/SubsetOTF/TC`
		const JB = 'https://raw.githubusercontent.com/JetBrains/JetBrainsMono/v2.304'

		const files = {
			'assets/fonts/NotoSerifTC-Regular.otf': `${SERIF}/NotoSerifTC-Regular.otf`,
			'assets/fonts/NotoSerifTC-Bold.otf': `${SERIF}/NotoSerifTC-Bold.otf`,
			'assets/fonts/NotoSansTC-Regular.otf': `${SANS}/NotoSansTC-Regular.otf`,
			'assets/fonts/NotoSansTC-Bold.otf': `${SANS}/NotoSansTC-Bold.otf`,
			'assets/fonts/JetBrainsMono-Regular.woff2': `${JB}/fonts/webfonts/JetBrainsMono-Regular.woff2`,
			'assets/fonts/JetBrainsMono-Bold.woff2': `${JB}/fonts/webfonts/JetBrainsMono-Bold.woff2`,
			'static/fonts/OFL-NotoSerifTC.txt': `${NOTO}/Serif2.003/Serif/LICENSE`,
			'static/fonts/OFL-NotoSansTC.txt': `${NOTO}/Sans2.004/LICENSE`,
			'static/fonts/OFL-JetBrainsMono.txt': `${JB}/OFL.txt`,
		}

		mkdirSync('assets/fonts', { recursive: true })
		mkdirSync('static/fonts', { recursive: true })

		for (const [dest, url] of Object.entries(files)) {
			log(`GET ${url}`)
			const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
			if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`)
			writeFileSync(`${dest}.part`, Buffer.from(await res.arrayBuffer()))
			renameSync(`${dest}.part`, dest)
			log(`  saved ${dest}`)
		}

		log('sha256 of vendored files:')
		for (const dest of Object.keys(files)) {
			log(`${createHash('sha256').update(readFileSync(dest)).digest('hex')}  ${dest}`)
		}
	}

	if (flags.site) {
		const baseUrl = process.env.BASE_URL
		if (!baseUrl) throw new Error('BASE_URL is not set')

		log(out('hugo', 'version'))
		run('hugo', 'build', '--gc', '--minify', '--baseURL', `${baseUrl}/`)
		const count = readdirSync('public', { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).length
		log(`Built ${count} files`)
	}

	if (flags.pdf) {
		if (!existsSync('public')) throw new Error('public/ not found, run `build.mjs --site` first')

		run('pnpm', 'exec', 'playwright', 'install', '--with-deps', 'chromium')
		run('sudo', 'apt-get', 'update')
		run('sudo', 'apt-get', 'install', '-y', 'qpdf')
		log(out('qpdf', '--version').split('\n')[0])

		process.env.SOURCE_DATE_EPOCH = out('git', 'log', '-1', '--format=%ct')
		log(`SOURCE_DATE_EPOCH=${process.env.SOURCE_DATE_EPOCH}`)

		run('pnpm', 'run', 'pdf')
		for (const f of readdirSync('public/pdf')) {
			log(`  ${f} ${(statSync(join('public/pdf', f)).size / 1024).toFixed(0)}K`)
		}
	}
} catch (e) {
	log(`ERROR: ${e.message}`)
	process.exit(1)
}
