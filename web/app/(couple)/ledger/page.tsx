import type { Metadata } from "next";
import { ShagunList } from "@/components/list/shagun-list";

export const metadata: Metadata = { title: "Your shagun: Shubh Lifafa" };

export default function Page() { return <ShagunList />; }
