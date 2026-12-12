import path from "node:path";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import { defineConfig, loadEnv, type Plugin } from "vite";

function googleVerificationPlugin(token: string): Plugin {
  return {
    name: "orbitai-google-site-verification",
    transformIndexHtml(html) {
      const cleanToken = token.trim();
      if (!cleanToken) return html;
      const escaped = cleanToken.replace(/"/g, "&quot;");
      return html.replace(
        "</head>",
        `    <meta name="google-site-verification" content="${escaped}" />\n  </head>`
      );
    },
  };
}

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), "");
  const gscToken = env.VITE_GOOGLE_SITE_VERIFICATION ?? "";

  return {
    plugins: [react(), tailwindcss(), googleVerificationPlugin(gscToken)],
    resolve: {
      alias: {
        "@": path.resolve(import.meta.dirname, "./src"),
      },
    },
    build: {
      outDir: "dist/client",
      emptyOutDir: true,
    },
  };
});
