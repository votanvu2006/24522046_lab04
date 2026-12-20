import { useEffect, useState } from "react";

type TimerState =
  | { status: "loading" }
  | { status: "error"; message: string }
  | {
      status: "ready";
      deadlineMs: number;
      offsetMs: number;
      remainingSeconds: number;
    };

export function useAppealSlaTimer(playerId: string) {
  const [state, setState] = useState<TimerState>({
    status: "loading",
  });

  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    let inFlight = false;

    async function synchronize(): Promise<void> {
      if (inFlight || controller.signal.aborted) return;

      inFlight = true;

      try {
        const requestStartedAt = Date.now();

        const response = await fetch(
          `http://localhost:3001/api/dossiers/${encodeURIComponent(playerId)}`,
          {
            signal: controller.signal,
            cache: "no-store",
          },
        );

        if (!response.ok) {
          throw new Error(
            `Không thể tải thời hạn (${response.status}).`,
          );
        }

        const data: unknown = await response.json();
        const receivedAt = Date.now();

        if (
          typeof data !== "object" ||
          data === null ||
          !("playerId" in data) ||
          data.playerId !== playerId ||
          !("deadlineAt" in data) ||
          typeof data.deadlineAt !== "string" ||
          !("serverNow" in data) ||
          typeof data.serverNow !== "string"
        ) {
          throw new Error("Dữ liệu thời hạn không hợp lệ.");
        }

        const deadlineMs = Date.parse(data.deadlineAt);
        const serverMs = Date.parse(data.serverNow);

        if (
          !Number.isFinite(deadlineMs) ||
          !Number.isFinite(serverMs)
        ) {
          throw new Error("Mốc thời gian không hợp lệ.");
        }

        // Ước lượng chênh lệch đồng hồ bằng trung điểm request.
        const midpoint = (requestStartedAt + receivedAt) / 2;
        const offsetMs = serverMs - midpoint;

        const remainingSeconds = Math.max(
          0,
          Math.ceil((deadlineMs - (receivedAt + offsetMs)) / 1000),
        );

        if (!controller.signal.aborted) {
          setState({
            status: "ready",
            deadlineMs,
            offsetMs,
            remainingSeconds,
          });
        }
      } catch (error: unknown) {
        if (controller.signal.aborted) return;

        setState({
          status: "error",
          message:
            error instanceof Error
              ? error.message
              : "Không thể đồng bộ thời hạn.",
        });
      } finally {
        inFlight = false;
      }
    }

    function handleVisibilityChange(): void {
      if (document.visibilityState === "visible") {
        void synchronize();
      }
    }

    void synchronize();

    const clockInterval = window.setInterval(() => {
      const now = Date.now();

      setState((previous) => {
        if (previous.status !== "ready") return previous;

        const remainingSeconds = Math.max(
          0,
          Math.ceil(
            (previous.deadlineMs - (now + previous.offsetMs)) / 1000,
          ),
        );

        if (remainingSeconds === previous.remainingSeconds) {
          return previous;
        }

        return { ...previous, remainingSeconds };
      });
    }, 250);

    const synchronizationInterval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void synchronize();
      }
    }, 60_000);

    document.addEventListener(
      "visibilitychange",
      handleVisibilityChange,
    );

    return () => {
      controller.abort();
      window.clearInterval(clockInterval);
      window.clearInterval(synchronizationInterval);

      document.removeEventListener(
        "visibilitychange",
        handleVisibilityChange,
      );
    };
  }, [playerId, retryCount]);

  return {
    state,
    retry: () => setRetryCount((previous) => previous + 1),
  };
}