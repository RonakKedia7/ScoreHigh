/** Round values from 0 up to at least `max`, for the lines across a chart. */
export const runTicks = (max: number): number[] => {
  const top = Math.max(max, 4);
  const step = [1, 2, 5, 10, 20, 25, 50, 100, 200].find(
    (size) => top / size <= 4,
  );
  const size = step ?? Math.ceil(top / 400) * 100;
  const count = Math.ceil(top / size);
  return Array.from({ length: count + 1 }, (_, index) => index * size);
};

/** The overs worth writing below a chart, so they never touch. */
export const overTicks = (overs: number): number[] => {
  const step = overs <= 12 ? 1 : overs <= 25 ? 5 : 10;
  return Array.from(
    { length: Math.floor(overs / step) },
    (_, index) => (index + 1) * step,
  );
};
