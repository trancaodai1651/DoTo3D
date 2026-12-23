import type { CrossSection, ManifoldToplevel } from 'manifold-3d';
import type { BuildContext } from '../../clicker/geometry/buildContext';
import type { Ring } from '../../clicker/types';

// Triangulate annuli between successive inward offsets. This lets a contour
// split, or a hole meet the outside, without connecting unrelated vertices.
// All rings share indices with the next strip, including the vertical wall.
export function roundedTop(api: ManifoldToplevel, ctx: BuildContext, section: CrossSection,
  bottom: number, top: number, radius: number, tapered = false) {
  const { track } = ctx;
  const r = Math.min(radius, (top - bottom) * 0.94);
  const plain = () => track(track(section.extrude(top - bottom)).translate([0, 0, bottom]));
  if (r < 0.012) return plain();
  const coordinates: number[] = [];
  const triangles: number[] = [];
  const add = (rings: Ring[], z: number) => rings.map((ring) => ring.map(([x, y]) => {
    const index = coordinates.length / 3;
    coordinates.push(x, y, z);
    return index;
  }));
  const cap = (paths: Ring[], indices: number[][], reverse = false) => {
    const flat = indices.flat();
    for (const [a, b, c] of api.triangulate(paths, 1e-7)) {
      triangles.push(flat[a], flat[reverse ? c : b], flat[reverse ? b : c]);
    }
  };
  let paths = section.toPolygons();
  const floor = add(paths, bottom);
  cap(paths, floor, true);
  let upper = tapered ? floor : add(paths, top - r);
  if (!tapered) floor.forEach((loop, i) => loop.forEach((a, j) => {
    const k = (j + 1) % loop.length;
    triangles.push(a, loop[k], upper[i][k], a, upper[i][k], upper[i][j]);
  }));
  const segments = tapered ? 8 : r > 0.36 ? 6 : 4;
  for (let step = 1; step <= segments; step++) {
    const angle = Math.PI * step / (2 * segments);
    // A constant draft component starts the slope at the footprint, then
    // the quarter ellipse rounds over to a horizontal top.
    const arc = 1 - Math.cos(angle);
    const shrink = r * (tapered ? 0.42 * Math.sin(angle) + 0.58 * arc : arc);
    const next = track(section.offset(-shrink, 'Round', 2, 28)).toPolygons();
    if (!next.length) {
      // A fine feature can disappear before the full radius is reached.
      if (upper === floor) return plain();
      for (const i of upper.flat()) coordinates[i * 3 + 2] = top;
      break;
    }
    const ids = add(next, top - (tapered ? top - bottom : r) * (1 - Math.sin(angle)));
    const opposite = <T,>(rows: T[][]) => rows.map((row) => [...row].reverse());
    cap([...paths, ...opposite(next)], [...upper, ...opposite(ids)]);
    paths = next;
    upper = ids;
  }
  cap(paths, upper);
  const mesh = new api.Mesh({
    numProp: 3, vertProperties: new Float32Array(coordinates), triVerts: new Uint32Array(triangles),
  });
  mesh.merge();
  return track(api.Manifold.ofMesh(mesh));
}
