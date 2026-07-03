"use client";

import { useEffect, useState } from "react";
import type { NormalizedCostsResponse } from "../types";

export type CostsDataState =
  | { status: "loading" }
  | { status: "error"; error: string }
  | { status: "success"; data: NormalizedCostsResponse };

export function useCostsData(): CostsDataState {
  const [state, setState] = useState<CostsDataState>({ status: "loading" });

  useEffect(() => {
    const controller = new AbortController();

    fetch("/api/costs", { signal: controller.signal })
      .then(async (response) => {
        if (!response.ok) {
          const body = await response.json().catch(() => null);
          throw new Error(body?.error ?? `Request failed with status ${response.status}`);
        }
        return response.json() as Promise<NormalizedCostsResponse>;
      })
      .then((data) => setState({ status: "success", data }))
      .catch((error: unknown) => {
        if (error instanceof DOMException && error.name === "AbortError") return;
        setState({
          status: "error",
          error: error instanceof Error ? error.message : "Failed to load cost data",
        });
      });

    return () => controller.abort();
  }, []);

  return state;
}
