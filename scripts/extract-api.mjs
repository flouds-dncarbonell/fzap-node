#!/usr/bin/env node
/**
 * Extrai o contrato da API FZAP a partir do código-fonte Go.
 *
 * routes.go é a fonte de verdade primária: static/api/spec.yml é mantido à mão
 * e fica atrás do código. O spec entra só como fonte secundária, para marcar
 * quais rotas têm documentação de request/response.
 *
 * Uso: node scripts/extract-api.mjs [--fzap <path>]
 * Emite o baseline em stdout como JSON.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const DEFAULT_FZAP = process.env.FZAP_PATH ?? join(process.env.HOME ?? '', 'apps/fzap');

// Rotas que nunca fazem parte da superfície de automação do node.
// Ver UPDATE.md > Escopo.
const OUT_OF_SCOPE = [
	/^\/debug\//,
	/^\/static\//,
	/^\/assets\//,
	/^\/avatars\//,
	/^\/api\//, // i18n e arquivos do dashboard
	/^\/favicon/,
	/^\/public\//, // dashboard público
	/^\/dash/,
	/^\/docs\//,
	/^\/internal\//,
	/^\/license\b/,
	/^\/test\b/,
	/^\/whitelabel\//,
	/^\/manifest\.webmanifest/,
	/^\/service-worker\.js/,
	/^\/\{p\}\//, // rota catch-all de plataforma
	/^\/mcp\//,
	/^\/waha\//, // camada de compatibilidade WAHA, tem node próprio
	/^\/admin\//, // superfície de administração do dashboard
	/^\/chatwoot\//, // integração server-to-server, não é automação n8n
	/^\/chatme\//,
	/^\/typebot\//,
	/^\/cloudapi\/embedded-signup/,
	/^\/embed\//,
	/\/stream$/, // SSE, não modelável como operação de node
	/\/ws$/, // websocket
	/^\/wa\//, // pixel de tracking e attribution, consumido pelo browser
	/^\/docs\b/,
	/^\/sticker\//, // serve o arquivo do sticker
	/^\/connect\//, // pareamento via browser
];

// Métodos que nunca viram operação de node.
const OUT_OF_SCOPE_METHODS = new Set(['OPTIONS', 'HEAD']);

function parseRoutes(src) {
	const lines = src.split('\n');
	// nome da variável do subrouter -> prefixo de path acumulado
	const prefixes = new Map([['s.router', '']]);
	const routes = [];

	for (const line of lines) {
		// adminRoutes := s.router.PathPrefix("/admin").Subrouter()
		const sub = line.match(
			/(\w+)\s*:?=\s*([\w.]+)\.PathPrefix\("([^"]+)"\)\.Subrouter\(\)/,
		);
		if (sub) {
			const [, name, parent, prefix] = sub;
			prefixes.set(name, (prefixes.get(parent) ?? '') + prefix);
			continue;
		}

		// xRoutes.Handle("/users", ...).Methods("GET", "POST")
		const route = line.match(
			/([\w.]+)\.(?:Handle|HandleFunc)\("([^"]+)"[\s\S]*?\.Methods\(([^)]*)\)/,
		);
		if (!route) continue;
		const [, router, path, methodsRaw] = route;
		const prefix = prefixes.get(router);
		if (prefix === undefined) continue; // router desconhecido, provavelmente não é rota

		const methods = [...methodsRaw.matchAll(/"(\w+)"/g)].map((m) => m[1]);
		const fullPath = normalize(prefix + path);
		const noOpenapi = line.includes('[NO-OPENAPI]');

		// Um mesmo Handle com vários métodos (Methods("POST", "DELETE")) é o mesmo
		// handler aceitando sinônimos — cobrir um método cobre a rota. Rotas com o
		// mesmo path vindas de Handles diferentes não entram aqui: são operações
		// distintas e continuam contando separado.
		for (const method of methods) {
			routes.push({ method, path: fullPath, noOpenapi, methodAliases: methods });
		}
	}
	return routes;
}

/** Normaliza params de path para {p} — mux e OpenAPI nomeiam diferente. */
function normalize(path) {
	return path.replace(/\{[^}]+\}/g, '{p}').replace(/\/+$/, '') || '/';
}

function parseSpecPaths(src) {
	const paths = new Set();
	let current = null;
	let inPaths = false;
	for (const line of src.split('\n')) {
		if (/^paths:/.test(line)) {
			inPaths = true;
			continue;
		}
		if (inPaths && /^[a-z]/.test(line)) inPaths = false;
		if (!inPaths) continue;
		const p = line.match(/^ {2}(\/\S*):/);
		if (p) {
			current = p[1];
			continue;
		}
		const m = line.match(/^ {4}(get|post|put|patch|delete):/);
		if (m && current) paths.add(`${m[1].toUpperCase()} ${normalize(current)}`);
	}
	return paths;
}

function parseEvents(src) {
	const block = src.match(/var supportedEventTypes = \[\]string\{([\s\S]*?)\n\}/);
	if (!block) throw new Error('supportedEventTypes não encontrado em constants.go');
	const events = [...block[1].matchAll(/"([^"]+)"/g)].map((m) => m[1]);
	// alguns eventos vivem em const fora do array (ex: automationEventType)
	for (const m of src.matchAll(/^const \w*[eE]ventType\w* = "([^"]+)"/gm)) events.push(m[1]);
	return [...new Set(events)].sort();
}

function inScope(path, method) {
	return !OUT_OF_SCOPE_METHODS.has(method) && !OUT_OF_SCOPE.some((re) => re.test(path));
}

const argIdx = process.argv.indexOf('--fzap');
const fzap = argIdx > -1 ? process.argv[argIdx + 1] : DEFAULT_FZAP;

const routes = parseRoutes(readFileSync(join(fzap, 'routes.go'), 'utf8'));
const spec = parseSpecPaths(readFileSync(join(fzap, 'static/api/spec.yml'), 'utf8'));
const events = parseEvents(readFileSync(join(fzap, 'constants.go'), 'utf8'));

const endpoints = routes
	.map((r) => ({
		method: r.method,
		path: r.path,
		inScope: inScope(r.path, r.method),
		documented: spec.has(`${r.method} ${r.path}`),
		noOpenapi: r.noOpenapi,
		...(r.methodAliases.length > 1 ? { methodAliases: r.methodAliases } : {}),
	}))
	.filter((r, i, all) => all.findIndex((o) => o.method === r.method && o.path === r.path) === i)
	.sort((a, b) => (a.path + a.method).localeCompare(b.path + b.method));

process.stdout.write(
	JSON.stringify(
		{
			$comment:
				'Gerado por scripts/extract-api.mjs a partir de routes.go/constants.go do FZAP. Não editar à mão — rode npm run api:baseline.',
			generatedAt: new Date().toISOString().slice(0, 10),
			source: { routes: 'routes.go', spec: 'static/api/spec.yml', events: 'constants.go' },
			endpoints,
			events,
		},
		null,
		'\t',
	) + '\n',
);
