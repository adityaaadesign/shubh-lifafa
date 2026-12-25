"use client";
import { Toaster } from "sonner";

/** The one line that says what just happened, with the way back. */
export function Notes() {
  return <Toaster position="bottom-center" visibleToasts={1} duration={7000} offset={28} mobileOffset={{ bottom: "calc(env(safe-area-inset-bottom, 0px) + 92px)", left: 16, right: 16 }}
    toastOptions={{ unstyled: true, classNames: { toast: "note", content: "note-words", actionButton: "note-undo" } }} />;
}
