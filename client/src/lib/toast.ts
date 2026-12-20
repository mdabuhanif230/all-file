"use client";

import Swal, { type SweetAlertOptions } from "sweetalert2";

const base: SweetAlertOptions = {
  background: "#101014",
  color: "#F2F2F5",
  confirmButtonColor: "#CBFF3D",
  cancelButtonColor: "#2A2A33",
  confirmButtonText: "Continue",
  buttonsStyling: true,
  customClass: {
    popup: "swal-obsidian",
    confirmButton: "swal-volt",
    cancelButton: "swal-ghost",
  },
};

export const toast = {
  success: (title: string, text?: string) =>
    Swal.fire({ ...base, icon: "success", title, text, timer: 2200, showConfirmButton: false }),
  error: (title: string, text?: string) => Swal.fire({ ...base, icon: "error", title, text }),
  info: (title: string, text?: string) => Swal.fire({ ...base, icon: "info", title, text }),
  warning: (title: string, text?: string) => Swal.fire({ ...base, icon: "warning", title, text }),
  confirm: async (title: string, text?: string, confirmText = "Yes") => {
    const result = await Swal.fire({
      ...base,
      icon: "question",
      title,
      text,
      showCancelButton: true,
      confirmButtonText: confirmText,
    });
    return result.isConfirmed;
  },
  /** Text prompt — returns the entered string, or null when cancelled. */
  prompt: async (title: string, text?: string, confirmText = "Submit") => {
    const result = await Swal.fire({
      ...base,
      icon: "question",
      title,
      text,
      input: "textarea",
      inputPlaceholder: "Type here…",
      inputAttributes: { maxlength: "500", "aria-label": title },
      showCancelButton: true,
      confirmButtonText: confirmText,
      inputValidator: (value) => {
        if (!value || !String(value).trim()) return "This field is required.";
        return undefined;
      },
    });
    if (!result.isConfirmed) return null;
    return typeof result.value === "string" ? result.value : "";
  },
};
