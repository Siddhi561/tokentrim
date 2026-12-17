import { describe, it, expect } from "vitest";
import { STORAGE_KEY, defaultLine, loadWorkload, saveWorkload } from "./storage";

function fakeStorage(initial: Record<string, string> = {}) {
  const data = { ...initial };
  return {
    getItem: (k: string) => (k in data ? data[k] : null),
    setItem: (k: string, v: string) => {
      data[k] = v;
    },
  };
}

describe("workload storage", () => {
  it("saves lines and loads the same lines back", () => {
    const storage = fakeStorage();
    const lines = [defaultLine()];
    expect(saveWorkload(storage, lines)).toBe(true);
    expect(loadWorkload(storage)).toEqual(lines);
  });

  it("returns null when the saved text is not valid JSON", () => {
    expect(loadWorkload(fakeStorage({ [STORAGE_KEY]: "{oops" }))).toBeNull();
  });

  it("returns null when a saved line uses a model that no longer exists", () => {
    const bad = [{ ...defaultLine(), modelId: "retired-model" }];
    expect(loadWorkload(fakeStorage({ [STORAGE_KEY]: JSON.stringify(bad) }))).toBeNull();
  });
});