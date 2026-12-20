import { createContext, useContext } from "react";

export interface AppealFields {
  email: string;
  reason: string;
  evidenceUrl: string;
}

export type AppealErrors = Record<keyof AppealFields, string>;

export interface AppealFormValue {
  fields: AppealFields;
  errors: AppealErrors;
  touched: Record<keyof AppealFields, boolean>;
  isValid: boolean;
  updateField: (field: keyof AppealFields, value: string) => void;
  touchAll: () => void;
}

export const AppealFormContext = createContext<AppealFormValue | null>(
  null,
);

export function useAppealForm(): AppealFormValue {
  const context = useContext(AppealFormContext);

  if (!context) {
    throw new Error("useAppealForm requires AppealFormProvider");
  }

  return context;
}

export function validateAppeal(fields: AppealFields): AppealErrors {
  const errors: AppealErrors = {
    email: "",
    reason: "",
    evidenceUrl: "",
  };

  const email = fields.email.trim();
  const reason = fields.reason.trim();
  const evidenceUrl = fields.evidenceUrl.trim();

  if (!email) {
    errors.email = "Vui lòng nhập email liên hệ.";
  } else if (
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    errors.email = "Email không hợp lệ.";
  }

  if (reason.length < 20) {
    errors.reason = "Nội dung cần ít nhất 20 ký tự.";
  } else if (reason.length > 2000) {
    errors.reason = "Nội dung không được vượt quá 2.000 ký tự.";
  }

  if (evidenceUrl) {
    try {
      const url = new URL(evidenceUrl);

      if (!["http:", "https:"].includes(url.protocol)) {
        errors.evidenceUrl = "Link phải sử dụng http hoặc https.";
      }
    } catch {
      errors.evidenceUrl = "Link bằng chứng không hợp lệ.";
    }
  }

  return errors;
}