import type { CrossSection, Manifold, ManifoldToplevel } from 'manifold-3d';
import { BuildContext } from '../../clicker/geometry/buildContext';
import { heightOf, type Zone } from './relief';
import { roundedTop } from './fillet';
import { petArtwork, pigments } from './artwork';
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
    const photo = design.photo;
    const palette = pigments(design);
    const baseColor = photo?.regions[0].color ?? palette.faceColor;
    const rescale = (paths: Ring[], size: number) => track(new wasm.CrossSection(
      paths.map((ring) => ring.map(([x, y]): [number, number] => [x * size, y * size])), 'EvenOdd',
    ));
    const layers = photo ? photo.regions.map(({ rings, color }, i) => ({
      color, zone: ('photo' + i) as Zone, region: rescale(rings, design.faceWidth), outline: false,
    })) : art.layers.map((layer) => ({ ...layer, region: polygon(layer.path), color: palette[layer.color] }));
    // An imported portrait always has a continuous carrier around the switch,
    // even for disconnected artwork or a very narrow photograph.
    const profile = photo ? union(rescale(photo.outline, design.faceWidth),
      track(wasm.CrossSection.square([19.6, 19.6], true)))
      : union(...layers.filter((layer) => layer.outline).map((layer) => layer.region));
    let face = fill(close(profile, photo ? 1.4 : 0.33));
    if (photo && face.numContour() > 1) face = track(face.hull());
    const masks = new Map<string, { zone: Zone; color: string; areas: CrossSection[] }>();
    let unpainted = face;
    for (const { region, color, zone, outline: edge } of layers.reverse()) {
      const mask = edge ? offset(region, 0.055) : region;
      const visible = track(unpainted.intersect(mask));
      unpainted = track(unpainted.subtract(mask));
      if (visible.isEmpty() || visible.area() < 0.02) continue;
      const key = zone + color;
      const group = masks.get(key) ?? { zone, color, areas: [] };
      group.areas.push(visible);
      masks.set(key, group);
    }
    const regions = [...masks.values()].map(({ zone, color, areas }) => ({
      zone, color, area: union(...areas), height: heightOf(design, zone),
    }));
    const inlays = regions.filter(({ color }) => color !== baseColor);
    const coat = inlays.length ? track(face.subtract(union(...inlays.map(({ area }) => area)))) : face;
    const rounded = (section: CrossSection, low: number, high: number, factor = 1) =>
      roundedTop(wasm, context, section, low, high, factor * design.rounding, design.tapered && factor < 1);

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
    const reliefParts: ClickerPart[] = [];
    const raisedAreas: Manifold[] = [];
    const carrierPart = toPart(track(carrier.add(extrude(coat, inlayBottom, capTop))), 'top', 'mx-cap', baseColor);
    carrierPart.extrudeRegions = regions.map(({ area, zone }) => ({ name: zone, rings: area.toPolygons(), topZ: capTop }));
    reliefParts.push(carrierPart);
    for (const { area, color, zone, height } of regions) {
      if (color !== baseColor) {
        reliefParts.push(toPart(extrude(area, inlayBottom, capTop), 'top', 'inlay-' + zone + '-' + color.slice(1), color));
      }
      if (height === 0) continue;
      // Small separation keeps adjacent raised walls from sharing just one
      // edge in STL. The continuous 0.8 mm color inlay remains underneath.
      // Open sub-nozzle cusps left by intersecting contours before filleting.
      // Otherwise a needle at a hoof joint can fold back onto the same edge
      // when the bottom of the raised region is converted to float32.
      const joint = zone === 'feet' || (zone === 'arms' && (design.pet === 'goat' || design.pet === 'pony'));
      const footprint = joint ? offset(offset(area, -0.095), 0.04) : offset(area, -0.055);
      const inset = track(footprint.simplify(0.009));
      if (inset.isEmpty()) continue;
      const fine = ['eyes', 'whiskers', 'mouth', 'tongue', 'nose', 'pads'].includes(zone);
      const solid = rounded(inset, capTop, capTop + height, fine ? 0.125 : zone === 'head' ? 0.83 : 0.52);
      raisedAreas.push(solid);
      reliefParts.push(toPart(solid, 'top', 'raised-' + zone + '-' + color.slice(1), color));
    }
    let relief = cap;
    if (raisedAreas.length) {
      relief = track(wasm.Manifold.union([cap, ...raisedAreas]));
    } else if (inlays.length) {
      const strokes = inlays.map(({ area, color }) => color === palette.detailColor
        ? track(area.subtract(offset(area, -0.48))) : area);
      const engraving = close(track(union(...strokes).intersect(offset(face, -0.45))), 0.16);
      if (!engraving.isEmpty()) relief = track(cap.subtract(extrude(engraving, capTop - 0.4, capTop + 1)));
    }

    const baseBottom = socket.boundingBox().min[2] - FLOOR;
    const rimTop = capTop - 2;
    const well = offset(face, WELL_CLEARANCE);
    const shell = offset(well, design.wall);
    const textTop = face.bounds().min[1] - 1.85 - design.labelGap;
    let placed: CrossSection | undefined;
    let logo: CrossSection | undefined;
    let plate = shell;
    let depth = labelHeight;
    const roundFont = design.fontId === 'DoTo-Round';
    if (lettering.length) {
      const letters = track(new wasm.CrossSection(lettering, 'NonZero'));
      // Give the rounded preset a fuller stroke while preserving small counters.
      const stroke = roundFont ? design.fontSize * 0.014
        : design.fontId === 'Nunito-1000' ? Math.min(0.31, design.fontSize * 0.031) : 0.085;
      placed = track(track(offset(letters, stroke).simplify(0.008)).translate([0, textTop]));
    }
    if (design.logo) {
      const stamp = rescale(design.logo.regions[design.logoRegion]?.rings ?? design.logo.outline, design.logoSize);
      const { min, max } = stamp.bounds();
      if (placed) depth += 2;
      logo = track(stamp.translate([-(min[0] + max[0]) / 2, textTop - depth - max[1]]));
      depth += max[1] - min[1];
    }
    if (placed || logo) {
      const blocks = [placed, logo].filter((section): section is CrossSection => !!section);
      let cushion = offset(union(...blocks), design.wall + (roundFont ? 0.95 : 0.55));
      if (!photo && (design.pet === 'pony' || design.pet === 'hedgehog')) {
        // The two straight-edged plaques follow the complete label envelope.
        const { min, max } = cushion.bounds();
        const width = max[0] - min[0];
        const height = max[1] - min[1];
        const radius = Math.min(4.2, width * 0.45, height * 0.45);
        const core = track(wasm.CrossSection.square([width - 2 * radius, height - 2 * radius], true));
        cushion = union(cushion, offset(track(core.translate([(min[0] + max[0]) / 2, (min[1] + max[1]) / 2])), radius));
      }
      // End the connector inside the last row, above any isolated descender.
      const reach = roundFont && !logo ? Math.max(0, depth - design.fontSize * 0.4) : depth;
      const spine = track(track(wasm.CrossSection.square([6 + 2 * design.wall, reach + 5 + design.labelGap], true))
        .translate([0, textTop - reach / 2 + 2 + design.labelGap / 2]));
      plate = fill(close(union(shell, cushion, spine), 4.2));
      if (plate.numContour() > 1) plate = fill(close(union(shell, track(cushion.hull()), spine), 3.1));
    }

    const band = track(wasm.CrossSection.square([RING_BORE + 2 * WALL, 160], true));
    const loopY = track(well.intersect(band)).bounds().max[1] + RING_BORE / 2 + Math.max(WALL, design.wall);
    const diskAtLoop = (radius: number) => track(track(wasm.CrossSection.circle(radius, 64)).translate([0, loopY]));
    const bore = diskAtLoop(RING_BORE / 2);
    const neck = track(track(wasm.CrossSection.square([RING_BORE + 2 * WALL, loopY], true))
      .translate([0, loopY / 2]));
    const perimeter = union(diskAtLoop(RING_BORE / 2 + WALL), neck);
    // Cut the 45° underside only outside the plate. Oversize the cutter
    // so its sides cannot split the fillet into coincident float32 edges.
    const outsidePlate = track(offset(perimeter, 1).subtract(plate));
    const underTab = track(extrude(outsidePlate, baseBottom - 1, rimTop + 1)
      .trimByPlane([0, 1, -1], (loopY + 6 - rimTop) / Math.SQRT2));
    const outer = track(rounded(union(plate, perimeter), baseBottom, rimTop).subtract(underTab));
    const withLoop = track(outer.subtract(extrude(bore, baseBottom - 1, rimTop + 1)));
    const fit = 1 + design.socketFit / 100;
    const pocket = track(socket.scale([fit, fit, 1]));
    // Clear the well down to the floor around a four-sided MX sleeve.
    // Preserve the actual socket cut (including latch recesses) at every fit.
    const { min, max } = pocket.boundingBox();
    const sleeve = track(wasm.CrossSection.square([
      max[0] - min[0] + 3.2, max[1] - min[1] + 3.2,
    ], true));
    const floorZ = baseBottom + FLOOR;
    const cavity = track(extrude(well, floorZ, rimTop + 1)
      .subtract(extrude(sleeve, floorZ - 1, 0)));
    const hollow = track(withLoop.subtract(cavity));
    const body = track(hollow.subtract(pocket));
    const parts = [toPart(body, 'base', 'mx-body', design.bodyColor)];
    let bodyStl = body;
    for (const [area, zone] of [[placed, 'raised-name'], [logo, 'logo']] as const) {
      if (!area) continue;
      const factor = zone === 'logo' ? 0.25 : roundFont ? 0.4 : 0.46;
      const raised = rounded(area, rimTop, rimTop + heightOf(design, zone), factor);
      parts.push(toPart(raised, 'base', zone, design.textColor));
      bodyStl = track(bodyStl.add(raised));
    }
    parts.push(...reliefParts);
    const highest = Math.max(bodyStl.boundingBox().max[2], relief.boundingBox().max[2]);
    const bounds = body.boundingBox();
    return {
      parts, faceUp: !!raisedAreas.length,
      monochrome: [
        toPart(bodyStl, 'base', 'mx-body', design.bodyColor),
        toPart(relief, 'top', 'mx-cap', design.faceColor),
      ],
      dimensions: [bounds.max[0] - bounds.min[0], bounds.max[1] - bounds.min[1], highest - baseBottom],
    };
  } finally {
    context.cleanup();
  }
}
