import { Mukta, Rozha_One, Tiro_Devanagari_Hindi } from "next/font/google";

const mukta = Mukta({ weight: ["400", "500", "600", "700"], subsets: ["latin", "devanagari"], variable: "--f-mukta", preload: false, display: "swap" });
const rozha = Rozha_One({ weight: "400", subsets: ["latin", "devanagari"], variable: "--f-rozha", display: "swap" });
const tiro = Tiro_Devanagari_Hindi({ weight: "400", style: ["normal", "italic"], subsets: ["latin", "devanagari"], variable: "--f-tiro", preload: false, display: "swap" });

export const fonts = `${mukta.variable} ${rozha.variable} ${tiro.variable}`;
