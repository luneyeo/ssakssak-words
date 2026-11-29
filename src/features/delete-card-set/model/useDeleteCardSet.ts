import { useRef } from "react";

import { toast } from "sonner";

import { deleteCardSet } from "@/entities/word-card/model/savedCardSets";

type ToastId = ReturnType<typeof toast>;

type UseDeleteCardSetOptions = {
  // 누른 삭제 버튼이 사라지므로, 지운 뒤 포커스를 어디로 옮길지는 화면이 정한다
  onDeleted: (id: string) => void;
};

export function useDeleteCardSet({ onDeleted }: UseDeleteCardSetOptions) {
  // 닫히는 중인 토스트와 id가 겹치면 새 토스트까지 사라지므로,
  // id를 다시 쓰지 않고 앞 안내를 닫은 뒤 새로 띄운다
  const toastIdRef = useRef<ToastId | undefined>(undefined);

  function deleteWithConfirm(id: string) {
    if (!window.confirm("이 카드를 모두 지울까요? 지우면 되돌릴 수 없어요")) return;

    if (toastIdRef.current !== undefined) toast.dismiss(toastIdRef.current);

    if (deleteCardSet(id)) {
      toastIdRef.current = toast.success("카드를 지웠어요");
      onDeleted(id);
      return;
    }

    // 실패 안내는 사용자가 읽고 다시 시도할 수 있도록 직접 닫을 때까지 남겨 둔다
    toastIdRef.current = toast.error("앗, 카드를 지우지 못했어요", {
      duration: Infinity,
      cancel: {
        label: "닫기",
        onClick: (event) => event.currentTarget.blur(),
      },
    });
  }

  return { deleteWithConfirm };
}
