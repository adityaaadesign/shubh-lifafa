import type { Gift } from "../gifts";
export const ShagunXlsx: { build(gifts: Gift[], about: { names: string; date: string; goal: { name: string; amount: number } | null | undefined; today: string }): Uint8Array<ArrayBuffer> };
