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
  "bar xizmatlari", "192.168.88.110", "toggleSelected", "YO‘LAK", "vipBonuses", "selectedPcPanel", "renderSelectedPcPanel", "setSelectedPower", "setPcPower", "groupStartPayAfter", "TO‘LANADIGAN JAMI", "Mijoz kelgan vaqt", "PC '+p.num+'"
];
for (const token of required) {
  if (!html.includes(token)) throw new Error("Missing required demo feature/invariant: " + token);
}


if (html.includes('data-page="pcs"') || html.includes('id="page-pcs"')) {
  throw new Error("Standalone computer-map page must be removed; the map belongs on the dashboard");
}
if (!html.includes('id="overviewMap"') || !html.includes('id="selectedPcPanel"')) {
  throw new Error("Dashboard must contain the PC map and selected-PC control panel");
}
if (!html.includes('.pc.busy{background:#a97808;border-color:#ffd34e')) {
  throw new Error("Active-session PC cards must be highlighted yellow");
}
if (html.includes("<b>#'+p.num+'</b>")) {
  throw new Error("PC card labels must use PC, not #");
}


if (!html.includes('.pcrow .pc{min-height:68px') || !html.includes('.minigrid .pc{min-height:64px')) {
  throw new Error("PC map tiles must use the restored larger size");
}
if (!html.includes('#zoneSummary .stat{min-height:112px') || !html.includes('id="zoneSummary"')) {
  throw new Error("Large zone summary cards must be visible on the dashboard");
}
if (!script.includes('list.slice(row*10,row*10+5)') || !script.includes('list.slice(row*10+5,row*10+10)')) {
  throw new Error("Main Zone must retain five PCs on each side of the central aisle");
}
if (!script.includes('zones.slice(1).map(z=>zoneBlock(z,true))')) {
  throw new Error("Pro, Top and Elite zone panels must remain visible beside Main Zone");
}


for (const token of [
  "#page-sessions .panel,#page-customers .panel",
  "#page-sessions th,#page-customers th",
  "#page-sessions td,#page-customers td",
  "#page-customers #customerSearch",
  "Restore the brighter, roomier first-demo treatment"
]) {
  if (!html.includes(token)) throw new Error("Missing restored sessions/customers visual treatment: " + token);
}

for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket", "pcMac", "Wake-on-LAN"]) {
  if (script.includes(forbidden)) throw new Error("Demo must not contain network/legacy MAC control: " + forbidden);
}

const mainPcIds = [...script.matchAll(/num:i\+1/g)];
if (!script.includes('i<40?"main":i<50?"pro":i<60?"top":"elite"')) {
  throw new Error("The approved 40/10/10/4 zone allocation is missing");
}

console.log("Admin demo validation passed: JavaScript parses; 64 PCs, zone allocation, session modes, group controls, customers, bookings, bar, hourly finance and manual-IP-only safeguards are present; no network calls or MAC controls detected.");
