"use client";

import { ArrowRightFromLine, Loader2, LogOut } from "lucide-react";
import { useRouter } from "next/navigation";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
} from "react";

import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { clearApiQueryCache } from "@/hooks/useApiQuery";
import { authClient } from "@/lib/auth/client";

type SignOutContextValue = {
  /** Opens the shared confirmation dialog; the actual sign-out only runs on confirm. */
  requestSignOut: () => void;
  isSigningOut: boolean;
};

const SignOutContext = createContext<SignOutContextValue | null>(null);

// What: app-wide sign-out confirmation provider.
// Why: sidebar, navbar and profile menus can all trigger one centered shadcn dialog
// without each component owning duplicate modal state (which can unmount with menus).
// How: menus call requestSignOut(); confirm runs Better Auth signOut, then resets to /login.
export function SignOutProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [isSigningOut, setIsSigningOut] = useState(false);

  const requestSignOut = useCallback(() => {
    setOpen(true);
  }, []);

  // Runs only after the user explicitly confirms inside the dialog.
  async function handleConfirmSignOut() {
    if (isSigningOut) return;
    setIsSigningOut(true);

    try {
      await authClient.signOut();
    } catch {
      // Backend down or session already expired: still leave protected UI and go to login.
    } finally {
      clearApiQueryCache();
      setOpen(false);
      setIsSigningOut(false);
      router.replace("/login");
      router.refresh();
    }
  }

  const contextValue = useMemo(
    () => ({ requestSignOut, isSigningOut }),
    [requestSignOut, isSigningOut],
  );

  return (
    <SignOutContext.Provider value={contextValue}>
      {children}

      <Dialog
        open={open}
        onOpenChange={(nextOpen) => {
          if (!isSigningOut) setOpen(nextOpen);
        }}
      >
        <DialogContent
          showCloseButton={false}
          className="w-full max-w-[calc(100%-2rem)] gap-0 overflow-hidden rounded-2xl border border-outline-variant bg-surface-lowest p-0 text-foreground shadow-2xl sm:max-w-md"
        >
          <div className="flex flex-col items-center gap-3 px-6 pt-7 pb-6 text-center">
            <span className="grid size-12 shrink-0 place-items-center rounded-full bg-danger/10 text-danger">
              <LogOut className="size-5" strokeWidth={2} aria-hidden="true" />
            </span>

            <DialogHeader className="items-center gap-1.5 text-center">
              <DialogTitle className="font-heading text-lg font-bold text-foreground">
                Log out from PulseAid?
              </DialogTitle>
              <DialogDescription className="max-w-xs text-sm leading-relaxed text-on-surface-variant">
                Are you sure you want to log out? You will need to sign in again
                to access your donor dashboard.
              </DialogDescription>
            </DialogHeader>
          </div>

          <DialogFooter className="mx-0 mb-0 flex flex-row justify-end gap-2 rounded-b-2xl border-t border-outline-variant bg-surface-low px-6 py-4">
            <Button
              type="button"
              variant="outline"
              disabled={isSigningOut}
              onClick={() => setOpen(false)}
              className="h-10 rounded-lg border-outline-variant bg-surface-lowest px-4 text-sm font-semibold text-foreground hover:bg-surface-container"
            >
              Cancel
            </Button>
            <Button
              type="button"
              variant="destructive"
              disabled={isSigningOut}
              onClick={handleConfirmSignOut}
              className="h-10 rounded-lg bg-danger px-4 text-sm font-semibold text-white hover:bg-danger/90 dark:text-[#2a0a0a]"
            >
              {isSigningOut ? (
                <>
                  <Loader2 className="size-4 animate-spin" aria-hidden="true" />
                  Logging out...
                </>
              ) : (
                <>
                  <ArrowRightFromLine
                    className="size-4"
                    strokeWidth={2}
                    aria-hidden="true"
                  />
                  Yes, log out
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </SignOutContext.Provider>
  );
}

// Hook for any custom sign-out trigger (e.g. bottom user card in dashboard sidebar).
export function useSignOutConfirm() {
  const context = useContext(SignOutContext);

  if (!context) {
    throw new Error(
      "useSignOutConfirm must be used inside <SignOutProvider />.",
    );
  }

  return context;
}

type SignOutButtonProps = Omit<
  React.ButtonHTMLAttributes<HTMLButtonElement>,
  "onClick"
> & {
  onRequested?: () => void;
  onClick?: React.MouseEventHandler<HTMLButtonElement>;
};

// Dropdown-menu friendly sign-out button: closes the surrounding menu and
// asks the global provider to open the centered confirmation dialog.
export function SignOutButton({
  onRequested,
  children,
  className,
  onClick,
  disabled,
  ...props
}: SignOutButtonProps) {
  const { requestSignOut, isSigningOut } = useSignOutConfirm();

  return (
    <button
      type="button"
      {...props}
      disabled={disabled || isSigningOut}
      onClick={(event) => {
        onClick?.(event);
        onRequested?.();
        requestSignOut();
      }}
      className={className}
    >
      {children}
    </button>
  );
}
