"use client";

import { useCapacitorLocalNotifications } from "./useCapacitorLocalNotifications";

/** Mount inside authenticated dashboard; no-ops in browser. */
export default function CapacitorLocalNotificationBridge() {
  useCapacitorLocalNotifications(true);
  return null;
}
