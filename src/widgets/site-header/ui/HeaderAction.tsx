"use client";

import { usePathname } from "next/navigation";

import { AddToWordsLink } from "@/widgets/site-header/ui/AddToWordsLink";
import { SavedWordsLink } from "@/widgets/site-header/ui/SavedWordsLink";

export function HeaderAction() {
  const pathname = usePathname();

  return pathname === "/cards" ? <AddToWordsLink /> : <SavedWordsLink />;
}
