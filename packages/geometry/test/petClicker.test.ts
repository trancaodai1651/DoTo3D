import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import Module from '../../../apps/web/node_modules/manifold-3d/manifold.js';
import { unzipSync, strFromU8 } from '../../../apps/web/node_modules/fflate';
import { buildPetClicker, CAP_TRAVEL_MM, readMxTool } from '../../../apps/web/src/modules/pet-clicker/geometry';
import { buildLettering, parseNameFont } from '../../../apps/web/src/modules/pet-clicker/lettering';
import { DEFAULT_DESIGN, type Pet } from '../../../apps/web/src/modules/pet-clicker/model';
import { buildSTLPart } from '../../../apps/web/src/clicker/export/stlExport';
import { buildThreeMF } from '../../../apps/web/src/clicker/export/threemfExport';

const loadAsset = (path: string) => new Uint8Array(readFileSync(
  new URL(`../../../apps/web/public/clicker-assets/${path}`, import.meta.url),
)).buffer;

describe('Pet clicker print geometry', () => {
  let wasm: Awaited<ReturnType<typeof Module>>;
  let font: ReturnType<typeof parseNameFont>;

  beforeAll(async () => {
    wasm = await Module();
    wasm.setup();
    font = parseNameFont(loadAsset('fonts/anton.ttf'));
  });

  it.each([
    { pet: 'cat', faceWidth: 30, socketFit: -2 },
    { pet: 'rabbit', faceWidth: 36, socketFit: 0 },
    { pet: 'bear', faceWidth: 48, socketFit: 3 },
  ] as const)('builds an MX assembly and valid print files for $pet', ({ pet, faceWidth, socketFit }) => {
    const socket = readMxTool(wasm, loadAsset('switch/mx/mx-socket.3mf'), true);
    const stem = readMxTool(wasm, loadAsset('switch/mx/mx-stem.3mf'), false);
    const design = { ...DEFAULT_DESIGN, pet: pet as Pet, faceWidth, socketFit };
    const lines = buildLettering(font, ['Hải', 'Đăng'], faceWidth);
    expect(lines.lettering.length).toBeGreaterThan(6);
    const model = buildPetClicker(wasm, socket, stem, { id: 1, design, ...lines });
    socket.delete();
    stem.delete();

    const toSolid = (part: typeof model.parts[number]) => {
      const mesh = new wasm.Mesh(part);
      mesh.merge();
      return wasm.Manifold.ofMesh(mesh);
    };
    const solids = model.parts.map(toSolid);
    const [body, cap] = model.monochrome.map(toSolid);
    const pressed = cap.translate([0, 0, -CAP_TRAVEL_MM]);
    const clash = body.intersect(pressed);
    try {
      expect(model.dimensions.every((number) => Number.isFinite(number) && number > 0)).toBe(true);
      expect(solids.every((solid) => solid.volume() > 0)).toBe(true);
      expect(body.volume()).toBeGreaterThan(0);
      expect(cap.volume()).toBeGreaterThan(0);
      expect(clash.volume()).toBeLessThan(0.001);
      expect(solids.reduce((sum, solid) => sum + solid.volume(), 0))
        .toBeCloseTo(body.volume() + cap.volume(), 2);
    } finally {
      [body, cap, pressed, clash, ...solids].forEach((solid) => solid.delete());
    }

    const files = unzipSync(buildThreeMF(model.parts, {
      target: 'bambu', topOrientation: 'face-down', supports: 'off',
    }));
    const xml = strFromU8(files['3D/3dmodel.model']);
    expect(xml.match(/<item\s/g)).toHaveLength(2);
    expect(xml).toContain('unit="millimeter"');
    expect(strFromU8(files['Metadata/model_settings.config'])).toContain('raised-name');
    expect(xml).not.toMatch(/NaN|Infinity|z="-/);

    for (const group of ['base', 'top'] as const) {
      const bytes = buildSTLPart(model.monochrome, group);
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const triangles = view.getUint32(80, true);
      expect(triangles).toBeGreaterThan(100);
      expect(bytes.length).toBe(84 + 50 * triangles);
      let floor = Infinity;
      for (let index = 0; index < triangles; index++) {
        for (let vertex = 0; vertex < 3; vertex++) {
          floor = Math.min(floor, view.getFloat32(104 + index * 50 + vertex * 12, true));
        }
      }
      expect(floor).toBeCloseTo(0, 5);
    }
  });
});
