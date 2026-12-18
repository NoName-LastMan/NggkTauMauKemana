import { describe, expect, it } from "vitest";
import { getRoleWorkspaceMeta } from "./workspace";

describe("getRoleWorkspaceMeta", () => {
  it("returns matching workspace href and label for every known role", () => {
    expect(getRoleWorkspaceMeta("UMKM")).toEqual({ href: "/umkm", label: "Kokpit UMKM" });
    expect(getRoleWorkspaceMeta("KREATOR")).toEqual({ href: "/kreator", label: "Studio Kreator" });
    expect(getRoleWorkspaceMeta("ADMIN")).toEqual({ href: "/admin", label: "Panel Kurasi" });
  });

  it("returns null when user is signed out", () => {
    expect(getRoleWorkspaceMeta(null)).toBeNull();
    expect(getRoleWorkspaceMeta(undefined)).toBeNull();
  });
});
