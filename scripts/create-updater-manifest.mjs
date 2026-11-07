import { readFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

export async function createUpdaterManifest(directory, version, repository = 'trancaodai1651/FormaForgeDT') {
  if (!/^\d+\.\d+\.\d+$/.test(version)) throw new Error('Release version must be stable semver');
  const platforms = {};
  for (const [asset, targets] of [
    ['FormaForgeDT-Windows-x64.exe', ['windows-x86_64']],
    ['FormaForgeDT-macOS-universal.app.tar.gz', ['darwin-aarch64', 'darwin-x86_64']],
  ]) {
    const file = await readFile(resolve(directory, asset));
    const signature = (await readFile(resolve(directory, `${asset}.sig`), 'utf8')).trim();
    if (!file.length || !signature || !/^[A-Za-z0-9+/=\r\n]+$/.test(signature)) throw new Error(`Missing or invalid signed artifact: ${asset}`);
    for (const target of targets) platforms[target] = { signature, url: `https://github.com/${repository}/releases/download/v${version}/${asset}` };
  }
  const manifest = { version, notes: 'MakerWorld China workspace and signed desktop updates. Save your work before installing.', pub_date: new Date().toISOString(), platforms };
  await writeFile(resolve(directory, 'latest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
  return manifest;
}
if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const config = JSON.parse(await readFile(new URL('../apps/desktop/src-tauri/tauri.conf.json', import.meta.url), 'utf8'));
  const tag = process.argv[3] ?? `v${config.version}`;
  if (tag !== `v${config.version}`) throw new Error(`Tag ${tag} does not match app version ${config.version}`);
  await createUpdaterManifest(process.argv[2] ?? 'release-assets', config.version);
  console.log(`Created signed updater manifest for ${config.version}`);
}
