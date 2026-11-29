"use client";

import { Toaster as SonnerToaster } from "sonner";

import { TOAST_AUTO_CLOSE_MS } from "@/shared/ui/Toast";

// 토스트를 그릴 자리. 어느 페이지에서 띄워도 같은 곳에 보이도록 layout에 한 번만 둔다
export function Toaster() {
  return (
    <SonnerToaster
      position="bottom-center"
      duration={TOAST_AUTO_CLOSE_MS}
      containerAriaLabel="알림"
      toastOptions={{ unstyled: true, classNames: { toast: "flex w-full justify-center" } }}
    />
  );
}
