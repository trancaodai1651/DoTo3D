import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import Module from '../../../apps/web/node_modules/manifold-3d/manifold.js';
import { unzipSync, strFromU8 } from '../../../apps/web/node_modules/fflate';
import { buildPetClicker, readMxTool, RING_BORE } from '../../../apps/web/src/modules/pet-clicker/geometry';
import { buildLettering, parseNameFont } from '../../../apps/web/src/modules/pet-clicker/lettering';
import { CAP_TRAVEL_MM, DEFAULT_DESIGN, SAMPLES, sampleDesign, type Pet } from '../../../apps/web/src/modules/pet-clicker/model';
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
    font = parseNameFont(loadAsset('fonts/Nunito-1000.ttf'));
  });

  it('lays out Vietnamese accents and keeps blank plates and invalid input predictable', () => {
    expect(buildLettering(font, ['Hải', 'Đăng'], 40)).toEqual(buildLettering(font, ['Hải', 'Đăng'], 40));
    expect(buildLettering(font, ['  ', ''], 40)).toEqual({ lettering: [], labelHeight: 0 });
    expect(() => buildLettering(font, ['🐱'], 40)).toThrow('unsupported-character');
    expect(() => buildLettering(font, ['WWWWWWWWWWWWWWWWWW'], 30)).toThrow('name-too-long');
  });

  it.each([
    { pet: 'goat', faceWidth: 40, socketFit: 0 },
    { pet: 'goat', faceWidth: 30, socketFit: 3 },
    { pet: 'pony', faceWidth: 36, socketFit: 0 },
    { pet: 'hedgehog', faceWidth: 36, socketFit: 0 },
    { pet: 'cat', faceWidth: 30, socketFit: -2 },
    { pet: 'rabbit', faceWidth: 36, socketFit: 0 },
    { pet: 'bear', faceWidth: 48, socketFit: 3 },
  ] as const)('builds an MX assembly and valid print files for $pet', ({ pet, faceWidth, socketFit }) => {
    const socket = readMxTool(wasm, loadAsset('switch/mx/mx-socket.3mf'), true);
    const stem = readMxTool(wasm, loadAsset('switch/mx/mx-stem.3mf'), false);
    const sample = SAMPLES.find((entry) => entry.pet === pet);
    const design = { ...(sample ? sampleDesign(sample) : DEFAULT_DESIGN), pet: pet as Pet, faceWidth, socketFit };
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
      expect(colored.volume()).toBeGreaterThan(body.volume() + cap.volume());
      pieces.forEach((part) => part.delete());
      colored.delete();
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
      const separate = unzipSync(buildThreeMF(model.parts.filter((p) => p.group === group), {
        target: 'bambu', topOrientation: 'face-down', supports: 'off',
      }));
      const single = strFromU8(separate['3D/3dmodel.model']);
      expect(single.match(/<item\s/g)).toHaveLength(1);
      expect(single).not.toMatch(/NaN|Infinity|z="-/);
      const config = JSON.parse(strFromU8(separate['Metadata/project_settings.config']));
      expect(config.filament_start_gcode).toHaveLength(config.filament_colour.length);
      expect(config.filament_end_gcode).toHaveLength(config.filament_colour.length);
      expect(config.filament_colour.length).toBeLessThanOrEqual(group === 'base' ? 2 : design.fourColors ? 4 : 5);

      const bytes = buildSTLPart(model.monochrome, group);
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
  });
});
