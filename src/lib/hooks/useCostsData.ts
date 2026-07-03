"use client";

import { useEffect, useState } from "react";
import type { NormalizedCostsResponse } from "../types";

export type CostsDataState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: NormalizedCostsResponse };

// Re-fetch periodically so the dashboard picks up changes to the underlying
// data file without requiring a manual page refresh.
const POLL_INTERVAL_MS = 7_500;

export function useCostsData(): CostsDataState {
  const [state, setState] = useState<CostsDataState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    async function load() {
      try {
        const response = await fetch("/api/costs", { signal: controller.signal });
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.error ?? `Request failed with status ${response.status}`);
        }
        const data = (await response.json()) as NormalizedCostsResponse;
        setState({ status: "success", data });
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") return;
        // Keep showing existing data through a transient poll failure;
        // only surface an error screen if we never loaded successfully.
        setState((prev) =>
          prev.status === "success"
            ? prev
            : {
                status: "error",
                error: error instanceof Error ? error.message : "Failed to load cost data",
              }
        );
      }
    }

    load();
    const intervalId = setInterval(load, POLL_INTERVAL_MS);

    return () => {
      controller.abort();
      clearInterval(intervalId);
    };
  }, []);

  return state;
}
