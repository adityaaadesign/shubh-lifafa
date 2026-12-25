import { defineConfig } from "vitest/config";
export default defineConfig({ resolve: { alias: { "@": import.meta.dirname } }, test: { environment: "jsdom", environmentOptions: { jsdom: { url: "https://shubh-lifafa.vercel.app/ledger" } } } });
