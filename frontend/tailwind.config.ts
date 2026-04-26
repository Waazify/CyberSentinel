import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  darkMode: "class",
  theme: {
    extend: {
      colors: {
        background: "#09090b",
      },
      typography: {
        DEFAULT: {
          css: {
            "--tw-prose-body": "#d4d4d8",
            "--tw-prose-headings": "#ffffff",
            "--tw-prose-lead": "#a1a1aa",
            "--tw-prose-links": "#22d3ee",
            "--tw-prose-bold": "#ffffff",
            "--tw-prose-counters": "#71717a",
            "--tw-prose-bullets": "#71717a",
            "--tw-prose-hr": "#3f3f46",
            "--tw-prose-quotes": "#a1a1aa",
            "--tw-prose-quote-borders": "#22d3ee",
            "--tw-prose-captions": "#71717a",
            "--tw-prose-code": "#67e8f9",
            "--tw-prose-pre-code": "#86efac",
            "--tw-prose-pre-bg": "#18181b",
            "--tw-prose-th-borders": "#3f3f46",
            "--tw-prose-td-borders": "#27272a",
          },
        },
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
