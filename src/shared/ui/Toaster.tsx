"use client";

import { Toaster as SonnerToaster } from "sonner";

import { AlertCircleIcon } from "@/shared/icons";

export const TOAST_AUTO_CLOSE_MS = 3000;

// 토스트를 그릴 자리. 어느 페이지에서 띄워도 같은 곳에 보이도록 layout에 한 번만 둔다.
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      duration={TOAST_AUTO_CLOSE_MS}
      containerAriaLabel="알림"
      icons={{ success: null, error: <AlertCircleIcon className="h-[1.6em] w-5" /> }}
      toastOptions={{
        unstyled: true,
        classNames: {
          toast:
            "rounded-control inset-x-0 mx-auto flex w-fit items-start gap-3 px-4 py-3 text-sm font-medium shadow-md",
          success: "bg-text text-surface",
          error: "border-danger/30 bg-surface text-danger border",
          cancelButton: "shrink-0 cursor-pointer rounded-sm font-bold hover:underline",
        },
      }}
    />
  );
}
