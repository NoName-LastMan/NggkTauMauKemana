import type { UserRole } from "./token";

export interface RoleWorkspaceMeta {
  href: string;
  label: string;
}

const ROLE_WORKSPACES: Record<UserRole, RoleWorkspaceMeta> = {
  UMKM: { href: "/umkm", label: "Kokpit UMKM" },
  KREATOR: { href: "/kreator", label: "Studio Kreator" },
  ADMIN: { href: "/admin", label: "Panel Kurasi" },
};

export function getRoleWorkspaceMeta(
  role: UserRole | null | undefined
): RoleWorkspaceMeta | null {
  if (!role) return null;
  return ROLE_WORKSPACES[role] ?? null;
}
