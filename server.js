// Production entry point for Hostinger (configured entry file: server.js).
// Hostinger runs Node.js 22, which can't load server.ts directly, so register
// the tsx loader and then import the real TypeScript server.
// No top-level await: Hostinger's launcher loads this file with require().
import { register } from "tsx/esm/api";

register();
import("./server.ts").catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
