import { useRef, useState } from "react";

export interface Profile {
  _id: string;
  name: string;
  bio: string;
}

export type Direction = "left" | "right" | "up";

interface HistoryEntry {
  swipeId: string;
  profileId: string;
  direction: Direction;
}

type Command =
  | { kind: "swipe"; direction: Direction }
  | { kind: "undo" };

const API_URL = "http://localhost:3001/api";
const MAX_PENDING = 32;

export function useSwipeDeck(profiles: Profile[]) {
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [pendingCount, setPendingCount] = useState(0);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const historyRef = useRef<HistoryEntry[]>([]);
  const queueRef = useRef<Command[]>([]);
  const processingRef = useRef(false);

  function commitHistory(next: HistoryEntry[]): void {
    historyRef.current = next;
    setHistory(next);
  }

  async function processQueue(): Promise<void> {
    if (processingRef.current) return;

    processingRef.current = true;
    setIsProcessing(true);

    try {
      while (queueRef.current.length > 0) {
        const command = queueRef.current.shift();

        setPendingCount(queueRef.current.length);

        if (!command) break;

        if (command.kind === "undo") {
          const lastEntry = historyRef.current.at(-1);

          if (!lastEntry) continue;

          const response = await fetch(
            `${API_URL}/swipe/${lastEntry.swipeId}`,
            { method: "DELETE" },
          );

          if (!response.ok) {
            throw new Error(
              `Không thể hoàn tác (${response.status}).`,
            );
          }

          commitHistory(historyRef.current.slice(0, -1));
          continue;
        }

        const profile = profiles[historyRef.current.length];

        if (!profile) continue;

        const response = await fetch(`${API_URL}/swipe`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            profileId: profile._id,
            direction: command.direction,
          }),
        });

        if (!response.ok) {
          throw new Error(
            `Không thể lưu thao tác (${response.status}).`,
          );
        }

        const record: unknown = await response.json();

        if (
          typeof record !== "object" ||
          record === null ||
          !("_id" in record) ||
          typeof record._id !== "string"
        ) {
          throw new Error("API trả về bản ghi vuốt không hợp lệ.");
        }

        commitHistory([
          ...historyRef.current,
          {
            swipeId: record._id,
            profileId: profile._id,
            direction: command.direction,
          },
        ]);
      }
    } catch (error: unknown) {
      queueRef.current = [];
      setPendingCount(0);

      setError(
        error instanceof Error
          ? error.message
          : "Không thể kết nối đến backend.",
      );
    } finally {
      processingRef.current = false;
      setIsProcessing(false);
    }
  }

  function enqueue(command: Command): void {
    if (profiles.length === 0) return;

    if (queueRef.current.length >= MAX_PENDING) {
      setError("Hàng đợi đã đầy. Hãy chờ xử lý xong.");
      return;
    }

    setError(null);
    queueRef.current.push(command);
    setPendingCount(queueRef.current.length);

    void processQueue();
  }

  function swipe(direction: Direction): void {
    enqueue({ kind: "swipe", direction });
  }

  function undo(): void {
    enqueue({ kind: "undo" });
  }

  // Derived state: không tạo state riêng cho điểm hoặc chỉ số thẻ.
  const score = history.reduce(
    (total, entry) => total + (entry.direction === "right" ? 10 : -5),
    0,
  );

  return {
    history,
    score,
    currentProfile: profiles[history.length],
    remainingCount: profiles.length - history.length,
    pendingCount,
    isProcessing,
    isQueueFull: pendingCount >= MAX_PENDING,
    error,
    swipe,
    undo,
  };
}