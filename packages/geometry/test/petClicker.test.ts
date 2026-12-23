import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import Module from '../../../apps/web/node_modules/manifold-3d/manifold.js';
import { unzipSync, strFromU8 } from '../../../apps/web/node_modules/fflate';
import { buildPetClicker, readMxTool, RING_BORE } from '../../../apps/web/src/modules/pet-clicker/geometry';
import { buildLettering, parseNameFont } from '../../../apps/web/src/modules/pet-clicker/lettering';
import { readCollection, writeCollection } from '../../../apps/web/src/modules/pet-clicker/collection';
import { imageToArt } from '../../../apps/web/src/modules/pet-clicker/image';
import { restoreDesign, CAP_TRAVEL_MM, DEFAULT_DESIGN, SAMPLES, sampleDesign, type Pet } from '../../../apps/web/src/modules/pet-clicker/model';
import { buildSTLPart } from '../../../apps/web/src/clicker/export/stlExport';
import { buildThreeMF } from '../../../apps/web/src/clicker/export/threemfExport';

const loadAsset = (path: string) => new Uint8Array(readFileSync(
  new URL(`../../../apps/web/public/clicker-assets/${path}`, import.meta.url),
)).buffer;

function fixture() {
  const data = new Uint8ClampedArray(128 * 128 * 4);
  for (let y = 0; y < 128; y++) for (let x = 0; x < 128; x++) {
    const r = Math.hypot(x - 64, y - 64);
    data.set(r > 58 || r < 14 ? [16, 16, 16, 255] : [230, 80, 50, 255], (y * 128 + x) * 4);
  }
  return imageToArt({ data, width: 128, height: 128 }, 'badge.png', true);
}

