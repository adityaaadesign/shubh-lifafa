import type { Metadata } from "next";
import { Maker } from "@/components/poster/maker";

export const metadata: Metadata = { title: "Your poster: Shubh Lifafa" };

export default function Page() { return <Maker />; }
