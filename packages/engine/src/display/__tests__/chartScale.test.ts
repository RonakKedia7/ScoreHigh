import { overTicks, runTicks, together } from "../chartScale";

test("run lines are round, few, and reach the highest value", () => {
  for (let max = 0; max <= 1500; max += 1) {
    const ticks = runTicks(max);
    expect(ticks[0]).toBe(0);
    expect(ticks.at(-1)).toBeGreaterThanOrEqual(max);
    expect(ticks.length).toBeLessThanOrEqual(5);
    expect(ticks.length).toBeGreaterThanOrEqual(3);
  }
  expect(runTicks(17)).toEqual([0, 5, 10, 15, 20]);
});

test("over numbers never crowd", () => {
  expect(overTicks(1)).toEqual([1]);
  expect(overTicks(20)).toEqual([5, 10, 15, 20]);
  expect(overTicks(50)).toEqual([10, 20, 30, 40, 50]);
});

test("names in a partnership read like a sentence", () => {
  expect(together(["Sam"])).toBe("Sam");
  expect(together(["Sam", "Noor"])).toBe("Sam & Noor");
  expect(together(["Sam", "Noor", "Ali"])).toBe("Sam, Noor & Ali");
});
