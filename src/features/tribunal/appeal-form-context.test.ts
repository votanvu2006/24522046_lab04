import { describe, expect, it } from "vitest";
import { validateAppeal } from "./appeal-form-context";
import type { AppealFields } from "./appeal-form-context";

const validFields: AppealFields = {
  email: "vu@example.com",
  reason: "Đề nghị xem xét lại hồ sơ và bằng chứng đã cung cấp.",
  evidenceUrl: "https://example.com/evidence",
};

describe("validateAppeal", () => {
  it("chấp nhận dữ liệu hợp lệ và link bằng chứng bỏ trống", () => {
    expect(validateAppeal(validFields)).toEqual({
      email: "",
      reason: "",
      evidenceUrl: "",
    });

    expect(
      validateAppeal({
        ...validFields,
        evidenceUrl: "",
      }).evidenceUrl,
    ).toBe("");
  });

  it("từ chối email sai định dạng hoặc chỉ chứa khoảng trắng", () => {
    for (const email of ["abc", "vu@", "   "]) {
      expect(
        validateAppeal({ ...validFields, email }).email,
      ).not.toBe("");
    }
  });

  it("kiểm tra chính xác giới hạn nội dung sau khi trim", () => {
    expect(
      validateAppeal({
        ...validFields,
        reason: "a".repeat(19),
      }).reason,
    ).not.toBe("");

    expect(
      validateAppeal({
        ...validFields,
        reason: `  ${"a".repeat(20)}  `,
      }).reason,
    ).toBe("");

    expect(
      validateAppeal({
        ...validFields,
        reason: "a".repeat(2000),
      }).reason,
    ).toBe("");

    expect(
      validateAppeal({
        ...validFields,
        reason: "a".repeat(2001),
      }).reason,
    ).not.toBe("");
  });

  it("từ chối link sai hoặc giao thức ngoài http/https", () => {
    for (const evidenceUrl of [
      "khong-phai-url",
      "javascript:alert(1)",
      "ftp://example.com/file",
    ]) {
      expect(
        validateAppeal({
          ...validFields,
          evidenceUrl,
        }).evidenceUrl,
      ).not.toBe("");
    }
  });
});