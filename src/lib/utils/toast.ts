import { toast, type ToastOptions } from "react-hot-toast";

/**
 * Single toast API for the whole app.
 * Sob page/component e ei `showToast` use korbe — direct import na.
 * Dark + light theme duitai support kore, ar `id` dile same toast update hoy
 * (duplicate toast stack hobe na).
 */

type ToastType = "success" | "error" | "info" | "warning";

export type ShowToastOptions = {
  /** Same id dile purono toast replace hoy, notun stack hoy na. */
  id?: string;
  /** Milliseconds; default success/info 1800, error 2600. */
  autoClose?: number;
};

const ACCENT: Record<ToastType, string> = {
  success: "#15803d",
  error: "#ba1a1a",
  info: "#0369a1",
  warning: "#b45309",
};

const isDarkMode = () => {
  if (typeof document === "undefined") return false;
  return document.documentElement.classList.contains("dark");
};

const buildStyle = (type: ToastType) => {
  const dark = isDarkMode();

  return {
    background: dark ? "#2c1c1a" : "#ffffff",
    color: dark ? "#f9dcd8" : "#271816",
    border: dark ? "1px solid #5b403d" : "1px solid #e4beb9",
    borderLeft: `4px solid ${ACCENT[type]}`,
    boxShadow: dark
      ? "0 20px 45px -20px rgba(0,0,0,0.75)"
      : "0 18px 40px -18px rgba(39,24,22,0.35)",
    borderRadius: "14px",
    fontSize: "13px",
    fontWeight: 600,
    lineHeight: 1.45,
    padding: "12px 18px",
    maxWidth: "min(92vw, 360px)",
  };
};

function push(type: ToastType, message: string, options: ShowToastOptions = {}) {
  const config: ToastOptions = {
    id: options.id,
    position: "top-center",
    duration: options.autoClose ?? (type === "error" ? 2600 : 1800),
    style: buildStyle(type),
  };

  // react-hot-toast e `info`/`warning` separate helper nei — success/error
  // helper use kori, baki gulor jonno plain toast + type onujayi icon style.
  if (type === "success") {
    toast.success(message, config);
  } else if (type === "error") {
    toast.error(message, config);
  } else {
    toast(message, config);
  }
}

export const showToast = {
  success: (message: string, options?: ShowToastOptions) =>
    push("success", message, options),
  error: (message: string, options?: ShowToastOptions) =>
    push("error", message, options),
  info: (message: string, options?: ShowToastOptions) =>
    push("info", message, options),
  warning: (message: string, options?: ShowToastOptions) =>
    push("warning", message, options),
  /** Ekta id er toast ba sob toast bondho korte. */
  dismiss: (id?: string) => (id ? toast.dismiss(id) : toast.dismiss()),
};

export default showToast;
