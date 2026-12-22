import type { CrossSection, Manifold, ManifoldToplevel } from 'manifold-3d';
import { BuildContext } from '../../clicker/geometry/buildContext';
import { petArtwork, pigments, type Pigment } from './artwork';
import { parse3MF } from '../../clicker/geometry/threemfImport';
import type { ClickerPart, Ring } from '../../clicker/types';
import { hexToRgb } from '../../pages/mekey-studio/model';
import { CAP_TRAVEL_MM, type BuildRequest, type PetModel } from './model';

const CAP_HEIGHT = 2.4;
const INLAY_DEPTH = 0.8;
const WELL_CLEARANCE = 0.35;
const WALL = 1.9;
const FLOOR = 1.6;
export const RING_BORE = 3.6;

export function readMxTool(wasm: ManifoldToplevel, bytes: ArrayBuffer, socket: boolean) {
  const mesh = new wasm.Mesh(parse3MF(bytes));
  mesh.merge();
  const solid = wasm.Manifold.ofMesh(mesh);
  try {
    if (solid.isEmpty()) throw new Error('Invalid MX geometry.');
    const { min, max } = solid.boundingBox();
    return solid.translate([-(min[0] + max[0]) / 2, -(min[1] + max[1]) / 2, socket ? -max[2] : 0]);
  } finally {
    solid.delete();
  }
}

function toPart(solid: Manifold, group: 'base' | 'top', name: string, color: string): ClickerPart {
  if (solid.isEmpty()) throw new Error(`Invalid mesh: ${name}`);
  const mesh = solid.getMesh();
  return {
    kind: group === 'base' ? 'body' : 'cap',
    group,
    name,
    colorRgb: hexToRgb(color),
    numProp: mesh.numProp,
    vertProperties: new Float32Array(mesh.vertProperties),
    triVerts: new Uint32Array(mesh.triVerts),
  };
}

