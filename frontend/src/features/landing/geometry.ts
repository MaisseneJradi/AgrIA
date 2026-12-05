/** Where a point of a photo (fractions of its width and height) lands in a box it covers (object-fit: cover), in px
 * from the box's top left corner. `position` is the CSS object-position, as fractions (centred by default). */
export function coverPoint(
  boxW: number,
  boxH: number,
  ratio: number,
  [fx, fy]: [number, number],
  [px, py]: [number, number] = [0.5, 0.5],
): [number, number] {
  const w = Math.max(boxW, boxH * ratio); // rendered size of the photograph
  const h = w / ratio;
  return [(boxW - w) * px + fx * w, (boxH - h) * py + fy * h];
}
