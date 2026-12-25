"use client";
import { useLayoutEffect, useRef } from "react";
import { asMoney } from "@/lib/money";

type Props = Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> & { value: string; onValue(v: string): void; most?: number; input?: React.Ref<HTMLInputElement> };

/** Rupees with Indian commas while you type. The cursor stays where it was, and a dot is a dot: ₹1,500.50 never turns into ₹1,50,050. */
export function MoneyInput({ value, onValue, most = 9, input, ...rest }: Props) {
  const own = useRef<HTMLInputElement | null>(null), right = useRef<number | null>(null); // how many digits sit to the right of the cursor
  useLayoutEffect(() => {
    const el = own.current; if (!el || right.current === null) return; let n = right.current, at = el.value.length; right.current = null;
    while (n > 0 && at > 0) if (/[\d.]/.test(el.value[--at])) n--;
    if (el.value[at - 1] === ",") at--; // so Backspace can pass a comma
    el.setSelectionRange(at, at);
  });
  const both = (el: HTMLInputElement | null) => { own.current = el; if (typeof input === "function") input(el); else if (input) input.current = el; };
  return <input inputMode="decimal" autoComplete="off" {...rest} ref={both} value={value} onChange={e => { const el = e.target; right.current = el.value.slice(el.selectionStart ?? el.value.length).replace(/[^\d.]/g, "").length; onValue(asMoney(el.value, most)); }} />;
}
