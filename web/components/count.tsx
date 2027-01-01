"use client";
import { useEffect } from "react";
import { count, type Counted } from "@/lib/count";

/** Counts that this page was opened. Shows nothing. */
export function Count({ what }: { what: Counted }) { useEffect(() => count(what), [what]); return null; }
