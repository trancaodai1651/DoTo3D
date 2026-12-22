import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { buildPetClicker, readMxTool } from './geometry';
import { parse3MF } from '../../clicker/geometry/threemfImport';
import type { BuildReply, WorkerRequest } from './model';

async function loadAssets(assetRoot: string) {
  const asset = async (name: string) => {
    const response = await fetch(`${assetRoot}switch/mx/${name}.3mf`);
    if (!response.ok) throw new Error(`Could not load ${name}.`);
    return response.arrayBuffer();
  };
  const [wasm, socket, stem] = await Promise.all([
    Module({ locateFile: () => wasmUrl }), asset('mx-socket'), asset('mx-stem'),
  ]);
  wasm.setup();
  return { wasm, socket: readMxTool(wasm, socket, true), stem: readMxTool(wasm, stem, false) };
}

let assets: ReturnType<typeof loadAssets> | undefined;
const worker = self as unknown as Worker;

worker.onmessage = async ({ data }: MessageEvent<WorkerRequest>) => {
  if ('previewSwitch' in data) {
    try {
      const response = await fetch(data.assetRoot + 'switch/mx/mx-switch.3mf');
      if (!response.ok) throw new Error('MX switch preview unavailable.');
      const mesh = parse3MF(await response.arrayBuffer());
      const vertices = mesh.vertProperties;
      // Center the purchased part for the exploded view only.
      for (let axis = 0; axis < 2; axis++) {
        let min = Infinity;
        let max = -Infinity;
        for (let i = axis; i < vertices.length; i += 3) {
          min = Math.min(min, vertices[i]);
          max = Math.max(max, vertices[i]);
        }
        for (let i = axis; i < vertices.length; i += 3) vertices[i] -= (min + max) / 2;
      }
      worker.postMessage({ previewSwitch: mesh }, [vertices.buffer, mesh.triVerts.buffer]);
    } catch {
      worker.postMessage({ previewSwitch: null });
    }
    return;
  }
  try {
    assets ??= loadAssets(data.assetRoot).catch((error) => {
      assets = undefined;
      throw error;
    });
    const { wasm, socket, stem } = await assets;
    const model = buildPetClicker(wasm, socket, stem, data);
    const transfer = [...model.parts, ...model.monochrome].flatMap((part) => [
      part.vertProperties.buffer, part.triVerts.buffer,
    ]);
    worker.postMessage({ id: data.id, model } satisfies BuildReply, transfer);
  } catch (error) {
    worker.postMessage({ id: data.id, error: String(error) } satisfies BuildReply);
  }
};
