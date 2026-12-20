import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { useAppealSlaTimer } from "../../hooks/useAppealSlaTimer";
import { useAppealForm } from "./appeal-form-context";

interface Submission {
  id: string;
}

function formatRemaining(seconds: number): string {
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remainder = seconds % 60;

  return [hours, minutes, remainder]
    .map((value) => String(value).padStart(2, "0"))
    .join(":");
}

export function AppealForm({ playerId }: { playerId: string }) {
  const {
    fields,
    errors,
    touched,
    isValid,
    updateField,
    touchAll,
  } = useAppealForm();

  const timer = useAppealSlaTimer(playerId);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submission, setSubmission] = useState<Submission | null>(null);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const submittingRef = useRef(false);

  const deadlineAvailable = timer.state.status === "ready";
  const expired =
    timer.state.status === "ready" &&
    timer.state.remainingSeconds === 0;

  const canSubmit =
    deadlineAvailable &&
    !expired &&
    !isSubmitting &&
    !submission;

  async function handleSubmit(
    event: FormEvent<HTMLFormElement>,
  ): Promise<void> {
    event.preventDefault();
    touchAll();

    if (!isValid || !canSubmit || submittingRef.current) return;

    submittingRef.current = true;
    setIsSubmitting(true);
    setSubmitError(null);

    try {
      const response = await fetch(
        "http://localhost:3001/api/appeals",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            playerId,
            email: fields.email.trim(),
            reason: fields.reason.trim(),
            evidenceUrl: fields.evidenceUrl.trim(),
          }),
        },
      );

      if (response.status === 410) {
        timer.retry();
        throw new Error("Đã hết thời hạn gửi khiếu nại.");
      }

      if (response.status === 400) {
        throw new Error(
          "Máy chủ từ chối dữ liệu. Hãy kiểm tra lại các trường.",
        );
      }

      if (!response.ok) {
        throw new Error(
          `Không thể gửi đơn (${response.status}). Hãy thử lại.`,
        );
      }

      const data: unknown = await response.json();

      if (
        typeof data !== "object" ||
        data === null ||
        !("id" in data) ||
        typeof data.id !== "string"
      ) {
        throw new Error("Phản hồi xác nhận không hợp lệ.");
      }

      setSubmission({ id: data.id });
    } catch (error: unknown) {
      setSubmitError(
        error instanceof Error
          ? error.message
          : "Không thể kết nối đến backend.",
      );
    } finally {
      submittingRef.current = false;
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <div className="sla-panel">
        <strong>Thời hạn gửi khiếu nại</strong>

        {timer.state.status === "loading" && (
          <p role="status">Đang đồng bộ với máy chủ...</p>
        )}

        {timer.state.status === "error" && (
          <>
            <p className="field-error" role="alert">
              {timer.state.message}
            </p>

            <button
              className="undo-button"
              type="button"
              onClick={timer.retry}
            >
              Đồng bộ lại
            </button>
          </>
        )}

        {timer.state.status === "ready" && (
          <>
            <p className="sla-clock">
              {formatRemaining(timer.state.remainingSeconds)}
            </p>

            <p className="field-help">
              Hạn chót:{" "}
              {new Date(timer.state.deadlineMs).toLocaleString("vi-VN", {
                timeZone: "Asia/Ho_Chi_Minh",
              })}{" "}
              (giờ Việt Nam)
            </p>

            {expired && (
              <p className="field-error" role="status">
                Đã hết thời hạn gửi khiếu nại.
              </p>
            )}
          </>
        )}
      </div>

      <form
        className="appeal-form"
        onSubmit={(event) => void handleSubmit(event)}
        noValidate
      >
        <fieldset
          className="appeal-fields"
          disabled={isSubmitting || Boolean(submission)}
        >
          <div className="form-field">
            <label htmlFor="appeal-email">Email liên hệ *</label>

            <input
              id="appeal-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={fields.email}
              aria-invalid={touched.email && Boolean(errors.email)}
              aria-describedby={
                touched.email && errors.email
                  ? "email-error"
                  : undefined
              }
              onChange={(event) =>
                updateField("email", event.target.value)
              }
            />

            {touched.email && errors.email && (
              <p
                id="email-error"
                className="field-error"
                aria-live="polite"
              >
                {errors.email}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="appeal-reason">
              Nội dung khiếu nại *
            </label>

            <textarea
              id="appeal-reason"
              name="reason"
              rows={6}
              required
              value={fields.reason}
              aria-invalid={touched.reason && Boolean(errors.reason)}
              aria-describedby={
                touched.reason && errors.reason
                  ? "reason-help reason-error"
                  : "reason-help"
              }
              onChange={(event) =>
                updateField("reason", event.target.value)
              }
            />

            <p id="reason-help" className="field-help">
              Từ 20–2.000 ký tự. Đã nhập:{" "}
              {fields.reason.trim().length}.
            </p>

            {touched.reason && errors.reason && (
              <p
                id="reason-error"
                className="field-error"
                aria-live="polite"
              >
                {errors.reason}
              </p>
            )}
          </div>

          <div className="form-field">
            <label htmlFor="appeal-evidence">
              Link bằng chứng — không bắt buộc
            </label>

            <input
              id="appeal-evidence"
              name="evidenceUrl"
              type="url"
              maxLength={2048}
              value={fields.evidenceUrl}
              placeholder="https://example.com/evidence"
              aria-invalid={
                touched.evidenceUrl && Boolean(errors.evidenceUrl)
              }
              aria-describedby={
                touched.evidenceUrl && errors.evidenceUrl
                  ? "evidence-error"
                  : undefined
              }
              onChange={(event) =>
                updateField("evidenceUrl", event.target.value)
              }
            />

            {touched.evidenceUrl && errors.evidenceUrl && (
              <p
                id="evidence-error"
                className="field-error"
                aria-live="polite"
              >
                {errors.evidenceUrl}
              </p>
            )}
          </div>
        </fieldset>

        <button
          className="appeal-submit"
          type="submit"
          disabled={!canSubmit}
        >
          {isSubmitting
            ? "Đang gửi..."
            : submission
              ? "Đã gửi đơn"
              : "Gửi khiếu nại"}
        </button>

        {submitError && (
          <p className="field-error" role="alert">
            {submitError}
          </p>
        )}

        {submission && (
          <div className="submission-success" role="status">
            <strong>Đã gửi đơn thành công.</strong>
            <p>Mã đơn: {submission.id}</p>
          </div>
        )}
      </form>
    </div>
  );
}