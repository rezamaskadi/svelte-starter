import autoAdapter from "@sveltejs/adapter-auto";
import nodeAdapter from "@sveltejs/adapter-node";
// import vercelAdapter from '@sveltejs/adapter-vercel';
import { vitePreprocess } from "@sveltejs/vite-plugin-svelte";

/** @type {import('@sveltejs/kit').Config} */
const config = {
  // Consult https://svelte.dev/docs/kit/integrations
  // for more information about preprocessors
  preprocess: vitePreprocess(),
  kit: {
    // adapter: vercelAdapter(),
    adapter:
      process.env.NODE_ENV === "production" ? nodeAdapter() : autoAdapter(),
    alias: { "@/*": "./path/to/lib/*" },
  },
};

export default config;
