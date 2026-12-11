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

const required = [
  "length:64", "Main Zone", "Pro Zone", "Top Zone", "Elite Zone",
  "Pay After Play", "POWER_ON_QUEUED", "groupStart", "groupStop",
  "newCustomer", "customerDetail", "newBooking", "newProduct",
  "renderFinance", "saveTariffs", "saveBonuses", "IP manzillar",
  "MAC maydoni olib tashlangan", "sessionRows", "closedRows",
  "bar xizmatlari", "192.168.88.110", "toggleSelected", "YO‘LAK", "vipBonuses"
];
for (const token of required) {
  if (!html.includes(token)) throw new Error("Missing required demo feature/invariant: " + token);
}

for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket", "pcMac", "Wake-on-LAN"]) {
  if (script.includes(forbidden)) throw new Error("Demo must not contain network/legacy MAC control: " + forbidden);
}

const mainPcIds = [...script.matchAll(/num:i\+1/g)];
if (!script.includes('i<40?"main":i<50?"pro":i<60?"top":"elite"')) {
  throw new Error("The approved 40/10/10/4 zone allocation is missing");
}

console.log("Admin demo validation passed: JavaScript parses; 64 PCs, zone allocation, session modes, group controls, customers, bookings, bar, hourly finance and manual-IP-only safeguards are present; no network calls or MAC controls detected.");
