// Production entry point for Hostinger (configured entry file: server.js).
// Hostinger runs Node.js 22, which can't load server.ts directly, so register
// the tsx loader and then import the real TypeScript server.
import { register } from "tsx/esm/api";

register();
await import("./server.ts");
