import type { ActiveWorkspace } from "st/store/user";

/** Wallet UI is limited to workspace owner and manager. */
export function canAccessWallet(
  workspace: Pick<ActiveWorkspace, "role" | "isOwner"> | null | undefined,
): boolean {
  if (!workspace) return false;
  return workspace.isOwner || workspace.role === "manager";
}
