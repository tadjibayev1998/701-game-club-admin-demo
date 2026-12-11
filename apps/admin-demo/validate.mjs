import { readFileSync } from "node:fs";

const html = readFileSync(new URL("./index.html", import.meta.url), "utf8");
const openTag = "<script>";
const closeTag = "</script>";
const start = html.indexOf(openTag);
const end = html.indexOf(closeTag, start + openTag.length);

if (start < 0 || end < 0 || html.indexOf(openTag, start + openTag.length) >= 0) {
  throw new Error("Expected exactly one inline script in index.html");
}

const script = html.slice(start + openTag.length, end);
new Function(script);

for (const required of ["length:64", "192.168.88.110", "192.168.88.1", "O‘zgartirilmaydi", "Qo‘lda"]) {
  if (!html.includes(required)) throw new Error("Missing required demo invariant: " + required);
}

for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket"]) {
  if (script.includes(forbidden)) throw new Error("Demo must not make network calls: " + forbidden);
}

console.log("Admin demo validation passed: inline JavaScript parses; 64-PC and manual-IP safeguards are present; no network calls detected.");