describe('Pet clicker print geometry', () => {
  let wasm: Awaited<ReturnType<typeof Module>>;
  let font: ReturnType<typeof parseNameFont>;

  beforeAll(async () => {
    wasm = await Module();
    wasm.setup();
    font = parseNameFont(loadAsset('fonts/Nunito-1000.ttf'));
  });

  it('lays out Vietnamese accents and keeps blank plates and invalid input predictable', () => {
    expect(buildLettering(font, ['Hải', 'Đăng'], 40)).toEqual(buildLettering(font, ['Hải', 'Đăng'], 40));
    expect(buildLettering(font, ['  ', ''], 40)).toEqual({ lettering: [], labelHeight: 0 });
    expect(() => buildLettering(font, ['🐱'], 40)).toThrow('unsupported-character');
    expect(() => buildLettering(font, ['WWWWWWWWWWWWWWWWWW'], 30)).toThrow('name-too-long');
  });

  it('preserves edits across local add, rename, reopen and delete, including a logo and third line', () => {
    const db = new Map<string, string>();
    const store = { getItem: (k: string) => db.get(k) ?? null,
      setItem: (k: string, value: string) => db.set(k, value) };
    const design = { ...DEFAULT_DESIGN, thirdLine: 'An', heights: { head: 2.6 }, logo: fixture() };
    writeCollection(store, { id: 'one', title: 'One', design });
    writeCollection(store, { id: 'one', title: 'Two', design: { ...design, rounding: 0.6 } });
    expect(readCollection(store)).toEqual([{ id: 'one', title: 'Two', design: { ...design, rounding: 0.6 } }]);
    expect(writeCollection(store, 'one')).toEqual([]);
    expect(restoreDesign({ name: 'Old' })).toMatchObject({ name: 'Old', thirdLine: '', rounding: 1, relief: true });
  });

  it('cuts only the connected matte and places colored relief, three lines and logo over a continuous base', () => {
    const photo = fixture();
    expect(photo.regions.length).toBeGreaterThanOrEqual(2);
    expect(photo.regions.some(({ color }) => color === '#101010')).toBe(true);
    expect(() => imageToArt({ width: 8, height: 8, data: new Uint8ClampedArray(256) }, 'empty', true)).toThrow();
    const socket = readMxTool(wasm, loadAsset('switch/mx/mx-socket.3mf'), true);
    const stem = readMxTool(wasm, loadAsset('switch/mx/mx-stem.3mf'), false);
    const design = { ...DEFAULT_DESIGN, photo, logo: photo, logoRegion: 1, thirdLine: 'An',
      heights: { photo1: 2.4, logo: 1.8 }, rounding: 1.4 };
    const names = [design.name, design.secondLine, design.thirdLine];
    const lines = buildLettering(font, names, design.faceWidth);
    expect(lines.labelHeight).toBeGreaterThan(buildLettering(font, names.slice(0, 2), design.faceWidth).labelHeight);
    const model = buildPetClicker(wasm, socket, stem, { id: 1, design, ...lines });
    socket.delete();
    stem.delete();
    for (const [name, height] of [['logo', 1.8], ['raised-name', 1.2], ['raised-photo1', 2.4]] as const) {
      const part = model.parts.find((p) => p.name.startsWith(name))!;
      const z = part.vertProperties.filter((_, i) => i % 3 === 2);
      expect(Math.max(...z) - Math.min(...z)).toBeCloseTo(height, 3);
    }
    for (const part of model.monochrome) {
      const mesh = new wasm.Mesh(part);
      mesh.merge();
      const solid = wasm.Manifold.ofMesh(mesh);
      const shells = solid.decompose();
      expect(shells.filter((p) => p.volume() > 0.001)).toHaveLength(1);
      shells.forEach((p) => p.delete());
      solid.delete();
    }
  }, 60000);

  it.each([
    { pet: 'goat', faceWidth: 40, socketFit: 0 },
    { pet: 'goat', faceWidth: 30, socketFit: 3 },
    { pet: 'pony', faceWidth: 36, socketFit: 0 },
    { pet: 'hedgehog', faceWidth: 36, socketFit: 0 },
    { pet: 'cat', faceWidth: 30, socketFit: -2 },
    { pet: 'rabbit', faceWidth: 36, socketFit: 0 },
    { pet: 'bear', faceWidth: 48, socketFit: 3 },
  ] as const)('builds an MX assembly and valid print files for $pet', async ({ pet, faceWidth, socketFit }) => {
    // Let the test runner flush results between CPU-heavy WASM builds.
    await new Promise((resolve) => setTimeout(resolve, 0));
    const socket = readMxTool(wasm, loadAsset('switch/mx/mx-socket.3mf'), true);
    const stem = readMxTool(wasm, loadAsset('switch/mx/mx-stem.3mf'), false);
    const sample = SAMPLES.find((entry) => entry.pet === pet);
    const design = { ...(sample ? sampleDesign(sample) : DEFAULT_DESIGN), pet: pet as Pet, faceWidth, socketFit };
    design.relief = pet !== 'rabbit';
    design.fourColors = faceWidth === 30;
    const lines = buildLettering(font, [design.name, design.secondLine], faceWidth);
    expect(lines.lettering.length).toBeGreaterThanOrEqual(3);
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
      for (const solid of [body, cap]) {
        const shells = solid.decompose();
        expect(shells.filter((part) => part.volume() > 0.001)).toHaveLength(1);
        shells.forEach((part) => part.delete());
      }
      // The only through-hole projects to the centered eyelet above the switch.
      const footprint = body.project();
      const rings = footprint.toPolygons();
      const hole = rings.find((ring) => {
        const xs = ring.map(([x]) => x);
        return Math.abs(Math.max(...xs) - RING_BORE / 2) < 0.01
          && Math.abs(Math.min(...xs) + RING_BORE / 2) < 0.01 && ring.every(([, y]) => y > 0);
      });
      footprint.delete();
      expect(hole).toBeDefined();
      const colored = wasm.Manifold.union(solids);
      const pieces = colored.decompose();
      // Boolean recomposition of float32 color boundaries can yield zero-volume slivers.
      expect(pieces.filter((part) => part.volume() > 0.001)).toHaveLength(2);
      expect(solids.reduce((sum, solid) => sum + solid.volume(), 0)).toBeCloseTo(colored.volume(), 2);
      expect(model.faceUp).toBe(design.relief);
      if (design.relief) {
        expect(colored.volume()).toBeCloseTo(body.volume() + cap.volume(), 2);
        const feature = model.parts.find((part) => part.name.startsWith('raised-head-'))!;
        const levels = new Set(feature.vertProperties.filter((_, i) => i % 3 === 2));
        expect(levels.size).toBeGreaterThan(4);
        expect(Math.max(...levels) - Math.min(...levels)).toBeCloseTo(1.2, 3);
      } else expect(colored.volume()).toBeGreaterThan(body.volume() + cap.volume());
      pieces.forEach((part) => part.delete());
      colored.delete();
    } finally {
      [body, cap, pressed, clash, ...solids].forEach((solid) => solid.delete());
    }

    const files = unzipSync(buildThreeMF(model.parts, {
      target: 'bambu', topOrientation: model.faceUp ? 'face-up' : 'face-down', supports: model.faceUp ? 'on' : 'off',
    }));
    const xml = strFromU8(files['3D/3dmodel.model']);
    expect(xml.match(/<item\s/g)).toHaveLength(2);
    expect(xml).toContain('unit="millimeter"');
    expect(strFromU8(files['Metadata/model_settings.config'])).toContain('raised-name');
    expect(xml).not.toMatch(/NaN|Infinity|z="-/);

    for (const group of ['base', 'top'] as const) {
      const separate = unzipSync(buildThreeMF(model.parts.filter((p) => p.group === group), {
        target: 'bambu', topOrientation: model.faceUp ? 'face-up' : 'face-down', supports: model.faceUp ? 'on' : 'off',
      }));
      const single = strFromU8(separate['3D/3dmodel.model']);
      expect(single.match(/<item\s/g)).toHaveLength(1);
      expect(single).not.toMatch(/NaN|Infinity|z="-/);
      const config = JSON.parse(strFromU8(separate['Metadata/project_settings.config']));
      expect(config.filament_start_gcode).toHaveLength(config.filament_colour.length);
      expect(config.filament_end_gcode).toHaveLength(config.filament_colour.length);
      expect(config.filament_colour.length).toBeLessThanOrEqual(group === 'base' ? 2 : design.fourColors ? 4 : 5);

      const bytes = buildSTLPart(model.monochrome, group, model.faceUp);
      const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
      const triangles = view.getUint32(80, true);
      expect(triangles).toBeGreaterThan(100);
      expect(bytes.length).toBe(84 + 50 * triangles);
      const edgeCounts = new Map<string, number>();
      let floor = Infinity;
      for (let index = 0; index < triangles; index++) {
        const points: string[] = [];
        for (let vertex = 0; vertex < 3; vertex++) {
          const offset = 96 + index * 50 + vertex * 12;
          const z = view.getFloat32(offset + 8, true);
          floor = Math.min(floor, z);
          points.push([view.getFloat32(offset, true), view.getFloat32(offset + 4, true), z].join(','));
        }
        for (let j = 0; j < 3; j++) {
          const edge = [points[j], points[(j + 1) % 3]].sort().join('|');
          edgeCounts.set(edge, (edgeCounts.get(edge) ?? 0) + 1);
        }
      }
      expect([...edgeCounts].filter(([, count]) => count !== 2), pet + group + faceWidth).toEqual([]);
      expect(floor).toBeCloseTo(0, 5);
    }
  }, 60000);
});
