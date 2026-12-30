// Folds one flat sheet into a paper dart, crease by crease. No React or three.js here.
type Point = [number, number];
type Point3 = [number, number, number];

export const SHEET = { width: 2, height: 2.8 };

interface Piece {
  flat: Point[]; // where the corner sits on the open letter
  folded: Point[]; // where it sits once the nose folds are pressed flat
  corner: boolean;
  side: boolean;
  wing: boolean;
}

const rad = (degrees: number) => (degrees * Math.PI) / 180;
const NOSE = SHEET.height / 2;
// Every crease runs from the nose; the angle is measured from the centre line.
const CREASE = { corner: rad(45), side: rad(22.5), wing: rad(6.5) };
// Slightly under 180 degrees keeps the paper layers apart, as real paper does.
const PRESSED = { corner: rad(177), side: rad(174), wing: rad(-77), centre: rad(83) };

const distance = ([x, y]: Point, angle: number) =>
  x * Math.cos(angle) + (y - NOSE) * Math.sin(angle);

function cut(piece: Piece, angle: number, fold: "corner" | "side" | "wing"): Piece[] {
  const inside: Piece = { ...piece, flat: [], folded: [] };
  const outside: Piece = { ...piece, flat: [], folded: [], [fold]: true };
  piece.folded.forEach((point, index) => {
    const next = (index + 1) % piece.folded.length;
    const nextPoint = piece.folded[next] ?? point;
    const flat = piece.flat[index] ?? point;
    const nextFlat = piece.flat[next] ?? flat;
    const from = distance(point, angle);
    const to = distance(nextPoint, angle);
    const add = (target: Piece, f: Point, p: Point) => {
      target.flat.push(f);
      target.folded.push(p);
    };
    if (from <= 1e-6) add(inside, flat, point);
    if (from >= -1e-6) add(outside, flat, point);
    if ((from < -1e-6 && to > 1e-6) || (from > 1e-6 && to < -1e-6)) {
      const t = from / (from - to);
      const mix = (a: Point, b: Point): Point => [
        a[0] + (b[0] - a[0]) * t,
        a[1] + (b[1] - a[1]) * t,
      ];
      add(inside, mix(flat, nextFlat), mix(point, nextPoint));
      add(outside, mix(flat, nextFlat), mix(point, nextPoint));
    }
  });
  if (fold !== "wing")
    outside.folded = outside.folded.map((point) => {
      const s = 2 * distance(point, angle);
      return [point[0] - s * Math.cos(angle), point[1] - s * Math.sin(angle)];
    });
  return [inside, outside].filter((part) => part.flat.length > 2);
}

function buildPieces() {
  const outline: Point[] = [
    [0, NOSE],
    [0, -NOSE],
    [SHEET.width / 2, -NOSE],
    [SHEET.width / 2, NOSE],
  ];
  let pieces: Piece[] = [
    { flat: outline, folded: outline, corner: false, side: false, wing: false },
  ];
  pieces = pieces.flatMap((piece) => cut(piece, CREASE.corner, "corner"));
  pieces = pieces.flatMap((piece) => cut(piece, CREASE.side, "side"));
  return pieces.flatMap((piece) => cut(piece, CREASE.wing, "wing"));
}

function turn([x, y, z]: Point3, crease: number, angle: number): Point3 {
  const s = distance([x, y], crease);
  const shift = s * Math.cos(angle) - z * Math.sin(angle) - s;
  return [
    x + shift * Math.cos(crease),
    y + shift * Math.sin(crease),
    s * Math.sin(angle) + z * Math.cos(angle),
  ];
}

const stage = (open: number, from: number, to: number) => {
  const t = Math.min(1, Math.max(0, (open - from) / (to - from)));
  return 1 - t * t * (3 - 2 * t);
};

const pieces = buildPieces();
const corners = pieces.flatMap((piece) =>
  piece.flat.slice(2).flatMap((_, i) => [0, i + 1, i + 2].map((k) => ({ piece, k }))),
);
const edges = pieces.flatMap((piece) =>
  piece.flat.flatMap((_, k) => [
    { piece, k },
    { piece, k: (k + 1) % piece.flat.length },
  ]),
);

export const TRIANGLE_VERTICES = corners.length * 2;
export const EDGE_VERTICES = edges.length * 2;

export function sheetUvs() {
  const uvs = new Float32Array(TRIANGLE_VERTICES * 2);
  writeBoth(
    corners,
    (point, index) => {
      uvs[index * 2] = point[0] / SHEET.width + 0.5;
      uvs[index * 2 + 1] = point[1] / SHEET.height + 0.5;
    },
    ({ piece, k }) => [...(piece.flat[k] ?? [0, 0]), 0] as Point3,
  );
  return uvs;
}

function writeBoth(
  list: typeof corners,
  write: (point: Point3, index: number) => void,
  place: (item: (typeof corners)[number]) => Point3,
) {
  list.forEach((item, index) => {
    const [x, y, z] = place(item);
    write([x, y, z], index);
    // The left half mirrors the right; reversing the order keeps its printed side in front.
    write([-x, y, z], list.length * 2 - 1 - index);
  });
}

/** open 0 = paper plane, open 1 = flat letter. Writes xyz positions into both arrays. */
export function foldSheet(open: number, triangles: Float32Array, lines: Float32Array) {
  const angles = {
    centre: PRESSED.centre * stage(open, 0, 0.42),
    wing: PRESSED.wing * stage(open, 0, 0.42),
    side: PRESSED.side * stage(open, 0.3, 0.72),
    corner: PRESSED.corner * stage(open, 0.6, 1),
  };
  const place = ({ piece, k }: (typeof corners)[number]): Point3 => {
    const flat = piece.flat[k] ?? [0, 0];
    let point: Point3 = [flat[0], flat[1], 0];
    if (piece.corner) point = turn(point, CREASE.corner, angles.corner);
    if (piece.side) point = turn(point, CREASE.side, angles.side);
    if (piece.wing) point = turn(point, CREASE.wing, angles.wing);
    return turn(point, 0, angles.centre);
  };
  writeBoth(corners, (point, index) => triangles.set(point, index * 3), place);
  writeBoth(edges, (point, index) => lines.set(point, index * 3), place);
}
