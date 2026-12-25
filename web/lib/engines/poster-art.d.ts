export type Look = "pond" | "garden" | "arches" | "gold";
export type Tongue = "both" | "en" | "hi";
export type PosterWords = { one: string; two: string; hin: string; date: string; lang: Tongue; names?: Tongue; line: string; photo: string | null; qrMode: "plain" | "flower" | "open" };
export const ShagunPoster: {
  names: Record<Look, string>;
  copy: Record<"en" | "hi", { ask: string; fine: string }>;
  sample: PosterWords;
  /** Put this link into every poster's QR. */
  carry(link: string): void;
  qr(look: Look, mode?: string, patch?: string): string;
  draw(look: Look, words: PosterWords): string;
};
