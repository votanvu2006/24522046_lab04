import { useEffect, useRef, useState } from "react";
import type { KeyboardEvent, PointerEvent } from "react";
import { useSwipeDeck } from "./hooks/useSwipeDeck";
import type { Direction, Profile } from "./hooks/useSwipeDeck";
import "./App.css";

interface PointerStart {
  pointerId: number;
  x: number;
  y: number;
}

const API_URL = "http://localhost:3001/api";
const SWIPE_THRESHOLD = 50;

function isProfile(value: unknown): value is Profile {
  return (
    typeof value === "object" &&
    value !== null &&
    "_id" in value &&
    typeof value._id === "string" &&
    "name" in value &&
    typeof value.name === "string" &&
    "bio" in value &&
    typeof value.bio === "string"
  );
}

function App() {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const pointerStartRef = useRef<PointerStart | null>(null);

  const deck = useSwipeDeck(profiles);
  const currentProfile = deck.currentProfile;

  useEffect(() => {
    const controller = new AbortController();

    async function loadProfiles(): Promise<void> {
      try {
        const response = await fetch(`${API_URL}/profiles`, {
          signal: controller.signal,
        });

        if (!response.ok) {
          throw new Error(`Không thể tải hồ sơ (${response.status}).`);
        }

        const data: unknown = await response.json();

        if (!Array.isArray(data) || !data.every(isProfile)) {
          throw new Error("Dữ liệu hồ sơ không hợp lệ.");
        }

        if (!controller.signal.aborted) {
          setProfiles(data);
        }
      } catch (error: unknown) {
        if (controller.signal.aborted) return;

        setLoadError(
          error instanceof Error
            ? error.message
            : "Không thể tải hồ sơ.",
        );
      } finally {
        if (!controller.signal.aborted) {
          setIsLoading(false);
        }
      }
    }

    void loadProfiles();

    return () => controller.abort();
  }, []);

  function handleKeyDown(event: KeyboardEvent<HTMLElement>): void {
    const target = event.target;

    if (
      target instanceof HTMLElement &&
      (target.closest("input, textarea, select") ||
        target.isContentEditable)
    ) {
      return;
    }

    if (event.altKey || event.ctrlKey || event.metaKey) return;

    if (
      !["ArrowLeft", "ArrowRight", "ArrowUp", "Backspace"].includes(
        event.key,
      )
    ) {
      return;
    }

    event.preventDefault();

    if (event.repeat || pointerStartRef.current) return;

    if (event.key === "Backspace") {
      deck.undo();
      return;
    }

    const directions: Record<string, Direction> = {
      ArrowLeft: "left",
      ArrowRight: "right",
      ArrowUp: "up",
    };

    deck.swipe(directions[event.key]);
  }

  function handlePointerDown(event: PointerEvent<HTMLElement>): void {
    if (
      !event.isPrimary ||
      event.button !== 0 ||
      deck.isProcessing ||
      pointerStartRef.current
    ) {
      return;
    }

    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);

    pointerStartRef.current = {
      pointerId: event.pointerId,
      x: event.clientX,
      y: event.clientY,
    };
  }

  function handlePointerUp(event: PointerEvent<HTMLElement>): void {
    const start = pointerStartRef.current;

    if (!start || start.pointerId !== event.pointerId) return;

    pointerStartRef.current = null;

    if (event.currentTarget.hasPointerCapture(event.pointerId)) {
      event.currentTarget.releasePointerCapture(event.pointerId);
    }

    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;

    if (Math.abs(dx) >= Math.abs(dy)) {
      if (Math.abs(dx) >= SWIPE_THRESHOLD) {
        deck.swipe(dx > 0 ? "right" : "left");
      }
    } else if (dy <= -SWIPE_THRESHOLD) {
      deck.swipe("up");
    }
  }

  function cancelPointer(event: PointerEvent<HTMLElement>): void {
    if (pointerStartRef.current?.pointerId === event.pointerId) {
      pointerStartRef.current = null;
    }
  }

  return (
    <main className="app">
      <header className="page-header">
        <p className="eyebrow">LAB 04 · HOMEWORK 01</p>
        <h1>Hẹn hò nhưng không yêu</h1>
        <p className="subtitle">
          Khám phá những người bạn mới qua từng tấm thẻ.
        </p>
      </header>

      <section
        className="deck-panel"
        aria-label="Bộ thẻ hồ sơ"
        aria-describedby="swipe-instructions"
        tabIndex={0}
        onKeyDown={handleKeyDown}
      >
        <p id="swipe-instructions" className="swipe-instructions">
          Kéo thẻ hoặc dùng phím ←, →, ↑.
          <br />
          Nhấn Backspace để hoàn tác.
        </p>

        {isLoading ? (
          <p role="status">Đang tải hồ sơ...</p>
        ) : loadError ? (
          <div className="message" role="alert">
            <h2>Chưa tải được hồ sơ</h2>
            <p>{loadError}</p>
          </div>
        ) : (
          <>
            <div className="deck-stats">
              <span>
                Còn {deck.remainingCount} / {profiles.length} hồ sơ
              </span>
              <strong>Điểm: {deck.score}</strong>
            </div>

            {currentProfile ? (
              <article
                className="profile-card"
                tabIndex={0}
                aria-label={`Hồ sơ ${currentProfile.name}`}
                aria-describedby="swipe-instructions"
                onPointerDown={handlePointerDown}
                onPointerUp={handlePointerUp}
                onPointerCancel={cancelPointer}
                onLostPointerCapture={cancelPointer}
              >
                <div className="profile-avatar" aria-hidden="true">
                  {currentProfile.name
                    .split(/\s+/)
                    .map((word) => word[0])
                    .join("")
                    .slice(0, 2)}
                </div>

                <div className="profile-content">
                  <span className="profile-label">LÀM QUEN NHÉ</span>
                  <h2>{currentProfile.name}</h2>
                  <p>{currentProfile.bio}</p>
                </div>
              </article>
            ) : (
              <div className="empty-state" role="status">
                <h2>
                  {profiles.length === 0
                    ? "Chưa có hồ sơ"
                    : "Đã xem hết hồ sơ!"}
                </h2>
                <p>
                  {profiles.length === 0
                    ? "Hãy chạy seed ở backend."
                    : "B có thể Undo để khôi phục thẻ vừa vuốt."}
                </p>
              </div>
            )}

            <div className="swipe-actions">
              <button
                className="action-button action-left"
                disabled={!currentProfile || deck.isQueueFull}
                onClick={() => deck.swipe("left")}
              >
                ← Trái
              </button>

              <button
                className="action-button action-up"
                disabled={!currentProfile || deck.isQueueFull}
                onClick={() => deck.swipe("up")}
              >
                ↑ Lên
              </button>

              <button
                className="action-button action-right"
                disabled={!currentProfile || deck.isQueueFull}
                onClick={() => deck.swipe("right")}
              >
                Phải →
              </button>
            </div>

            <button
              className="undo-button"
              disabled={
                deck.isQueueFull ||
                (deck.history.length === 0 && !deck.isProcessing)
              }
              onClick={() => deck.undo()}
            >
              ↶ Hoàn tác · {deck.history.length}
            </button>

            <p className="save-status" role="status">
              {deck.isProcessing
                ? `Đang xử lý · ${deck.pendingCount} lệnh đang chờ`
                : `Đã xử lý · Điểm hiện tại: ${deck.score}`}
            </p>

            {deck.error && (
              <p className="swipe-error" role="alert">
                {deck.error} Hàng đợi đã dừng. B có thể thử lại.
              </p>
            )}
          </>
        )}
      </section>
    </main>
  );
}

export default App;