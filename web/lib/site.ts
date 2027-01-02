/** The site's own address and where people can write to us. Change them here only. */
export const SITE = process.env.NEXT_PUBLIC_SITE ?? "https://shubh-lifafa.pages.dev";
export const EMAIL = "adityaaadesign@gmail.com";
export const writeTo = (about: string) => `mailto:${EMAIL}?subject=${encodeURIComponent("Shubh Lifafa: " + about)}`;
