import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { PROVIDER_IDS } from '../src/shared/types';
import { PROVIDERS, providerById } from '../src/shared/providers';

// Every provider must be wired into all the places that cannot be type-checked:
// manifest.json, the build entries, icons, bubble styles, the host-name table.
const manifest = JSON.parse(readFileSync('manifest.json', 'utf8')) as {
  host_permissions: string[];
  content_scripts: Array<{ matches: string[]; js: string[] }>;
};
const build = readFileSync('scripts/build.mjs', 'utf8');
const css = readFileSync('src/sidepanel/styles.css', 'utf8');
const background = readFileSync('src/background.ts', 'utf8');
const bootstrap = readFileSync('src/content/provider-bootstrap.ts', 'utf8');

assert.deepEqual([...PROVIDERS.map((p) => p.id)].sort(), [...PROVIDER_IDS].sort(), 'PROVIDERS and PROVIDER_IDS must list the same ids');

for (const provider of PROVIDERS.filter((p) => p.enabled)) {
  const id = provider.id;
  const hosts = (provider.urlPatterns ?? []).map((pattern) => new URL(pattern.replace('*', '')).host);
  assert.ok(provider.homeUrl && hosts.length, `${id}: homeUrl and urlPatterns`);
  assert.ok(hosts.includes(new URL(provider.homeUrl!).host), `${id}: homeUrl host must be covered by urlPatterns`);

  // manifest: host permission + a content script that loads content/<id>.js on every host
  for (const pattern of provider.urlPatterns ?? []) {
    const origin = new URL(pattern.replace('*', '')).origin + '/*';
    if (!pattern.endsWith('/*') && !pattern.includes('/chat')) continue;
    assert.ok(manifest.host_permissions.includes(origin), `${id}: host_permissions is missing ${origin}`);
    const scripts = manifest.content_scripts.filter((group) => group.matches.includes(origin)).flatMap((group) => group.js);
    assert.ok(scripts.includes(`content/${id}.js`), `${id}: manifest does not load content/${id}.js on ${origin}`);
  }
  assert.ok(build.includes(`'content/${id}': 'src/content/${id}.ts'`), `${id}: missing build entry`);
  assert.ok(existsSync(`src/content/${id}.ts`), `${id}: missing content script source`);
  assert.ok(new RegExp(`\\b${id}: 'content/${id}\\.js'`).test(background), `${id}: missing in providerContentScripts`);
  assert.ok(existsSync(`LOGO/${provider.iconFile ?? `${id}.png`}`), `${id}: missing icon file`);
  assert.ok(css.includes(`.message-row.provider-${id} .message-bubble`), `${id}: missing bubble style`);
  assert.ok(css.includes(`.werewolf-event.provider-${id} .werewolf-event-body`), `${id}: missing game bubble style`);
  // hosts that run the generic bootstrap (all but the ones with their own bootstrap)
  if (!['doubao', 'minimax'].includes(id)) {
    for (const host of hosts) assert.ok(bootstrap.includes(`'${host}'`), `${id}: ${host} missing in provider-bootstrap`);
  }
}

// --- Yuanbao specifics ---------------------------------------------------------
const yuanbao = providerById.yuanbao;
assert.equal(yuanbao.label, '元宝');
assert.equal(yuanbao.enabled, true);
assert.equal(yuanbao.category, 'chat');
assert.equal(yuanbao.homeUrl, 'https://yuanbao.tencent.com/chat');
assert.deepEqual(yuanbao.urlPatterns, ['https://yuanbao.tencent.com/*']);
assert.equal(yuanbao.iconFile, 'yuanbao.png');
assert.equal(yuanbao.capabilities.attachments, false, 'no upload support was written, so it must not be advertised');
const liveness = manifest.content_scripts.find((g) => g.js.includes('content/page-liveness.js'))!;
assert.ok(liveness.matches.includes('https://yuanbao.tencent.com/*'), 'page-liveness must run on Yuanbao');

console.log(`provider registration (${PROVIDERS.length} providers, incl. yuanbao) tests passed`);
