import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  // base relatif: supaya file build tetap jalan di alamat
  // https://<user>.github.io/<nama-repo>/ tanpa perlu diedit manual
  base: "./",
});
