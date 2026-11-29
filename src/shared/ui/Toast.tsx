"use client";

import type { MouseEvent } from "react";

import { toast } from "sonner";

import { AlertCircleIcon } from "@/shared/icons";
import { cn } from "@/shared/lib/cn";

export const TOAST_AUTO_CLOSE_MS = 3000;

type ToastCloseDetail = {
  hasFocus: boolean;
};

export type ToastId = string | number;

type ToastOptions = {
  // 닫히는 중인 토스트와 id가 겹치면 새 토스트까지 함께 사라지므로,
  // id는 매번 새로 받고 앞 토스트는 닫아서 바꾼다
  replaceId?: ToastId;
};

type ErrorToastOptions = ToastOptions & {
  onClose: (detail: ToastCloseDetail) => void;
};

type ToastProps = {
  message: string;
  onClose?: (event: MouseEvent<HTMLButtonElement>) => void;
};

export function showToast(message: string, { replaceId }: ToastOptions = {}): ToastId {
  if (replaceId !== undefined) toast.dismiss(replaceId);
  return toast.custom(() => <Toast message={message} />);
}

export function showErrorToast(
  message: string,
  { replaceId, onClose }: ErrorToastOptions,
): ToastId {
  if (replaceId !== undefined) toast.dismiss(replaceId);

  function handleClose(event: MouseEvent<HTMLButtonElement>, id: ToastId) {
    const button = event.currentTarget;
    const hasFocus = button === document.activeElement;
    if (hasFocus) button.blur();
    toast.dismiss(id);
    onClose({ hasFocus });
  }

  // 실패 안내는 사용자가 읽고 다시 시도할 수 있도록 직접 닫을 때까지 남겨 둔다
  return toast.custom(
    (id) => <Toast message={message} onClose={(event) => handleClose(event, id)} />,
    { duration: Infinity },
  );
}

function Toast({ message, onClose }: ToastProps) {
  const isError = onClose !== undefined;

  return (
    <div
      className={cn(
        "rounded-control flex items-start gap-3 px-4 py-3 text-sm font-medium shadow-md",
        isError ? "border-danger/30 bg-surface text-danger border" : "bg-text text-surface",
      )}
    >
      {isError && <AlertCircleIcon className="h-[1.6em] w-5" />}
      <p>{message}</p>
      {isError && (
        <button
          type="button"
          className="shrink-0 cursor-pointer rounded-sm font-bold hover:underline"
          onClick={onClose}
        >
          닫기
        </button>
      )}
    </div>
  );
}
