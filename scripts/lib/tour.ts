/**
 * William Beverley's knight's tour, published in 1848. The knight visits every
 * square once, and every row and column of move numbers adds up to 260.
 */
export const TOUR = [
  [1, 48, 31, 50, 33, 16, 63, 18],
  [30, 51, 46, 3, 62, 19, 14, 35],
  [47, 2, 49, 32, 15, 34, 17, 64],
  [52, 29, 4, 45, 20, 61, 36, 13],
  [5, 44, 25, 56, 9, 40, 21, 60],
  [28, 53, 8, 41, 24, 57, 12, 37],
  [43, 6, 55, 26, 39, 10, 59, 22],
  [54, 27, 42, 7, 58, 23, 38, 11],
];

export type Stop = { row: number; col: number };

/** The squares in the order the knight visits them. */
export const STOPS: Stop[] = TOUR
  .flatMap((cells, row) => cells.map((move, col) => ({ move, row, col })))
  .sort((a, b) => a.move - b.move)
  .map(({ row, col }) => ({ row, col }));

const sum = (cells: number[]) => cells.reduce((a, b) => a + b, 0);

/** Fails the build if a typo ever breaks the tour. */
export function checkTour() {
  STOPS.slice(1).forEach((stop, i) => {
    const jump = [Math.abs(stop.row - STOPS[i].row), Math.abs(stop.col - STOPS[i].col)].sort();
    if (jump.join() !== "1,2") throw new Error(`Move ${i + 2} is not a knight's move`);
  });
  for (let i = 0; i < 8; i++) {
    if (sum(TOUR[i]) !== 260) throw new Error(`Row ${i + 1} does not add up to 260`);
    if (sum(TOUR.map((row) => row[i])) !== 260) throw new Error(`Column ${i + 1} does not add up to 260`);
  }
}
