import Module from 'manifold-3d';
import wasmUrl from 'manifold-3d/manifold.wasm?url';
import { buildPetClicker, readMxTool } from './geometry';
import type { BuildReply, BuildRequest } from './model';

async function loadAssets() {
  const asset = async (name: string) => {
    const response = await fetch(`${import.meta.env.BASE_URL}clicker-assets/switch/mx/${name}.3mf`);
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

worker.onmessage = async ({ data }: MessageEvent<BuildRequest>) => {
  try {
    assets ??= loadAssets().catch((error) => {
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