export function buildPetClicker(
  wasm: ManifoldToplevel,
  socket: Manifold,
  stem: Manifold,
  { design, lettering, labelHeight }: BuildRequest,
): PetModel {
  const context = new BuildContext(wasm);
  const { track } = context;
  const art = petArtwork(design);
  const scale = design.faceWidth / art.width;
  const polygon = (ring: Ring) => track(new wasm.CrossSection(
    [ring.map(([x, y]): [number, number] => [x * scale, (art.center - y) * scale])], 'EvenOdd',
  ));
  const offset = (section: CrossSection, delta: number) => track(section.offset(delta, 'Round', 2, 48));
  const close = (section: CrossSection, radius: number) =>
    track(offset(offset(section, radius), -radius).simplify(0.012));
  // Clipper returns CCW exterior contours and CW counters. Only the raised
  // letters retain their counters. The plate underneath must be solid.
  const fill = (section: CrossSection) => track(new wasm.CrossSection(
    section.toPolygons().filter((ring) => ring.reduce((sum, [x, y], i) => {
      const next = ring[(i + 1) % ring.length];
      return sum + x * next[1] - y * next[0];
    }, 0) > 0), 'NonZero',
  ));
  const union = (...sections: CrossSection[]) => track(wasm.CrossSection.union(sections));
  const extrude = (section: CrossSection, bottom: number, top: number) => {
    const solid = track(section.extrude(top - bottom));
    return track(solid.translate([0, 0, bottom]));
  };

  try {
    const layers = art.layers.map((layer) => ({ ...layer, region: polygon(layer.path) }));
    const outline = union(...layers.filter((layer) => layer.outline).map((layer) => layer.region));
    const face = fill(close(outline, 0.33));
    const palette = pigments(design);
    const masks = new Map<Pigment, CrossSection[]>();
    let unpainted = face;
    // Subtract in front-to-back order so no two filaments occupy the same volume.
    for (const { region, color, outline: edge } of layers.reverse()) {
      // Overscan the outline by more than the contour simplification tolerance.
      // This avoids hairline islands of the background color at curved edges.
      const mask = edge ? offset(region, 0.055) : region;
      const visible = track(unpainted.intersect(mask));
      unpainted = track(unpainted.subtract(mask));
      if (visible.isEmpty() || color === 'faceColor') continue;
      const group = masks.get(color) ?? [];
      group.push(visible);
      masks.set(color, group);
    }
    const inlays = [...masks].map(([color, areas]) => ({ color, area: union(...areas) }));
    const markings = union(...inlays.map(({ area }) => area));
    const coat = track(face.subtract(markings));

    const capBottom = stem.boundingBox().max[2] - 0.2;
    const capTop = capBottom + CAP_HEIGHT;
    const inlayBottom = capTop - INLAY_DEPTH;
    const skirtInner = track(face.offset(-1.25, 'Round', 2, 40));
    const switchClearance = track(wasm.CrossSection.square([17.5, 17.5], true));
    const skirtProfile = track(face.subtract(union(skirtInner, switchClearance)));
    // The skirt hides the side gap and stays above the cavity floor at full travel.
    const skirt = extrude(skirtProfile, capBottom - CAP_TRAVEL_MM - 0.45, capBottom + 0.25);
    const carrier = track(wasm.Manifold.union([stem, skirt, extrude(face, capBottom, inlayBottom)]));
    const cap = track(wasm.Manifold.union([stem, skirt, extrude(face, capBottom, capTop)]));
    // STL has no color channels. Recess facial features and outline patches
    // in the flat print face so that the expression survives a one-color print.
    const strokes = inlays.map(({ area, color }) => color === 'detailColor'
      ? track(area.subtract(offset(area, -0.48))) : area);
    // Keep a solid border around recessed details. A groove ending exactly
    // on the outside wall could otherwise leave two shells touching at an edge.
    const inside = offset(face, -0.45);
    const engraving = close(track(union(...strokes).intersect(inside)), 0.16);
    const relief = track(cap.subtract(extrude(engraving, capTop - 0.4, capTop + 1)));

    const baseBottom = socket.boundingBox().min[2] - FLOOR;
    const rimTop = capTop - 2;
    const well = offset(face, WELL_CLEARANCE);
    const shell = offset(well, WALL);
    const textTop = face.bounds().min[1] - 2.35;
    let placed: CrossSection | undefined;
    let plate = shell;
    if (lettering.length) {
      const letters = track(new wasm.CrossSection(lettering, 'NonZero'));
      placed = track(track(offset(letters, 0.055).simplify(0.008)).translate([0, textTop]));
      const cushion = offset(placed, 2.1);
      const spine = track(track(wasm.CrossSection.square([4, labelHeight + 4], true))
        .translate([0, textTop - labelHeight / 2 + 2]));
      plate = fill(close(union(shell, cushion, spine), 3.65));
      // Widely spaced characters can leave detached islands. Join only those
      // cases, keeping the natural outline for normal names.
      if (plate.numContour() > 1) {
        plate = fill(close(union(shell, track(cushion.hull()), spine), 3.1));
      }
    }

    const band = track(wasm.CrossSection.square([RING_BORE + 2 * WALL, 120], true));
    const loopY = track(well.intersect(band)).bounds().max[1] + RING_BORE / 2 + WALL;
    const diskAtLoop = (radius: number) => track(track(wasm.CrossSection.circle(radius, 64)).translate([0, loopY]));
    const bore = diskAtLoop(RING_BORE / 2);
    const neck = track(track(wasm.CrossSection.square([RING_BORE + 2 * WALL, loopY], true))
      .translate([0, loopY / 2]));
    // Extrude only the tab. Duplicating the full plate here would introduce
    // nearly coincident triangles after rounding the STL vertices to float32.
    const perimeter = union(diskAtLoop(RING_BORE / 2 + WALL), neck);
    // The eyelet sits flush with the rim. Its 45° underside leaves room
    // behind the hole to thread a ring and grows out from the printed wall.
    const tab = track(extrude(perimeter, baseBottom, rimTop)
      .trimByPlane([0, -1, 1], (rimTop - loopY - 6) / Math.SQRT2));
    const outer = track(tab.add(extrude(plate, baseBottom, rimTop)));
    const withLoop = track(outer.subtract(extrude(bore, baseBottom - 1, rimTop + 1)));
    const hollow = track(withLoop.subtract(extrude(well, 0, rimTop + 1)));
    const fit = 1 + design.socketFit / 100;
    const pocket = track(socket.scale([fit, fit, 1]));
    const body = track(hollow.subtract(pocket));
    const parts = [toPart(body, 'base', 'mx-body', design.bodyColor)];
    let bodyStl = body;
    if (placed) {
      const raised = extrude(placed, rimTop, rimTop + 1);
      parts.push(toPart(raised, 'base', 'raised-name', design.textColor));
      bodyStl = track(body.add(raised));
    }
    parts.push(toPart(track(carrier.add(extrude(coat, inlayBottom, capTop))), 'top', 'mx-cap', design.faceColor));
    for (const { color, area } of inlays) {
      parts.push(toPart(extrude(area, inlayBottom, capTop), 'top', design.pet + '-' + color, palette[color]));
    }
    const bounds = body.boundingBox();
    return {
      parts,
      monochrome: [
        toPart(bodyStl, 'base', 'mx-body', design.bodyColor),
        toPart(relief, 'top', 'mx-cap', design.faceColor),
      ],
      dimensions: [bounds.max[0] - bounds.min[0], bounds.max[1] - bounds.min[1], capTop - baseBottom],
    };
  } finally {
    context.cleanup();
  }
}
