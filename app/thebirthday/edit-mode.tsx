"use client";

import { useEffect } from "react";
import { startEditor, wantsEdit, type Layout } from "./editor";

/** Starts edit mode when the page is opened with #edit (or ?edit). Invisible otherwise. */
export default function EditMode({ layout }: { layout: Layout }) {
  useEffect(() => {
    let stop: (() => void) | undefined;
    const check = () => {
      if (!stop && wantsEdit()) {
        const root = document.querySelector<HTMLElement>(".bday");
        if (root) stop = startEditor(root, layout, "/thebirthday/save-layout");
      }
    };
    check();
    addEventListener("hashchange", check);
    return () => {
      removeEventListener("hashchange", check);
      stop?.();
    };
  }, [layout]);
  return null;
}
