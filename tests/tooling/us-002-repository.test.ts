import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { functionBody, RENDER_API } from '../support/function-body';

// US-002 AC-8 (the manual check exists as its own file) and AC-9 (small
// upstream diff; pure core).

const UPSTREAM_BASE = '78c973d';
// Amendment 1 (D9): api-options.ts is no longer changed.
const ALLOWED = ['src/plugin/render-api/render-api.ts'];

describe('US-002 AC-9: upstream diff and pure core', () => {
	it('US-002 AC-9: the only changed upstream file is render-api.ts (api-options.ts back to upstream, D9)', () => {
		const r = spawnSync(
			'git',
			['diff', '--name-only', UPSTREAM_BASE, '--', 'src/plugin', 'src/frontend', 'src/shared', 'src/assets'],
			{
				encoding: 'utf8',
			},
		);
		expect(r.status).toBe(0);
		const changed = r.stdout.trim().split('\n').filter(Boolean);
		expect(changed.filter((f) => !ALLOWED.includes(f))).toEqual([]);
		expect(changed).toEqual(expect.arrayContaining(ALLOWED));
	});

	it('US-002 AC-9: each changed upstream file is listed in dependencies.md', () => {
		const deps = readFileSync('docs/technical/dependencies.md', 'utf8');
		for (const f of ALLOWED) expect(deps, f).toContain(`\`${f}\``);
	});

	it('US-002 AC-9: src/core imports no obsidian, electron or Node I/O module', () => {
		const files: string[] = [];
		const walk = (d: string): void => {
			for (const n of readdirSync(d)) {
				const p = join(d, n);
				if (statSync(p).isDirectory()) walk(p);
				else if (n.endsWith('.ts')) files.push(p);
			}
		};
		walk('src/core');
		expect(files.length, 'core files checked').toBeGreaterThanOrEqual(4);
		const bad = /(?:from\s+|require\()\s*['"](?:obsidian|electron|fs|path|os|child_process|node:[^'"]+)['"]/;
		for (const f of files) expect(bad.test(readFileSync(f, 'utf8')), f).toBe(false);
	});
});

describe('US-002 AC-10 withdrawn, D9: the growth and its option are gone', () => {
	it('US-002 D9: no file under src names maxPreviewHeight; core/preview/height.ts does not exist', () => {
		const r = spawnSync('git', ['grep', '-n', 'maxPreviewHeight', '--', 'src'], { encoding: 'utf8' });
		expect(r.stdout.trim()).toBe('');
		expect(existsSync('src/core/preview/height.ts')).toBe(false);
	});

	it('US-002 D7: render-api.ts has no preview growth (no restoreViewHeights, no nextPreviewHeight)', () => {
		const src = readFileSync(RENDER_API, 'utf8');
		expect(src).not.toMatch(/restoreViewHeights|nextPreviewHeight|effectiveMaxPreviewHeight/);
	});
});

describe('US-002 AC-3, AC-15: the main path renders detached', () => {
	it('US-002 AC-3: renderMarkdownView sends useFallbackRenderer to the fallback and everything else to renderDetached', () => {
		const body = functionBody('renderMarkdownView');
		expect(body.length, 'renderMarkdownView found').toBeGreaterThan(0);
		expect(body).toMatch(
			/if \(!preview\.rerender \|\| options\.useFallbackRenderer\)[\s\S]*?return renderMarkdownViewFallback\(preview, options\);/,
		);
		expect(body).toMatch(/return renderDetached\(preview, options\);/);
		expect(body).not.toMatch(/preview\.rerender\(/);
	});

	// US-004 supersedes AC-3's plugin-block rule: the 50 ms poll and the 5 000 ms
	// limit stay (as a literal or US-004's LIMIT_MS); upstream's "not rendered
	// correctly" warning is replaced by US-004 AC-4 (tests/tooling/us-004-repository.test.ts).
	it('US-002 AC-3: renderDetached renders with MarkdownRenderer.render and waits with a 50 ms poll, at most 5 000 ms', () => {
		const body = functionBody('renderDetached');
		expect(body.length, 'renderDetached found').toBeGreaterThan(0);
		expect(body).toMatch(/ObsidianRenderer\.render\(app, [^)]+, file\.path, /);
		expect(body).toMatch(/waitUntil\([\s\S]*?, (?:5000|LIMIT_MS), 50\)/);
		expect(body).toMatch(/wrapSections\(/);
		expect(body).toMatch(/addPreviewMarks\(/);
		expect(body).toMatch(/documentClass\(/);
	});

	it('US-002 AC-15: renderDetached loads mermaid when absent, runs the Dataview rendering and converts canvas elements', () => {
		const body = functionBody('renderDetached');
		// amendment 2 (D11): the mermaid load is one function both paths call; its body is checked below
		expect(code(body)).toMatch(/await\s+ensureMermaid\(\s*\);/);
		expect(body).toMatch(/DataviewRenderer\.isDataviewEnabled\(\)[\s\S]*?\.generate\(/);
		expect(body).toContain('canvas:not(.pdf-embed canvas)');
	});

	it('US-002 AC-14: postProcessHTML moves only pageFrontmatter(...) and removes embedded frontmatter', () => {
		const body = functionBody('postProcessHTML');
		expect(body).toMatch(/const frontmatter = pageFrontmatter\(html\);/);
		expect(body).toMatch(/removeEmbedFrontmatter\(html\)/);
		expect(body).not.toMatch(/html\.querySelector\("\.frontmatter"\)/);
	});
});

describe('US-002 AC-8: manual check in the working-copy vault', () => {
	const m05 = (): string => readFileSync('docs/technical/manual-checks/M05.md', 'utf8');
	const m10 = (): string => readFileSync('docs/technical/manual-checks/M10.md', 'utf8');

	it('US-002 AC-8 (amendment 1): M10 is its own file with build version and place, and names the new content and the open question', () => {
		const t = m10();
		expect(t.split('\n')[0]).toMatch(/^# M10 /);
		expect(t).toMatch(/\*\*Build:\*\* `[^`]+`/);
		expect(t).toMatch(/\*\*Runs in:\*\* the working-copy vault `Raiders of Arismyth Rules`/);
		for (const s of [
			'Body Magic',
			'Cantrips',
			'Curses',
			'Wizardry',
			'Fireball',
			'Invisible Magic Hand',
			'Edge Dice',
			'Dodge',
			'Giant Toad',
			'Battlefield Controller',
			'Ice Crystal',
			'Unable to find “Combat and Critical Failures” in 1.3.1 Combat',
			'fold',
		]) {
			expect(t, s).toContain(s);
		}
		expect(t).toMatch(/Is anything missing, odd or slow that this list did not ask about\?/);
		expect(t).toMatch(/August export/);
	});

	it('US-002 AC-8: M05 is its own file, starting with its id, the build version and the place it runs', () => {
		const t = m05();
		expect(t.split('\n')[0]).toMatch(/^# M05 /);
		expect(t).toMatch(/\*\*Build:\*\* `[^`]+`/);
		expect(t).toMatch(/\*\*Runs in:\*\* the working-copy vault `Raiders of Arismyth Rules`/);
	});

	it('US-002 AC-8: M05 names the content the pages must show and ends with the open question', () => {
		const t = m05();
		for (const s of [
			'Body Magic',
			'Cantrips',
			'Curses',
			'Wizardry',
			'Fireball',
			'Invisible Magic Hand',
			'Edge Dice',
		]) {
			expect(t, s).toContain(s);
		}
		expect(t).toMatch(/Is anything missing, odd or slow that this list did not ask about\?/);
	});

	it('US-002 AC-8: the manual-check index lists exactly the check files (SCAR-029)', () => {
		const files = readdirSync('docs/technical/manual-checks')
			.filter((f) => /^M\d{2}\.md$/.test(f))
			.sort();
		const index = readFileSync('docs/technical/manual-checks.md', 'utf8');
		const rows = [...index.matchAll(/\[(M\d{2})\]\(manual-checks\/(M\d{2})\.md\)/g)]
			.map((m) => `${m[2]}.md`)
			.sort();
		expect(rows).toEqual(files);
		expect(files).toContain('M05.md');
		expect(files).toContain('M10.md');
	});
});

/** The source without its comments (SCAR-023: a text check reads code, not prose). */
function code(src: string): string {
	return src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
}

describe('US-002 AC-16, D11 (amendment 2): the unasked fallback warns; shared steps are one function', () => {
	it('US-002 AC-16: in the fallback branch, before the fallback runs, unaskedFallbackWarning(path, has rerender, setting) is logged as a warning', () => {
		const body = code(functionBody('renderMarkdownView'));
		expect(body).toMatch(
			/if\s*\(\s*!preview\.rerender\s*\|\|\s*options\.useFallbackRenderer\s*\)\s*\{(?:(?!\breturn\b)[\s\S])*?const\s+unasked\s*=\s*unaskedFallbackWarning\(\s*preview\.file\.path\s*,\s*!!preview\.rerender\s*,\s*options\.useFallbackRenderer\s*,?\s*\)\s*;\s*if\s*\(\s*unasked\s*\)\s*ExportLog\.warning\(\s*unasked\s*\)\s*;[\s\S]*?return\s+renderMarkdownViewFallback\(\s*preview\s*,\s*options\s*\)/,
		);
	});

	it('US-002 D11: finishPage keeps only the sizer content when asked, appends to the container and adds the title as upstream', () => {
		const body = code(functionBody('finishPage'));
		expect(body.length, 'finishPage found').toBeGreaterThan(0);
		expect(body).toMatch(
			/if\s*\(\s*options\.createDocumentContainer\s*===\s*false\s*\)\s*\{?\s*newMarkdownEl\.outerHTML\s*=\s*newSizerEl\.innerHTML\s*;/,
		);
		expect(body).toMatch(/options\.container\?\.appendChild\(\s*newMarkdownEl\s*\)\s*;/);
		// SCAR-010: the joined steps keep upstream's order
		expect(body).toMatch(
			/createDocumentContainer[\s\S]*?options\.container\?\.appendChild[\s\S]*?options\.unifyTitleFormat[\s\S]*?return\s+newMarkdownEl\s*;/,
		);
		expect(body).toMatch(
			/if\s*\(\s*options\.unifyTitleFormat\s*\)\s*\{[\s\S]*?getTitleForFile\(\s*file\s*\)[\s\S]*?getIconForFile\(\s*file\s*\)[\s\S]*?renderMarkdownSimple\(\s*icon\.icon\s*\)\s*\)\s*\?\?\s*icon\.icon[\s\S]*?addTitle\(\s*options\.container\s*\?\?\s*newMarkdownEl\s*,\s*title\.title\s*,\s*title\.isDefault\s*,\s*iconSVG\s*,\s*icon\.isDefault\s*,\s*file\s*,\s*options\s*,?\s*\)/,
		);
	});

	it('US-002 D11: ensureMermaid loads mermaid only when it is absent', () => {
		const body = code(functionBody('ensureMermaid'));
		expect(body.length, 'ensureMermaid found').toBeGreaterThan(0);
		expect(body).toMatch(/if\s*\(\s*!window\.mermaid\s*\)\s*\{?\s*await\s+loadMermaid\(\s*\)\s*;/);
	});

	it('US-002 D11: both paths call finishPage and ensureMermaid and keep no copy of their steps', () => {
		for (const name of ['renderMarkdownViewFallback', 'renderDetached']) {
			const body = code(functionBody(name));
			expect(body.length, `${name} found`).toBeGreaterThan(0);
			expect(body, name).toMatch(
				/return\s+await\s+finishPage\(\s*\w+(?:\.file)?\s*,\s*newMarkdownEl\s*,\s*newSizerEl\s*,\s*options\s*,?\s*\)\s*;/,
			);
			expect(body, name).toMatch(/await\s+ensureMermaid\(\s*\)\s*;/);
			expect(body, name).not.toMatch(
				/getTitleForFile|getIconForFile|addTitle\(|createDocumentContainer|loadMermaid/,
			);
		}
	});

	it('US-002 D11: the whole file calls the title step and loadMermaid once each (a new copy fails here)', () => {
		const src = code(readFileSync(RENDER_API, 'utf8'));
		expect(src.match(/_MarkdownRendererInternal\.addTitle\(/g) ?? []).toHaveLength(1);
		expect(src.match(/await\s+loadMermaid\(\s*\)/g) ?? []).toHaveLength(1);
	});
});
