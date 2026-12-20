import { describe, expect, it, vi } from "vitest";
import { createCatalogSource } from "@/services/catalog-source";
import type { Product } from "@/services/catalog";

const product = (name: string) => ({ repo: name, name }) as Product;
const HOUR = 3_600_000;

describe("createCatalogSource (criterion 4)", () => {
  it("serves the cached catalog for an hour without reloading", async () => {
    let t = 0;
    const load = vi.fn().mockResolvedValue([product("a")]);
    const get = createCatalogSource({ load, now: () => t, log: { warn: vi.fn() } });
    await get();
    t = HOUR - 1;
    await get();
    expect(load).toHaveBeenCalledTimes(1);
    t = HOUR;
    await get();
    expect(load).toHaveBeenCalledTimes(2);
  });

  it("serves the last good catalog when a refresh fails, and says so in the log", async () => {
    let t = 0;
    const warn = vi.fn();
    const load = vi
      .fn()
      .mockResolvedValueOnce([product("a")])
      .mockRejectedValueOnce(new Error("GitHub 403"));
    const get = createCatalogSource({ load, now: () => t, log: { warn } });
    await get();
    t = 2 * HOUR;
    expect((await get()).map((p) => p.repo)).toEqual(["a"]);
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("last good copy"));
  });

  it("throws only when there has never been a good copy", async () => {
    const get = createCatalogSource({
      load: vi.fn().mockRejectedValue(new Error("down")),
      log: { warn: vi.fn() },
    });
    await expect(get()).rejects.toThrow("down");
  });

  it("shares one in-flight refresh between simultaneous requests", async () => {
    const load = vi.fn().mockResolvedValue([product("a")]);
    const get = createCatalogSource({ load, log: { warn: vi.fn() } });
    await Promise.all([get(), get(), get()]);
    expect(load).toHaveBeenCalledTimes(1);
  });
});
