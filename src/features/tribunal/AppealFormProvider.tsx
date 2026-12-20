import { useState } from "react";
import type { ReactNode } from "react";
import {
  AppealFormContext,
  validateAppeal,
} from "./appeal-form-context";
import type { AppealFields } from "./appeal-form-context";

export function AppealFormProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [fields, setFields] = useState<AppealFields>({
    email: "",
    reason: "",
    evidenceUrl: "",
  });

  const [touched, setTouched] = useState({
    email: false,
    reason: false,
    evidenceUrl: false,
  });

  // Errors và isValid được suy ra từ dữ liệu nhập.
  const errors = validateAppeal(fields);
  const isValid = Object.values(errors).every((error) => error === "");

  function updateField(field: keyof AppealFields, value: string): void {
    setFields((previous) => ({
      ...previous,
      [field]: value,
    }));

    setTouched((previous) => ({
      ...previous,
      [field]: true,
    }));
  }

  function touchAll(): void {
    setTouched({
      email: true,
      reason: true,
      evidenceUrl: true,
    });
  }

  return (
    <AppealFormContext.Provider
      value={{
        fields,
        errors,
        touched,
        isValid,
        updateField,
        touchAll,
      }}
    >
      {children}
    </AppealFormContext.Provider>
  );
}