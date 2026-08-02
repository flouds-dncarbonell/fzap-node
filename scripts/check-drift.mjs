#!/usr/bin/env node
/**
 * Compara o node contra o baseline da API FZAP e reporta drift em três eixos:
 *
 *   1. QUEBRA   — o node chama rota que não existe mais na API (falha em runtime)
 *   2. LACUNA   — rota em escopo na API sem cobertura no node
 *   3. EVENTOS  — evento suportado pelo servidor ausente do FZAPTrigger
 *
 * Uso:
 *   node scripts/check-drift.mjs            compara contra docs/fzap-api-baseline.json
 *   node scripts/check-drift.mjs --against-source   regenera do fzap e compara (detecta
 *                                                   API que andou desde o último baseline)
 *
 * Sai com código 1 se houver QUEBRA. Lacunas e eventos são informativos.
 */
import { readFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const baselinePath = join(root, 'docs/fzap-api-baseline.json');

const baseline = process.argv.includes('--against-source')
	? JSON.parse(execFileSync('node', [join(root, 'scripts/extract-api.mjs')], { encoding: 'utf8' }))
	: JSON.parse(readFileSync(baselinePath, 'utf8'));

const NODE_FILES = [
	'nodes/FZAP/Fzap.node.ts',
	'nodes/FZAP/GenericFunctions.ts',
	'nodes/FZAP/FzapTrigger.node.ts',
];

/** Normaliza params: `${x}` e {id} viram {p}, igual ao extrator. */
function normalize(path) {
	return (
		path
			.replace(/\$\{[^}]*\}/g, '{p}')
			.replace(/\{[^}]+\}/g, '{p}')
			.replace(/\/+$/, '') || '/'
	);
}

function nodeCalls() {
	const calls = new Set();
	for (const file of NODE_FILES) {
		const src = readFileSync(join(root, file), 'utf8');
		// fzapApiRequest.call(this, 'POST', '/chat/send/text', ...) — inclusive multilinha
		for (const m of src.matchAll(
			/fzapApiRequest\w*\.call\(\s*this,\s*'(\w+)',\s*[`']([^`']+)[`']/g,
		)) {
			calls.add(`${m[1]} ${normalize(m[2])}`);
		}
		// chamadas httpRequest diretas em GenericFunctions (loadOptions)
		for (const m of src.matchAll(/method:\s*'(\w+)',\s*url:\s*`\$\{baseUrl\}([^`]+)`/g)) {
			calls.add(`${m[1]} ${normalize(m[2])}`);
		}
	}
	return calls;
}

function triggerEvents() {
	const src = readFileSync(join(root, 'nodes/FZAP/FzapTrigger.node.ts'), 'utf8');
	// Event names are not all bare words: the VoIP lifecycle uses dots (`call.ringing`)
	// and the WAHA bundle an underscore (`WAHA_MEGA`). Matching only [A-Za-z] reported
	// them as missing while they sat right there in the list.
	return new Set([...src.matchAll(/value:\s*'([A-Za-z][\w.]*)'/g)].map((m) => m[1]));
}

const covered = nodeCalls();
const apiSet = new Set(baseline.endpoints.map((e) => `${e.method} ${e.path}`));
const inScope = baseline.endpoints.filter((e) => e.inScope);

const broken = [...covered].filter((c) => !apiSet.has(c));

/**
 * Uma rota registrada com vários métodos no mesmo Handle (methodAliases) é um só
 * handler: chamar POST /community/update cobre também o PATCH. Sem isso o alias
 * fica como lacuna para sempre, porque não há o que implementar.
 */
const isCovered = (e) =>
	(e.methodAliases ?? [e.method]).some((m) => covered.has(`${m} ${e.path}`));

const gaps = inScope.filter((e) => !isCovered(e));

const events = triggerEvents();
const missingEvents = baseline.events.filter((e) => !events.has(e));
const staleEvents = [...events].filter(
	(e) => !baseline.events.includes(e) && !['admin', 'instance', 'All'].includes(e),
);

const pct = ((1 - gaps.length / inScope.length) * 100).toFixed(0);
console.log(`Baseline de ${baseline.generatedAt} — ${inScope.length} endpoints em escopo`);
console.log(`Cobertura do node: ${inScope.length - gaps.length}/${inScope.length} (${pct}%)\n`);

if (broken.length) {
	console.log(`QUEBRA — ${broken.length} rota(s) chamadas pelo node que não existem na API:`);
	for (const b of broken) console.log(`  ${b}`);
	console.log();
}

if (gaps.length) {
	const byArea = {};
	for (const g of gaps) (byArea[g.path.split('/')[1]] ??= []).push(g);
	console.log(`LACUNA — ${gaps.length} endpoint(s) em escopo sem cobertura:`);
	for (const [area, list] of Object.entries(byArea).sort((a, b) => b[1].length - a[1].length)) {
		console.log(`\n  ${area} (${list.length})`);
		for (const g of list) console.log(`    ${g.method} ${g.path}${g.documented ? '' : '  [sem doc no spec.yml]'}`);
	}
	console.log();
}

if (missingEvents.length) {
	console.log(`EVENTOS — ${missingEvents.length} suportado(s) pelo servidor, ausentes do trigger:`);
	console.log(`  ${missingEvents.join(', ')}\n`);
}
if (staleEvents.length) {
	console.log(`EVENTOS — no trigger mas não em supportedEventTypes: ${staleEvents.join(', ')}\n`);
}

if (!broken.length && !gaps.length && !missingEvents.length) console.log('Sem drift.');
process.exit(broken.length ? 1 : 0);
