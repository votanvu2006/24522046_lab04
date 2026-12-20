import { act, cleanup, renderHook } from "@testing-library/react";
import {
  afterEach,
  beforeEach,
  describe,
  expect,
  it,
  vi,
} from "vitest";
import { useAppealSlaTimer } from "./useAppealSlaTimer";

const fetchMock = vi.fn<typeof fetch>();

const START = Date.parse("2026-12-20T15:00:00.000Z");

function mockClock(
  deadlineMs: number,
  serverOffsetMs = 0,
): void {
  fetchMock.mockImplementation(async () =>
    Response.json({
      playerId: "himass",
      deadlineAt: new Date(deadlineMs).toISOString(),
      serverNow: new Date(Date.now() + serverOffsetMs).toISOString(),
      canAppeal: deadlineMs > Date.now() + serverOffsetMs,
    }),
  );
}

async function flushAsync(): Promise<void> {
  await act(async () => {
    await vi.advanceTimersByTimeAsync(0);
  });
}

beforeEach(() => {
  vi.useFakeTimers();
  vi.setSystemTime(START);

  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);

  mockClock(START + 10_000);
});

afterEach(() => {
  cleanup();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

describe("useAppealSlaTimer", () => {
  it("lấy thời hạn và tính số giây còn lại từ server", async () => {
    const { result } = renderHook(() =>
      useAppealSlaTimer("himass"),
    );

    await flushAsync();

    expect(result.current.state).toMatchObject({
      status: "ready",
      remainingSeconds: 10,
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("tính lại từ mốc thời gian khi đồng hồ nhảy tới trước", async () => {
    const { result } = renderHook(() =>
      useAppealSlaTimer("himass"),
    );

    await flushAsync();

    // Mô phỏng thời gian trôi qua mà không chạy từng tick.
    vi.setSystemTime(START + 5_000);

    await act(async () => {
      await vi.advanceTimersByTimeAsync(250);
    });

    expect(result.current.state).toMatchObject({
      status: "ready",
      remainingSeconds: 5,
    });
  });

  it("bù chênh lệch khi đồng hồ server nhanh hơn client", async () => {
    const serverOffsetMs = 90_000;

    mockClock(
      START + serverOffsetMs + 10_000,
      serverOffsetMs,
    );

    const { result } = renderHook(() =>
      useAppealSlaTimer("himass"),
    );

    await flushAsync();

    expect(result.current.state).toMatchObject({
      status: "ready",
      offsetMs: serverOffsetMs,
      remainingSeconds: 10,
    });
  });

  it("dừng tại 0 thay vì hiển thị thời gian âm", async () => {
    const { result } = renderHook(() =>
      useAppealSlaTimer("himass"),
    );

    await flushAsync();

    await act(async () => {
      await vi.advanceTimersByTimeAsync(15_000);
    });

    expect(result.current.state).toMatchObject({
      status: "ready",
      remainingSeconds: 0,
    });
  });

  it("đồng bộ lại khi quay lại tab và dọn listener khi unmount", async () => {
    const visibility = vi
      .spyOn(document, "visibilityState", "get")
      .mockReturnValue("hidden");

    const { unmount } = renderHook(() =>
      useAppealSlaTimer("himass"),
    );

    await flushAsync();

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    await flushAsync();

    expect(fetchMock).toHaveBeenCalledTimes(1);

    visibility.mockReturnValue("visible");

    act(() => {
      document.dispatchEvent(new Event("visibilitychange"));
    });

    await flushAsync();

    expect(fetchMock).toHaveBeenCalledTimes(2);

    unmount();

    expect(vi.getTimerCount()).toBe(0);

    document.dispatchEvent(new Event("visibilitychange"));

    expect(fetchMock).toHaveBeenCalledTimes(2);
  });

  it("báo lỗi khi API không tải được thời hạn", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({ error: "Unavailable" }, { status: 503 }),
    );

    const { result } = renderHook(() =>
      useAppealSlaTimer("himass"),
    );

    await flushAsync();

    expect(result.current.state).toEqual({
      status: "error",
      message: "Không thể tải thời hạn (503).",
    });
  });
});