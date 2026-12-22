import type { CrossSection, Manifold, ManifoldToplevel } from 'manifold-3d';
import { BuildContext } from '../../clicker/geometry/buildContext';
import { roundedRect } from '../../clicker/geometry/geometry/shapeFactory';
import { parse3MF } from '../../clicker/geometry/threemfImport';
import type { ClickerPart, Ring } from '../../clicker/types';
import { hexToRgb } from '../../pages/mekey-studio/model';
import type { BuildRequest, PetModel } from './model';

export const CAP_TRAVEL_MM = 4;
const CAP_HEIGHT = 2.8;
const INLAY_DEPTH = 0.8;
const WELL_CLEARANCE = 0.35;
const WALL = 1.9;
const FLOOR = 1.8;
const RING_BORE = 4.2;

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
  const scale = design.faceWidth / 36;
  const ellipse = (x: number, y: number, rx: number, ry: number, angle = 0) => {
    const disk = track(wasm.CrossSection.circle(1, 48));
    const scaled = track(disk.scale([rx * scale, ry * scale]));
    const rotated = angle ? track(scaled.rotate(angle)) : scaled;
    return track(rotated.translate([x * scale, y * scale]));
  };
  const polygon = (ring: Ring) => track(new wasm.CrossSection(
    [ring.map(([x, y]): [number, number] => [x * scale, y * scale])], 'EvenOdd',
  ));
  const union = (...sections: CrossSection[]) => track(wasm.CrossSection.union(sections));
  const extrude = (section: CrossSection, bottom: number, top: number) => {
    const solid = track(section.extrude(top - bottom));
    return track(solid.translate([0, 0, bottom]));
  };

  try {
    const cheeks = ellipse(0, 0, 18, 13.3);
    const ears: CrossSection[] = [];
    const innerEars: CrossSection[] = [];
    for (const side of [-1, 1]) {
      if (design.pet === 'cat') {
        const ear = polygon([[side * 5, 7], [side * 16, 8], [side * 14, 18]]);
        ears.push(track(ear.offset(1.5 * scale, 'Round', 2, 32)));
        innerEars.push(polygon([[side * 8, 10], [side * 14, 10], [side * 13.1, 15.7]]));
      } else if (design.pet === 'rabbit') {
        ears.push(ellipse(side * 7, 13.7, 4.2, 10.3, -side * 17));
        innerEars.push(ellipse(side * 8, 16.3, 2, 5.9, -side * 17));
      } else {
        ears.push(ellipse(side * 12, 10, 5.8, 5.8));
        innerEars.push(ellipse(side * 12.5, 11, 2.75, 2.75));
      }
    }
    const face = union(cheeks, ...ears);
    const mask = union(...innerEars, ellipse(0, -5, 8, 5.1));
    const eyes = union(ellipse(-6.6, 0.6, 1.2, 1.56), ellipse(6.6, 0.6, 1.2, 1.56));
    const nose = ellipse(0, -3.45, 2.05, 1.3);
    const smile = track(ellipse(0, -6, 2.8, 1.85).subtract(ellipse(0, -5.45, 2.85, 1.58)));
    const ink = union(eyes, nose, smile);
    const light = track(track(mask.intersect(face)).subtract(ink));
    const pelt = track(face.subtract(union(mask, ink)));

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

    const baseBottom = socket.boundingBox().min[2] - FLOOR;
    const rimTop = capBottom - CAP_TRAVEL_MM - 0.35;
    const well = track(face.offset(WELL_CLEARANCE, 'Round', 2, 40));
    const shell = track(well.offset(WALL, 'Round', 2, 40));
    const { min, max } = face.bounds();
    const textY = min[1] - labelHeight / 2 + 0.9;
    const namePad = track(roundedRect(context, design.faceWidth, labelHeight, 3).translate([0, textY])) as CrossSection;
    const loopX = max[0] + 4.1;
    const band = track(roundedRect(context, 16, 7, 3).translate([loopX - 6.5, -0.4])) as CrossSection;
    const ringOuter = track(wasm.CrossSection.circle(4.3, 48));
    const ring = track(ringOuter.translate([loopX, -0.4]));
    const ringHole = track(wasm.CrossSection.circle(RING_BORE / 2, 48));
    const bore = track(ringHole.translate([loopX, -0.4]));
    const rim = extrude(union(shell, namePad), baseBottom, rimTop);
    const outer = track(rim.add(extrude(union(band, ring), baseBottom, baseBottom + 4)));
    const withLoop = track(outer.subtract(extrude(bore, baseBottom - 1, rimTop + 1)));
    const hollow = track(withLoop.subtract(extrude(well, 0, rimTop + 1)));
    const fit = 1 + design.socketFit / 100;
    const pocket = track(socket.scale([fit, fit, 1]));
    const body = track(hollow.subtract(pocket));
    const colors = design;
    const parts = [toPart(body, 'base', 'mx-body', colors.bodyColor)];
    let bodyStl = body;
    if (lettering.length) {
      const letters = track(new wasm.CrossSection(lettering, 'NonZero'));
      const placed = track(letters.translate([0, textY]));
      const raised = extrude(placed, rimTop, rimTop + 0.9);
      parts.push(toPart(raised, 'base', 'raised-name', colors.textColor));
      bodyStl = track(body.add(raised));
    }
    parts.push(
      toPart(track(carrier.add(extrude(pelt, inlayBottom, capTop))), 'top', 'mx-cap-color', colors.faceColor),
      toPart(extrude(light, inlayBottom, capTop), 'top', 'inner-ears-and-muzzle', colors.detailColor),
      toPart(extrude(ink, inlayBottom, capTop), 'top', 'eyes-and-nose', '#35262d'),
    );
    const bounds = body.boundingBox();
    return {
      parts,
      monochrome: [
        toPart(bodyStl, 'base', 'mx-body', colors.bodyColor),
        toPart(cap, 'top', 'mx-cap', colors.faceColor),
      ],
      dimensions: [bounds.max[0] - bounds.min[0], bounds.max[1] - bounds.min[1], capTop - baseBottom],
    };
  } finally {
    context.cleanup();
  }
}
