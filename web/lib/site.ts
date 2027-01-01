/** The site's own address and where people can write to us. Change them here only. */
export const SITE = "https://shubh-lifafa.vercel.app";
export const EMAIL = "adityaaadesign@gmail.com";
export const writeTo = (about: string) => `mailto:${EMAIL}?subject=${encodeURIComponent("Shubh Lifafa: " + about)}`;
