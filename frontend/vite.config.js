import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";

const apiTarget = process.env.API_PROXY_TARGET || "http://localhost:3030";

export default defineConfig({
  plugins: [vue()],
  server: {
    host: "0.0.0.0",
    port: 3000,
    proxy: {
      "/admin": apiTarget,
      "/books": apiTarget,
      "/categories": apiTarget,
      "/demo": apiTarget,
      "/order": apiTarget,
      "/user": apiTarget,
    },
  },
});
