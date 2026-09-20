import type { AccessSubject } from "st/access";
import type { User } from "st/store/user";

function toRoleList(role: unknown): string[] {
  if (role == null || role === "") return [];
  if (Array.isArray(role)) return role.filter(Boolean).map(String);
  return [String(role)];
}

/**
 * Project-specific mapping from the app user to a generic AccessSubject.
 *
 * Default (this scaffold): `user.role` → `roles`.
 *
 * Wang (dynamic claims):
 * ```
 * resolveSubject(user) {
 *   if (!user) return null;
 *   return {
 *     permissions: (user.claims ?? [])
 *       .filter((claim) => claim.value === "1")
 *       .map((claim) => claim.type),
 *     roles: toRoleList(user.role),
 *     attributes: {},
 *   };
 * }
 * ```
 *
 * Fooladbam (accountType + systemRoles):
 * ```
 * resolveSubject(user) {
 *   if (!user) return null;
 *   return {
 *     permissions: [],
 *     roles: user.systemRoles ?? [],
 *     attributes: { accountType: user.accountType },
 *   };
 * }
 * ```
 */
export const ACCESS_CONFIG = {
  resolveSubject(user: User | null | undefined): AccessSubject | null {
    if (!user) return null;

    return {
      permissions: [],
      roles: toRoleList(user.role),
      attributes: {},
    };
  },
};
