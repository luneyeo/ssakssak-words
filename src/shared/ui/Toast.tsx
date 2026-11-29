"use client";

import { useEffect, useEffectEvent } from "react";

import { AlertCircleIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";

export const TOAST_AUTO_CLOSE_MS = 3000;

export type ToastMessage = {
  id: number;
  message: string;
  isError: boolean;
};

type ToastProps = {
  toast: ToastMessage | null;
  onClose: () => void;
};

export function Toast({ toast, onClose }: ToastProps) {
  // 부모가 다시 그려질 때마다 onClose가 새로 만들어져도 타이머가 처음부터 다시 돌지 않게 한다
  const handleAutoClose = useEffectEvent(onClose);
  const toastId = toast?.id;
  const isError = toast?.isError ?? false;

  useEffect(() => {
    // 실패 안내는 사용자가 읽고 다시 시도할 수 있도록 직접 닫을 때까지 남겨 둔다
    if (toastId === undefined || isError) return;
    const timer = window.setTimeout(handleAutoClose, TOAST_AUTO_CLOSE_MS);
    return () => window.clearTimeout(timer);
  }, [toastId, isError]);

  return (
    <div
      role="status"
      className="pointer-events-none fixed inset-x-4 bottom-6 z-50 flex justify-center"
    >
      {toast && (
        <div
          className={cn(
            "rounded-control pointer-events-auto flex max-w-md items-start gap-3 px-4 py-3 text-sm font-medium shadow-md",
            toast.isError
              ? "border-danger/30 bg-surface text-danger border"
              : "bg-text text-surface",
          )}
        >
          {toast.isError && <AlertCircleIcon className="h-[1.6em] w-5" />}
          <p>{toast.message}</p>
          {toast.isError && (
            <button
              type="button"
              className="shrink-0 cursor-pointer rounded-sm font-bold hover:underline"
              onClick={onClose}
            >
              닫기
            </button>
          )}
        </div>
      )}
    </div>
  );
}
