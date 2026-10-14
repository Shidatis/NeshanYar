"use client";

import { RouteErrorView } from "@/components/RouteStates";

export default function DashboardError(props: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return <RouteErrorView {...props} />;
}