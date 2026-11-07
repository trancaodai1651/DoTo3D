import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { expect, it } from 'vitest';
// @ts-expect-error Standalone Node release utility has no declaration file.
import { createUpdaterManifest } from '../../../scripts/create-updater-manifest.mjs';

it('publishes immutable signed URLs for Windows and both universal macOS architectures', async () => {
  const directory = await mkdtemp(join(tmpdir(), 'ff-updater-'));
  try {
    for (const asset of ['FormaForgeDT-Windows-x64.exe', 'FormaForgeDT-macOS-universal.app.tar.gz']) { await writeFile(join(directory, asset), 'fixture'); await writeFile(join(directory, `${asset}.sig`), 'c2lnbmF0dXJl'); }
    await createUpdaterManifest(directory, '0.1.19');
    const feed = JSON.parse(await readFile(join(directory, 'latest.json'), 'utf8'));
    expect(Object.keys(feed.platforms)).toEqual(['windows-x86_64', 'darwin-aarch64', 'darwin-x86_64']);
    expect(feed.platforms['windows-x86_64'].url).toContain('/download/v0.1.19/FormaForgeDT-Windows-x64.exe');
    expect(feed.platforms['darwin-aarch64']).toEqual(feed.platforms['darwin-x86_64']);
    await rm(join(directory, 'FormaForgeDT-Windows-x64.exe.sig'));
    await expect(createUpdaterManifest(directory, '0.1.19')).rejects.toThrow();
    await expect(createUpdaterManifest(directory, 'wrong')).rejects.toThrow();
  } finally { await rm(directory, { recursive: true, force: true }); }
});
