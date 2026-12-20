import { act, cleanup, renderHook, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { useSwipeDeck } from "./useSwipeDeck";
import type { Profile } from "./useSwipeDeck";

const profiles: Profile[] = [
  { _id: "profile-1", name: "Minh Anh", bio: "Hồ sơ 1" },
  { _id: "profile-2", name: "Gia Hân", bio: "Hồ sơ 2" },
  { _id: "profile-3", name: "Hoàng Nam", bio: "Hồ sơ 3" },
];

const fetchMock = vi.fn<typeof fetch>();

beforeEach(() => {
  let sequence = 0;

  fetchMock.mockReset();

  fetchMock.mockImplementation(async (_input, init) => {
    if (init?.method === "DELETE") {
      return new Response(null, { status: 204 });
    }

    sequence += 1;

    return Response.json(
      { _id: `swipe-${sequence}` },
      { status: 201 },
    );
  });

  vi.stubGlobal("fetch", fetchMock);
});

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

describe("useSwipeDeck", () => {
  it("xử lý FIFO và chỉ gửi một request tại một thời điểm", async () => {
    let resolveFirst!: (response: Response) => void;

    fetchMock.mockImplementationOnce(
      () =>
        new Promise<Response>((resolve) => {
          resolveFirst = resolve;
        }),
    );

    const { result } = renderHook(() => useSwipeDeck(profiles));

    act(() => {
      result.current.swipe("right");
      result.current.swipe("left");
      result.current.swipe("up");
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.pendingCount).toBe(2);
    expect(result.current.history).toHaveLength(0);

    await act(async () => {
      resolveFirst(
        Response.json({ _id: "first-swipe" }, { status: 201 }),
      );
    });

    await waitFor(() => {
      expect(result.current.history).toHaveLength(3);
      expect(result.current.isProcessing).toBe(false);
    });

    const requests = fetchMock.mock.calls.map(([, init]) =>
      JSON.parse(String(init?.body)),
    );

    expect(requests).toEqual([
      { profileId: "profile-1", direction: "right" },
      { profileId: "profile-2", direction: "left" },
      { profileId: "profile-3", direction: "up" },
    ]);

    expect(result.current.score).toBe(0);
    expect(result.current.remainingCount).toBe(0);
    expect(result.current.pendingCount).toBe(0);
  });

  it("Undo theo LIFO và tính lại điểm từ lịch sử", async () => {
    const { result } = renderHook(() => useSwipeDeck(profiles));

    act(() => {
      result.current.swipe("right");
      result.current.swipe("left");
    });

    await waitFor(() => {
      expect(result.current.history).toHaveLength(2);
      expect(result.current.isProcessing).toBe(false);
    });

    expect(result.current.score).toBe(5);

    act(() => {
      result.current.undo();
    });

    await waitFor(() => {
      expect(result.current.history).toHaveLength(1);
      expect(result.current.isProcessing).toBe(false);
    });

    expect(fetchMock).toHaveBeenLastCalledWith(
      "http://localhost:3001/api/swipe/swipe-2",
      { method: "DELETE" },
    );

    expect(result.current.currentProfile?._id).toBe("profile-2");
    expect(result.current.score).toBe(10);

    act(() => {
      result.current.undo();
    });

    await waitFor(() => {
      expect(result.current.history).toHaveLength(0);
      expect(result.current.isProcessing).toBe(false);
    });

    expect(fetchMock).toHaveBeenLastCalledWith(
      "http://localhost:3001/api/swipe/swipe-1",
      { method: "DELETE" },
    );

    expect(result.current.currentProfile?._id).toBe("profile-1");
    expect(result.current.score).toBe(0);
  });

  it("giữ thẻ, hủy hàng đợi khi lưu lỗi và cho phép thử lại", async () => {
    fetchMock.mockResolvedValueOnce(
      Response.json({ error: "Unavailable" }, { status: 503 }),
    );

    const { result } = renderHook(() => useSwipeDeck(profiles));

    act(() => {
      result.current.swipe("right");
      result.current.swipe("left");
    });

    await waitFor(() => {
      expect(result.current.error).toContain("503");
      expect(result.current.isProcessing).toBe(false);
    });

    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(result.current.history).toHaveLength(0);
    expect(result.current.pendingCount).toBe(0);
    expect(result.current.currentProfile?._id).toBe("profile-1");
    expect(result.current.score).toBe(0);

    act(() => {
      result.current.swipe("right");
    });

    await waitFor(() => {
      expect(result.current.history).toHaveLength(1);
      expect(result.current.isProcessing).toBe(false);
    });

    expect(result.current.error).toBeNull();
    expect(result.current.currentProfile?._id).toBe("profile-2");
    expect(result.current.score).toBe(10);
  });

  it("không gửi request khi Undo lịch sử rỗng", async () => {
    const { result } = renderHook(() => useSwipeDeck(profiles));

    await act(async () => {
      result.current.undo();
    });

    expect(fetchMock).not.toHaveBeenCalled();
    expect(result.current.history).toHaveLength(0);
    expect(result.current.score).toBe(0);
    expect(result.current.currentProfile?._id).toBe("profile-1");
  });

  it("giữ nguyên lịch sử và điểm nếu API Undo bị lỗi", async () => {
    const { result } = renderHook(() => useSwipeDeck(profiles));

    act(() => {
      result.current.swipe("right");
    });

    await waitFor(() => {
      expect(result.current.history).toHaveLength(1);
      expect(result.current.isProcessing).toBe(false);
    });

    fetchMock.mockResolvedValueOnce(
      Response.json({ error: "Unavailable" }, { status: 503 }),
    );

    act(() => {
      result.current.undo();
    });

    await waitFor(() => {
      expect(result.current.error).toContain("503");
      expect(result.current.isProcessing).toBe(false);
    });

    expect(result.current.history).toHaveLength(1);
    expect(result.current.currentProfile?._id).toBe("profile-2");
    expect(result.current.score).toBe(10);
  });
});