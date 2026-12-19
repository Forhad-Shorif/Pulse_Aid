// Toast helper option + variant unions shared by the global toast API.

export type ToastType = "success" | "error" | "info" | "warning";

export type ShowToastOptions = {
  /** Same id dile purono toast replace hoy, notun stack hoy na. */
  id?: string;
  /** Milliseconds; default success/info 1800, error 2600. */
  autoClose?: number;
};
