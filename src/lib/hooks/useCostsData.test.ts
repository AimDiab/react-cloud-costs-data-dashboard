import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { useCostsData } from "./useCostsData";
import type { NormalizedCostsResponse } from "../types";

function response(overrides: Partial<NormalizedCostsResponse> = {}): NormalizedCostsResponse {
  return {
    records: [],
    accounts: [],
    totals: { totalCost: 0, totalBudget: 0, totalVariance: 0, accountCount: 0 },
    meta: { generatedAt: "2024-01-01T00:00:00.000Z", recordCount: 0, excludedRecordCount: 0 },
    ...overrides,
  };
}

function jsonResponse(body: unknown, ok = true, status = 200) {
  return {
    ok,
    status,
    json: () => Promise.resolve(body),
  } as Response;
}

describe("useCostsData", () => {
  beforeEach(() => {
    jest.useFakeTimers();
    // Always a fresh mock: spying on an already-mocked global.fetch reuses
    // the same instance and its call history, so a stale mock leaks call
    // counts (and queued mockResolvedValueOnce values) across tests.
    global.fetch = jest.fn();
  });

  afterEach(() => {
    // Unmount (which clears the poll interval) while fake timers are still
    // active, before switching back to real timers.
    cleanup();
    jest.clearAllTimers();
    jest.useRealTimers();
    jest.restoreAllMocks();
  });

  it("loads data on mount", async () => {
    const data = response({ meta: { generatedAt: "x", recordCount: 1, excludedRecordCount: 0 } });
    jest.spyOn(global, "fetch").mockResolvedValue(jsonResponse(data));

    const { result } = renderHook(() => useCostsData());

    expect(result.current.status).toBe("loading");
    await waitFor(() => expect(result.current.status).toBe("success"));
    expect(result.current).toEqual({ status: "success", data });
  });

  it("surfaces an error when the initial load fails", async () => {
    jest.spyOn(global, "fetch").mockResolvedValue(
      jsonResponse({ error: "boom" }, false, 500)
    );

    const { result } = renderHook(() => useCostsData());

    await waitFor(() => expect(result.current.status).toBe("error"));
    expect(result.current).toEqual({ status: "error", error: "boom" });
  });

  it("re-fetches on an interval and updates on success", async () => {
    const first = response({ meta: { generatedAt: "first", recordCount: 1, excludedRecordCount: 0 } });
    const second = response({ meta: { generatedAt: "second", recordCount: 2, excludedRecordCount: 0 } });
    const fetchSpy = jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(jsonResponse(first))
      .mockResolvedValueOnce(jsonResponse(second));

    const { result } = renderHook(() => useCostsData());

    await waitFor(() => expect(result.current).toEqual({ status: "success", data: first }));

    await act(async () => {
      jest.advanceTimersByTime(7_500);
    });

    await waitFor(() => expect(result.current).toEqual({ status: "success", data: second }));
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });

  it("keeps showing stale data when a background poll fails", async () => {
    const first = response({ meta: { generatedAt: "first", recordCount: 1, excludedRecordCount: 0 } });
    jest
      .spyOn(global, "fetch")
      .mockResolvedValueOnce(jsonResponse(first))
      .mockResolvedValueOnce(jsonResponse({ error: "transient" }, false, 500));

    const { result } = renderHook(() => useCostsData());

    await waitFor(() => expect(result.current).toEqual({ status: "success", data: first }));

    await act(async () => {
      jest.advanceTimersByTime(7_500);
    });

    // Give the failed poll's promise chain a chance to settle.
    await act(async () => {
      await Promise.resolve();
    });

    expect(result.current).toEqual({ status: "success", data: first });
  });

  it("stops polling after unmount", async () => {
    const data = response();
    const fetchSpy = jest.spyOn(global, "fetch").mockResolvedValue(jsonResponse(data));

    const { result, unmount } = renderHook(() => useCostsData());
    await waitFor(() => expect(result.current.status).toBe("success"));

    unmount();
    fetchSpy.mockClear();

    await act(async () => {
      jest.advanceTimersByTime(30_000);
    });

    expect(fetchSpy).not.toHaveBeenCalled();
  });
});
