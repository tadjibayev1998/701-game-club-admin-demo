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
  "Seans rejimi", "Pullik ochish", "Pay After Play", "startMode", "startAmount", "paidAmount", "toggleStartMode", "POWER_ON_QUEUED", "openStartDialog", "confirmStartSelected",
  "id=\"cashierShiftBarIncome\"", "id=\"cashierShiftBarSplit\"", "id=\"cashierShiftPcTopupSplit\"", "PC seanslari + balans to‘ldirish", "Bar savdosi tushumi", "Smenani yopishni tasdiqlaysizmi?", "function requireOpenCashierShift(operation)", "function shiftTypeTotals(shift,type)", "Avval smenani boshlang", "function closeCashierShift()", "PC seanslari — Naqd:", "Balans to‘ldirish — Naqd:", "Bar — Naqd:", "Jami — Naqd:", "x.shiftId=paidShift.id", "function addTime(n)", "function confirmAddTime(n)", "function transferSession(n)", "function confirmTransferSession(from)", "sessionSegmentElapsed(s)", "prepaidCollected", "timeAddedMinutes", "SEANS_BOSHQA_PC_GA_O‘TKAZILDI", "newCustomer", "customerDetail", "newBooking", "newProduct", "id=\"page-bar\"", "barProductCount", "barHistoryRows", "function barSalesSummary(date)", "function saveProductEdit(id)",
  "customerCrmStats", "customerTopRows", "function customerStats(c)",
  "function customerTopupTotal(c,amount)", "if(amount<30000)return amount", "vipBonuses[amount]", "30000:36000", "100000:140000", "200000:300000", "function openQuickCustomerTopup()", "function searchQuickCustomerTopup()", "quickTopSearch", "quickTopResults", "c.login||\"\").toLowerCase().includes(q)", "Mijoz balansini to‘ldirish", "function openCustomerTopup(id)", "function confirmCustomerTopup(id)", "Balansni to‘ldirish", "Ichki admin qaydlari", "function toggleCustomerVip(id)", "function toggleCustomerStatus(id)", "function saveCustomerEdit(id)", "function addCustomerNote(id)", "walletTransactions", "adminEvents", "Mijozlar CRM", "function openBarPicker(n)", "function renderBarPicker()", "function confirmBarCart()", "function addBarCartItem(id)", "barSalesLedger.push(sale)", "ledgerId", "s.services.push({...sale})", "bar-product-grid", "prodImage",
  "renderFinance", "saveTariffs", "saveBonuses", "IP manzillar",
  "IP va MAC manzillar", "pcNetworkDefaults", "savePcNetwork", "sessionRows", "closedRows",
  "function barServiceSelected()", 'function addTime(n){let s=sessions.find(x=>x.pc===n);if(!s||!Number.isFinite(s.paidAmount)||s.sessionMode==="daypromo"||s.promoFree)', "Vaqt qo‘shish", "Seansni yopish",
  "bar xizmatlari", "192.168.88.110", "toggleSelected", "YO‘LAK", "vipBonuses", "selectedPcPanel", "renderSelectedPcPanel", "setSelectedPower", "setPcPower", "TO‘LANADIGAN JAMI", "Mijoz kelgan vaqt", "PC '+p.num+'"
];
for (const token of required) {
  if (!html.includes(token)) throw new Error("Missing required demo feature/invariant: " + token);
}


const quickTopupStart = script.indexOf("function openQuickCustomerTopup()");
const quickTopupEnd = script.indexOf("function openCustomerTopup(id)", quickTopupStart);
const quickTopupSource = script.slice(quickTopupStart, quickTopupEnd);
if (!quickTopupSource.includes('if(!q){list.innerHTML="";return}') || !quickTopupSource.includes('openCustomerTopup(id)') || quickTopupSource.includes("Davom etish") || quickTopupSource.includes("continueQuickCustomerTopup")) {
  throw new Error("Quick top-up must show no customer list before login search and open the top-up form immediately when a result is selected");
}

if (html.includes('data-page="pcs"') || html.includes('id="page-pcs"')) {
  throw new Error("Standalone computer-map page must be removed; the map belongs on the dashboard");
}
if (!html.includes('id="overviewMap"') || !html.includes('id="selectedPcPanel"')) {
  throw new Error("Dashboard must contain the PC map and selected-PC control panel");
}

if (!html.includes('id="editMacValue"') || !script.includes('function validMac(mac)') || !script.includes('(savedMac||def[1]).toUpperCase().replace(/:/g,"-")') || !script.includes('localStorage.setItem("701_demo_pc_network"')) {
  throw new Error("PC network details must include editable MAC addresses and persist changes locally");
}

if (!script.includes('savedIp=typeof saved.ip==="string"?saved.ip.trim():""') || !script.includes('(savedMac||def[1]).toUpperCase().replace(/:/g,"-")')) {
  throw new Error("Blank legacy browser values must fall back to the 64 built-in IP/MAC defaults");
}
const renderIpSource = script.slice(script.indexOf("function renderIp("), script.indexOf("function editIp("));
if (!script.includes('function renderIp(){') || !script.includes("rows.innerHTML=pcs.map(p=>") || !script.includes("p.mac+'</code></td>")) {
  if (!renderIpSource.includes(token)) throw new Error("IP/MAC table must repair blank values and render all PC rows: " + token);
}
if (!script.includes('if(n==="network")renderIp()')) throw new Error("Opening the IP/MAC page must explicitly refresh its table");
if (!html.includes('<th>MAC manzil</th>') || !html.includes('64 / 64 kiritilgan') || !html.includes('192.168.88.101|08-BF-B8-3A-71-F0')) {
  throw new Error("IP/MAC page must render all imported client-PC network information");
}

const networkHtmlStart = html.indexOf('<section class="page" id="page-network">');
const networkHtmlEnd = html.indexOf('</section>', networkHtmlStart);
const networkHtml = html.slice(networkHtmlStart, networkHtmlEnd);
const staticRows = (networkHtml.match(/<tr><td><b>PC #/g) || []).length;
if (staticRows !== 64 || !networkHtml.includes('<tbody id="ipRows">')) {
  throw new Error("IP/MAC page must contain 64 visible initial rows before JavaScript rendering");
}
const networkDefaults = script.slice(script.indexOf("const pcNetworkDefaults=["), script.indexOf("const savedPcNetwork="));
const networkRecords = [...networkDefaults.matchAll(/"192\.168\.88\.[0-9]+\|[0-9A-F]{2}(?:-[0-9A-F]{2}){5}"/g)];
if (networkRecords.length !== 64) throw new Error("Exactly 64 IP/MAC records must be preloaded");
if (!networkDefaults.includes('"192.168.88.101|08-BF-B8-3A-71-F0"') || !networkDefaults.includes('"192.168.88.2|08-BF-B8-3A-71-FB"') || !networkDefaults.includes('"192.168.88.64|B0-82-E2-A0-1F-BF"')) {
  throw new Error("PC 1, PC 2 and PC 64 IP/MAC mappings must match the supplied ARP list");
}
if (!script.includes('function renderIp(){') || !script.includes("rows.innerHTML=pcs.map(p=>") || !script.includes("p.mac+'</code></td>")) {
  throw new Error("IP list must display each PC MAC address");
}

const remoteControlsPos = html.indexOf('class="actions remote-controls"');
const startButtonPos = html.indexOf('onclick="openStartDialog()">Start</button>');
const stopButtonPos = html.indexOf('onclick="stopSelectedSessions()">Stop</button>');
if (remoteControlsPos < 0 || startButtonPos < 0 || stopButtonPos < 0 || !(remoteControlsPos < startButtonPos && remoteControlsPos < stopButtonPos)) {
  throw new Error("Remote screen/control buttons must be in a separate row above Start and Stop");
}
if (!html.includes("openRemoteSupport('view')") || !html.includes("openRemoteSupport('control')")) {
  throw new Error("Dashboard must expose both screen viewing and remote control actions");
}
const remoteFn = script.slice(script.indexOf("function openRemoteSupport("), script.indexOf("function renderSelectedPcPanel("));
for (const token of ["selected.length!==1", "x=>x.selected", "701 Client Agent", "DEMO"]) {
  if (!remoteFn.includes(token)) throw new Error("Remote support demo safeguard/selection check missing: " + token);
}
const zonePos = html.indexOf('id="zoneSummary"');
const selectedPos = html.indexOf('id="selectedPcPanel"');
const computerStatusPos = html.indexOf('<h2>Kompyuterlar holati</h2>');
if (!(zonePos < selectedPos && selectedPos < computerStatusPos)) {
  throw new Error("Selected PC details must sit between zone status and computer status");
}
const detailFn = script.slice(script.indexOf("function renderSelectedPcPanel("), script.indexOf("function openPcActions("));
if (detailFn.includes("addServiceToSession") || detailFn.includes("setPcPower") || detailFn.includes("setSelectedPower")) {
  throw new Error("PC detail panel must not contain bar or power controls");
}
if (!detailFn.includes('Number.isFinite(s.paidAmount)&&s.sessionMode!==\"daypromo\"&&!s.promoFree?\'<button class="btn primary" onclick="addTime(')) {
  throw new Error("Time extension must only appear for prepaid sessions");
}
if (!html.includes('onclick="barServiceSelected()">Bar xizmati</button>')) {
  throw new Error("Bar service action must be placed after the dashboard Start/Stop/power controls");
}
if (!html.includes('.pc.busy{background:#a97808;border-color:#ffd34e')) {
  throw new Error("Active-session PC cards must be highlighted yellow");
}
if (html.includes("<b>#'+p.num+'</b>")) {
  throw new Error("PC card labels must use PC, not #");
}

if (!script.includes('selected?" selected":""') || !script.includes("function pcClick(n){let p=pcs[n-1];p.selected=!p.selected;activePc=p.selected?n:(pcs.find(x=>x.selected)?.num||null);renderMap()}")) {
  throw new Error("Clicking the PC card itself must toggle its selected state");
}
const pcCardSource = script.slice(script.indexOf("function pcCard("), script.indexOf("function zoneBlock("));
if (pcCardSource.includes("checkbox")) {
  throw new Error("PC selection must not depend on a small checkbox");
}
if (!script.includes('pcs[n-1].selected=false') || !script.includes('p.selected=false});')) {
  throw new Error("Closing a session must clear the selected marker consistently");
}
if (!script.includes('pcs[n-1].selected=false') || !script.includes('p.selected=false});')) {
  throw new Error("Closing a session must clear the selected marker consistently");
}


if (!html.includes('.map-image-stage{position:relative') || !html.includes('.map-hotspot{position:absolute') || !html.includes('.map-image-viewport{width:100%;overflow-x:auto')) {
  throw new Error("Original floor image must have a responsive, positioned interactive hotspot layer");
}
if (!html.includes('#zoneSummary .stat{min-height:112px') || !html.includes('id="zoneSummary"')) {
  throw new Error("Large zone summary cards must be visible on the dashboard");
}
if (!script.includes('const clubMapImageUrl="https://d2ol7oe51mr4n9.cloudfront.net/user_3HvB8drJhdpfvqkurAalJNYfZL9/fdb0b7a7-638f-4996-bcba-e00f401009fb.webp"')) {
  throw new Error("The supplied 701 Game Club 3D image must be the active map background");
}
if (!script.includes('function mapHotspotMarkup(point)') || !script.includes('onclick="pcClick(') || !script.includes('clubMapHotspots.map(mapHotspotMarkup)')) {
  throw new Error("Every visual PC marker must invoke the existing PC selection/control flow");
}
const hotspotsMatch=script.match(/const clubMapHotspots=(\[[\s\S]*?\]);/);
if(!hotspotsMatch)throw new Error("Interactive PC hotspot coordinates are missing");
const hotspots=new Function("return "+hotspotsMatch[1])();
const placed=hotspots.map(p=>p[0]).sort((a,b)=>a-b);
if(placed.length!==64||placed.some((n,i)=>n!==i+1))throw new Error("The image map must contain each PC 1–64 exactly once");
const hotspotByNumber=new Map(hotspots.map(p=>[p[0],p]));
const near=(a,b)=>Math.abs(a-b)<0.02;
const coordinateChecks=[
  [1,31.7,69.8],[2,31.7,64.4],[3,31.7,59.0],[4,31.7,54.5],[5,31.7,49.3],
  [10,38.4,69.8],[9,38.4,64.4],[8,38.4,59.0],[7,38.4,54.5],[6,38.4,49.3],
  [11,46.3,69.8],[12,46.3,64.4],[13,46.3,59.0],[14,46.3,54.5],[15,46.3,49.3],
  [20,53.0,69.8],[19,53.0,64.4],[18,53.0,59.0],[17,53.0,54.5],[16,53.0,49.3],
  [21,61.2,69.8],[22,61.2,64.4],[23,61.2,59.0],[24,61.2,54.5],[25,61.2,49.3],
  [30,68.4,69.8],[29,68.4,64.4],[28,68.4,59.0],[27,68.4,54.5],[26,68.4,49.3],
  [31,78.8,69.8],[32,78.8,64.4],[33,78.8,59.0],[34,78.8,54.5],[35,78.8,49.3],
  [40,85.7,69.8],[39,85.7,64.4],[38,85.7,59.0],[37,85.7,54.5],[36,85.7,49.3],
  [45,13.4,7.2],[44,13.4,12.1],[43,13.4,16.8],[42,13.4,21.7],[41,13.4,26.4],
  [50,58.2,7.2],[49,58.2,12.1],[48,58.2,16.8],[47,58.2,21.7],[46,58.2,26.4],
  [64,30.5,12.1],[63,34.3,12.1],[62,38.3,12.1],[61,42.2,12.1],
  [51,69.5,10.5],[52,69.5,15.4],[53,69.5,20.2],[54,69.5,25.1],[55,69.5,30.0],
  [56,84.1,10.5],[57,84.1,15.4],[58,84.1,20.2],[59,84.1,25.1],[60,84.1,30.0]
];
for(const [n,x,y] of coordinateChecks){const p=hotspotByNumber.get(n);if(!p||!near(p[1],x)||!near(p[2],y))throw new Error("PC #"+n+" hotspot must align with its number plate on the supplied image");}
if(!script.includes('e8d10522-ba53-43d4-b409-206b991eace5.png'))throw new Error("New generated 701 Game Club map image is not installed");
if(!html.includes('width:3.7%;height:5.4%;min-width:25px;min-height:23px;'))throw new Error("PC hotspot hit areas must retain the original larger size and stay centered on the number plates");
const expectedUpper=[41,42,43,44,45,46,47,48,49,50,51,52,53,54,55,56,57,58,59,60,61,62,63,64];
if(expectedUpper.some(n=>!placed.includes(n)))throw new Error("Pro, Elite and Top room PC numbers are missing from the image map");
for(const token of ['.map-hotspot.busy{','.map-hotspot.offline{','.map-hotspot.selected{','function pcClick(n)','function renderSelectedPcPanel()']) {
  if(!html.includes(token)&&!script.includes(token))throw new Error("Interactive map status/control behavior missing: "+token);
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

const powerStart = script.indexOf("function applyPcPower(");
const powerEnd = script.indexOf("function renderSelectedPcPanel(", powerStart);
const powerSource = script.slice(powerStart, powerEnd);
if (html.includes('class="power-state"') || html.includes('class="power-dot"') || !html.includes('.pc.powered-on{border-color:#35d08a') || !html.includes('.pc.powered-off{border-color:#d94b55')) throw new Error("PC power state must be indicated by card color only, without ON/OFF text");
for (const token of ['p.state="offline"', 'if(p.state==="offline")p.state="free"', 'pcs.forEach(p=>p.selected=false)', 'pcs.forEach(x=>x.selected=false)', 'activePc=null', 'function setSelectedPower(on)', 'function setPcPower(n,on)']) {
  if (!powerSource.includes(token)) throw new Error("PC power state/selection behavior missing: " + token);
}
if (!powerSource.includes("if(!on&&sessions.some(s=>s.pc===p.num))return false") || !powerSource.includes("closeModal();renderAll()")) {
  throw new Error("Power-off must be blocked while a PC has an active session");
}

for (const forbidden of ["fetch(", "XMLHttpRequest", "WebSocket"]) {
  if (script.includes(forbidden)) throw new Error("Demo must not contain network/legacy MAC control: " + forbidden);
}

const mainPcIds = [...script.matchAll(/num:i\+1/g)];
if (!script.includes('i<40?"main":i<50?"pro":i<60?"top":"elite"')) {
  throw new Error("The approved 40/10/10/4 zone allocation is missing");
}

for (const token of ['onclick="openStartDialog()"', 'onclick="stopSelectedSessions()">Stop</button>', 'onclick="setSelectedPower(true)">Yoqish</button>', 'onclick="setSelectedPower(false)">O‘chirish</button>', 'id="startAmount"', 'id="startMode"', 'Seansni boshlash']) {
  if (!html.includes(token)) throw new Error("Missing dashboard Start/Stop/power control: " + token);
}
for (const token of ["function stopSelectedSessions()", "function confirmStopSelected()"]) {
  if (!script.includes(token)) throw new Error("Missing selected-session Stop workflow: " + token);
}
for (const forbidden of ["Barchasini belgilash", "Guruhlab seans boshlash", "Guruhlab Pay After Play", "Guruhlab seansni yopish", "Belgilashni bekor qilish", "PC’larni yoqish", "PC’larni o‘chirish"]) {
  if (html.includes(forbidden)) throw new Error("Obsolete dashboard control remains: " + forbidden);
}

// Bar service confirmation clears the PC selection marker after the order is attached.
if (!script.includes('pcs[servedPc-1].selected=false') || !script.includes('if(activePc===servedPc)activePc=null')) {
  throw new Error("Confirmed bar service must clear the served PC selection marker");
}
const groupStopStart = script.indexOf("function stopSelectedSessions()");
const groupStopEnd = script.indexOf("function confirmStopSelected()", groupStopStart);
const groupStopSource = script.slice(groupStopStart, groupStopEnd);
for (const token of ['x.session.services.map(z=>\'<div class="bar-charge-row">BAR · \'+z.name+\' ×\'+z.qty+\' <b>\'+fmt(z.total)+\'</b></div>\').join(\'\')', '"Bar xizmati yo‘q"', 'fmt(x.fee)', 'customerInfoMarkup(x.session)', 'bar-charge-row']) {
  if (!groupStopSource.includes(token)) throw new Error("Group Stop must show each PC's itemized bar services and split session/bar totals");
}
for (const token of ['value="daypromo"', '40 000 so‘m (10:00–18:00)', 'promoAllowed=now.getHours()>=10&&now.getHours()<18', 'amount=40000', 'sessionMode:mode', 'new Date(now.getFullYear(),now.getMonth(),now.getDate(),18,0,0)', 's.sessionMode==="daypromo"', 's.sessionMode!=="daypromo"']) {
  if (!script.includes(token)) throw new Error("Missing daytime promotion session behavior: " + token);
}
if (!script.includes("function expireDayPromoSessions()") || !script.includes("DAY_PROMO_END demo") || !script.includes("expireDayPromoSessions();setInterval")) throw new Error("Daytime promo sessions must automatically end at 18:00");

const startDialogSource = script.slice(script.indexOf("function openStartDialog("), script.indexOf("function toggleStartMode("));
const papPos = startDialogSource.indexOf('<option value="pap">Pay After Play</option>');
const paidPos = startDialogSource.indexOf('<option value="paid">Pullik ochish</option>');
if (!(papPos >= 0 && papPos < paidPos)) throw new Error("Pay After Play must be the first session mode");
for (const token of ['eligible.length>=10?eligible[0].num:null', 'mode!=="daypromo"&&eligible.length>=10', 'promoFree:isBonus', 'function sessionCost(s){if(s.promoFree)return 0', '9+1 BONUS · 0 so‘m']) {
  if (!script.includes(token)) throw new Error("Missing 9+1 group promotion behavior: " + token);
}
if (!script.includes('!s.promoFree')) throw new Error("Free 9+1 PC must not allow paid time extension");

for (const token of ['function customerForSession(s)', 'function customerInfoMarkup(s)',  'customerId=null,customerName="Mehmon"', 'ID: #', 'Asosiy balans:', 'Bonus:', 'bar-charge-total', 'BAR XIZMATLARI JAMI']) { if (!html.includes(token) && !script.includes(token)) throw new Error("Missing customer/bar detail enhancement: " + token); }


const sessionsTableStart = html.indexOf('<section class="page" id="page-sessions">');
const sessionsTableEnd = html.indexOf('<section class="page"', sessionsTableStart + 20);
const sessionsPage = html.slice(sessionsTableStart, sessionsTableEnd);
if (sessionsPage.includes('<th>Kelgan vaqti</th>') || sessionsPage.includes('timeStr(s.arrived)')) {
  throw new Error("Sessions page must not display customer arrival time");
}
const renderSessionsStart = script.indexOf("function renderSessions()");
const renderSessionsEnd = script.indexOf("\\nfunction ", renderSessionsStart + 10);
const renderSessionsSource = script.slice(renderSessionsStart, renderSessionsEnd);
if (!sessionsPage.includes('<th>Seans ochilgan vaqt</th>') || !renderSessionsSource.includes('timeStr(s.started)')) {
  throw new Error("Sessions page must display the session start time");
}
if (renderSessionsSource.includes('timeStr(s.arrived)')) {
  throw new Error("Sessions page must not display customer arrival time");
}
const recentStart = script.indexOf('document.getElementById("recentSessions").innerHTML=');
const recentSource = script.slice(recentStart, recentStart + 2400);
for (const token of ['customerInfoMarkup(s)', 'zoneOf(pcs[s.pc-1].zone).name', 'timeStr(s.started)', 'sessionCost(s)', 's.services.map']) {
  if (!recentSource.includes(token)) throw new Error("Dashboard active sessions must show full details: " + token);
}
if (recentSource.includes('timeStr(s.arrived)')) throw new Error("Dashboard active sessions must not show arrival time");


const pcDetailsStart = script.indexOf("function renderSelectedPcPanel()");
const pcDetailsEnd = script.indexOf("\\nfunction ", pcDetailsStart + 10);
const pcDetailsSource = script.slice(pcDetailsStart, pcDetailsEnd);
if (pcDetailsSource.includes("timeStr(s.arrived)") || pcDetailsSource.includes("Kelgan / seans ochilgan")) {
  throw new Error("PC control panel must not display customer arrival time");
}
if (!pcDetailsSource.includes("timeStr(s.started)") || !pcDetailsSource.includes("Seans boshlangan vaqt")) {
  throw new Error("PC control panel must display only the session start time");
}
const recentBlockStart = script.indexOf('document.getElementById("recentSessions").innerHTML=');
const recentBlock = script.slice(recentBlockStart, recentBlockStart + 2200);
for (const token of ['PC #', 'customerInfoMarkup(s)', 'timeStr(s.started)', 'sessionCost(s)', 's.services.map', 'Bar jami:']) {
  if (!recentBlock.includes(token)) throw new Error("Dashboard active session card is missing " + token);
}
if (recentBlock.includes('bar-charge-row')) throw new Error("Dashboard bar service details should use compact styling");

const bookingPageStart = html.indexOf('<section class="page" id="page-bookings">');
const bookingPageEnd = html.indexOf('<section class="page"', bookingPageStart + 20);
const bookingPage = html.slice(bookingPageStart, bookingPageEnd);
for (const token of ['id="bookingDate"', 'id="bookingType"', 'id="bookingCustomerLogin"', 'id="bookingGuestName"', 'id="bookingPhone"', 'id="bookingZone"', 'id="bookingPcChoices"', 'id="bookingStart"', 'id="bookingRows"', '20 daqiqa', 'PC’lar band qilinmaydi']) {
  if (!html.includes(token)) throw new Error("Booking reminder form is missing: " + token);
}
for (const token of ['function saveBooking()', 'function searchBookingCustomers()', 'function selectBookingCustomer(id)', 'function bookingTypeChanged()', 'function updateBookingPcChoices()', 'function markBookingArrived(id)', 'function startBooked(id)', 'function syncBookingStates()', 'bookingActive=b=>b.status==="confirmed"||b.status==="arrived"', 'status:"confirmed"', 'b.status="missed"', '20*60000', 'selectedPcs[0]', 'pcs:selectedPcs', 'people:selectedPcs.length', 'customerType:type', 'phone', 'sessionMode:"pap"']) {
  if (!script.includes(token)) throw new Error("Booking reminder workflow invariant missing: " + token);
}
if (!script.includes('b.customerType==="guest"){startBooked(id);return}') || !script.includes('ID li mijoz PC oldida login va parolini o‘zi kiritib sessiyani boshlaydi')) throw new Error("Guest arrival must auto-start Pay After Play; registered customers must self-login at the PC");
if (!script.includes('if(b.customerType!=="guest")') || !script.includes('sessionMode:"pap"')) throw new Error("Only guest bookings may be started by the admin booking action, using Pay After Play");
if (!html.includes('Pay After Play boshlash') || !html.includes('Mijoz PC’da login/parol bilan o‘zi kiradi')) throw new Error("Booking actions must distinguish guest start from registered-customer self login");

if (!html.includes('<th>Sana</th>') || !html.includes('Kelish vaqti') || !html.includes('<th>Holat</th>')) throw new Error("Booking list must show date, arrival time, and status");
if (html.includes('id="bookingEnd"') || script.includes('bookingDateTime(b,b.end)') || script.includes('endAt')) throw new Error("Booking end time must be removed");
if (script.includes('startAt<bookingDateTime') || script.includes('endAt>bookingDateTime')) throw new Error("Reminder bookings must not block overlapping PC bookings");
if (script.includes('p.state=bookingForPc(p.num)?"reserved":"free"') || script.includes('p.state=reserved?"reserved":"free"')) throw new Error("Booking reminders must not reserve PCs");
if (!script.includes('if(!phone){toast("Telefon raqami majburiy")') || !script.includes('!/^\\+?[0-9 ()-]{7,20}$/.test(phone)')) throw new Error("Booking phone must be mandatory and validated");
if (!script.includes('guestName||"Mehmon"') || !script.includes('type==="guest"')) throw new Error("Guest name must remain optional and guest type must be stored");
if (!script.includes('b.status="started"') || !script.includes('targets=(b.pcs||[b.pc])')) throw new Error("A multi-PC reminder must support starting all selected PC sessions");
if (!html.includes('PC band qilinmaydi') || !html.includes('Bron eslatmalari')) throw new Error("Admin UI must clearly label bookings as reminders, not reservations");
for (const transition of ['b.status="started"', 'b.status="cancelled"', 'b.status="arrived"']) if (!script.includes(transition)) throw new Error("Booking lifecycle transition missing: "+transition);


if (!html.includes('id="customerFilter"') || !html.includes('id="customerSort"') || !html.includes('id="customerTopRows"')) throw new Error("Customer CRM filters and automatic ranking are required");
if (!script.includes('c.vip=!c.vip') || !script.includes('Admin VIP maqomini berdi') || !script.includes('VIP maqomi o‘zgarmadi')) throw new Error("VIP membership must be changed only by explicit admin action, not by top-up package");
if (!script.includes('c.status==="blocked"') || !script.includes('Bloklangan mijoz balansini to‘ldirib bo‘lmaydi')) throw new Error("Customer block status must prevent wallet top-ups");
if (script.includes("'<div class=\"row\"><span>Parol</span><b>'+c.pass")) throw new Error("Customer profile must never display the password");
if (!script.includes('customerId:x.customerId||customerForSession(x)?.id||null')) throw new Error("Closed sessions must retain customer identity for CRM statistics");


if (!script.includes("profileTopAmount") || !script.includes("profileTopMethod") || !script.includes("customerTopupTotal(c,amount)")) throw new Error("Customer profile top-up must include amount, payment method and automatic customer-tier bonus calculation");
if (!script.includes("walletTransactions.push") || !script.includes("Balans to‘ldirildi")) throw new Error("Customer profile top-up must write wallet and admin history");
if (!script.includes('if(!c||c.status==="blocked")')) throw new Error("Blocked customers must not receive top-ups from their profile");

const settingsPageStart=html.indexOf('<section class="page" id="page-settings">');
const settingsPageEnd=html.indexOf('</section>',settingsPageStart);
const settingsPage=html.slice(settingsPageStart,settingsPageEnd);
for(const token of ['id="newBonusAmount"','id="newBonusRegularTotal"','id="newBonusVipTotal"','onclick="addBonusTier()"' ,'id="bonusRows"']) if(!settingsPage.includes(token)) throw new Error("Editable bonus-package controls missing: "+token);
if(!settingsPage.includes("ushbu brauzer profilida saqlanadi") || !script.includes("30 000 so‘mdan kichik to‘lovlarda bonus berilmaydi.")) throw new Error("Settings storage scope and 30,000 minimum bonus threshold must be clear");
for(const token of ['function loadSavedTariffs()','function loadSavedBonusSettings()','localStorage.getItem("701_demo_tariffs")','localStorage.getItem("701_demo_bonus_settings")','localStorage.setItem("701_demo_tariffs"','localStorage.setItem("701_demo_bonus_settings"','function addBonusTier()','function deleteBonusTier(amount)','function collectBonusEditor()','function customerTopupOptions(c)']) if(!script.includes(token)) throw new Error("Persistent tariff/bonus package logic missing: "+token);
if(!script.includes('const loadedBonusSettings=loadSavedBonusSettings()') || !script.includes('tariffs=loadSavedTariffs()')) throw new Error("Saved tariff and bonus packages must load when the demo opens");
if(!script.includes('<select id="profileTopAmount">\'+customerTopupOptions(c)+\'</select>')) throw new Error("Customer top-up options must be generated from the current saved bonus packages");
if(!script.includes(">O‘chirish</button>") || !script.includes('onclick="deleteBonusTier(')) throw new Error("Bonus rows must provide a delete action");
const saveTariffFn=script.slice(script.indexOf("function saveTariffs()"),script.indexOf("function collectBonusEditor()"));
if(!saveTariffFn.includes('localStorage.setItem("701_demo_tariffs"') || !saveTariffFn.includes('tariffs=next')) throw new Error("Tariff edits must persist after save");
const bonusFn=script.slice(script.indexOf("function saveBonuses()"),script.indexOf("function syncBookingStates()"));
if(!script.includes('function persistBonusSettings(config){localStorage.setItem("701_demo_bonus_settings",JSON.stringify(config));bonuses=config.regular;vipBonuses=config.vip}')) throw new Error("Bonus settings must persist both regular and VIP maps");
for(const token of ['persistBonusSettings(config)','function addBonusTier()','function deleteBonusTier(amount)']) if(!bonusFn.includes(token)) throw new Error("Bonus package add/edit/delete persistence missing: "+token);
if(!script.includes('rate:moneyRate(p.zone)')) throw new Error("New sessions must snapshot the active zone tariff so existing sessions retain their original rate");
if(!script.includes('bonusAmount:bonus,payment:method,customerId:c.id') || !script.includes('bonusDelta:bonus')) throw new Error("Each top-up must preserve the actual bonus value in its historical transaction snapshot");


const topupStart = script.indexOf("function customerTopupTotal(c,amount)");
const topupEnd = script.indexOf("\\nfunction confirmCustomerTopup(", topupStart);
const topupSource = script.slice(topupStart, topupEnd);
if (!topupSource.includes("if(amount<30000)return amount") || !topupSource.includes("if(c.vip&&vipBonuses[amount])return vipBonuses[amount]") || !topupSource.includes("return bonuses[amount]||amount") || !html.includes("defaultVipBonuses={50000:70000,100000:140000,200000:300000}")) {
  throw new Error("VIP top-up bonuses must override the 50,000, 100,000 and 200,000 tiers (70,000; 140,000; 300,000)");
}


const barStart=html.indexOf('<section class="page" id="page-bar">');
const barEnd=html.indexOf('<section class="page"',barStart+20);
const barPage=html.slice(barStart,barEnd);
for(const token of ['id="barDate"','id="barRevenue"','id="barSoldCount"','id="barProfit"','id="barHistoryRows"','id="barReportsPanel"','id="barWarehousePanel"','id="warehouseList"']) if(!html.includes(token)) throw new Error("Bar must contain daily report and inline Warehouse: "+token);
if(html.includes("barTabReports")||html.includes("barTabWarehouse")||html.includes("function showBarTab(tab)")||/id="barWarehousePanel"[^>]*display:none/.test(html)) throw new Error("Warehouse must be visible inline, not hidden behind tabs");
const historyPos=barPage.indexOf('id="barHistoryRows"'),warehousePos=barPage.indexOf('id="barWarehousePanel"');if(historyPos<0||warehousePos<0||warehousePos<historyPos)throw new Error("Warehouse must appear below selected-day sales details");
for(const forbidden of ['id="page-warehouse"','data-page="warehouse"','warehouse:"Ombor"']) if(html.includes(forbidden)) throw new Error("Warehouse must not be a separate navigation page: "+forbidden);
for(const token of ['id="barProductCount"','id="barStockCount"','id="warehouseSku"','id="warehouseQty"','id="warehouseCost"','id="warehouseRetail"','id="warehouseList"']) if(!barPage.includes(token)) throw new Error("Warehouse inventory controls missing from Bar: "+token);
if(barPage.includes('id="productRows"')||barPage.includes('Mahsulotlar va ombor qoldig‘i')) throw new Error("Redundant product list panel must be removed above full warehouse stock");
const kassaStart=html.indexOf('<section class="page" id="page-cashier">');
const kassaEnd=html.indexOf('<section class="page"',kassaStart+20);
const kassaPage=html.slice(kassaStart,kassaEnd);
for(const token of ['id="cashCash"','id="cardCash"','id="barCash"','id="allCash"']) if(!kassaPage.includes(token)) throw new Error("Separate Kassa page missing cash summary: "+token);
for(const forbidden of ['id="topCustomer"','id="topAmount"','doTopup()','id="productRows"']) if(kassaPage.includes(forbidden)) throw new Error("Kassa page must not contain top-up or product-management controls: "+forbidden);
if(!html.includes('data-page="cashier"')||!script.includes('function renderCashier()')) throw new Error("Kassa navigation and summary rendering must remain separate from Bar");
if(!script.includes('function barSalesSummary(date)')||!script.includes('costPrice')||!script.includes('function saveProductEdit(id)')) throw new Error("Bar cost, sales and profit tracking missing");


const dailyBarStart=html.indexOf('<section class="page" id="page-bar">');
const dailyBarEnd=html.indexOf('<section class="page"',dailyBarStart+20);
const dailyBar=html.slice(dailyBarStart,dailyBarEnd);
for(const token of ['id="barDate"','id="barRevenue"','id="barProfit"','id="barSoldCount"','id="barHistoryRows"']) if(!dailyBar.includes(token)) throw new Error("Bar daily sales and profit report missing: "+token);
if(!script.includes('function barSalesSummary(date)')||!script.includes('dateKey(x.at)===date')||!script.includes('rows=[...barSalesLedger,...legacy]')) throw new Error("Bar report must filter the independent sales ledger by selected date");
if(!script.includes('costPrice:unitCost')||!script.includes('unitPrice,pc:servedPc')||!script.includes('barSalesLedger.push(sale)')||!script.includes('productId:p.id')) throw new Error("Each bar sale must preserve product ID and purchase/sale price snapshots in the independent ledger");
if(!script.includes('x.revenue-x.cost')||!script.includes('barProfit')||!script.includes('sale.costPrice=cost')||!script.includes('Number(product?.costPrice)||0')) throw new Error("Bar gross profit must be calculated from saved purchase cost and sales revenue");
if(!script.includes('costPrice<=0')||!script.includes('Kelgan (xarid) narxi')) throw new Error("New bar products must require a valid purchase cost");


// 9+1 bonus PC must be posted to the financial ledger at session close, without being treated as cash revenue.
const settlePromo=script.slice(script.indexOf("function settleSessionFinance"),script.indexOf("function recordFinanceAudit"));
for(const token of ['if(s.promoFree)','bonusKind:"9+1"','bonusAmount:bonusValue','payment:"Bonus"','customer:s.customer||"Mehmon"','amount:0']) if(!settlePromo.includes(token)) throw new Error("9+1 bonus session must create a zero-revenue, customer-attributed bonus ledger record: "+token);
if(!script.includes('x.bonusKind==="9+1"?"9+1 BONUS MIJOZ"')) throw new Error("Kassa must identify the 9+1 bonus customer operation");
if(!script.includes('x.bonusKind==="9+1"?"9+1 bonus mijoz"')) throw new Error("Finance operation history must identify the 9+1 bonus customer");
if(!script.includes('monthPromoBonuses=monthTx.filter(x=>x.bonusKind==="9+1"&&Number(x.bonusAmount)>0)') || !script.includes('monthTopupBonus=monthWallet.reduce') || !script.includes('monthPromoBonus=monthPromoBonuses.reduce') || !script.includes('bonusCount=monthWallet.length+monthPromoBonuses.length')) throw new Error("Monthly top-up and 9+1 bonus totals and count must be calculated separately");
if(!html.includes('<label>Balans to‘ldirish bonusi</label>') || !html.includes('<label>9+1 aksiya bonusi</label>')) throw new Error("Finance KPI must label monthly top-up and 9+1 bonuses separately");


if(!script.includes('allTimeTopupBonus=walletTransactions.filter(x=>Number(x.bonusDelta)>0).reduce') || !script.includes('allTimePromoBonus=transactions.filter(x=>x.bonusKind==="9+1"&&Number(x.bonusAmount)>0).reduce') || !script.includes('allTimeBonusGranted=allTimeTopupBonus+allTimePromoBonus')) throw new Error("Lifetime top-up and 9+1 bonus totals must be calculated separately");
if(!script.includes('document.getElementById("finTopupBonusAllTime").textContent=fmt(allTimeTopupBonus)') || !script.includes('document.getElementById("finPromoBonusAllTime").textContent=fmt(allTimePromoBonus)')) throw new Error("Separate lifetime bonus totals must render in Finance");
for(const token of ['monthTopupBonus=monthWallet.reduce','monthPromoBonus=monthPromoBonuses.reduce','allTimeTopupBonus=walletTransactions.filter','allTimePromoBonus=transactions.filter','finTopupBonusAllTime','finPromoBonusAllTime']) if(!script.includes(token) && !html.includes(token)) throw new Error("Separate top-up and 9+1 bonus calculation/rendering missing: "+token);
for(const token of ['id="finTopupBonusGranted"','id="finPromoBonusGranted"']) if(!html.includes(token)) throw new Error("Finance must show bonus categories separately: "+token);
const bonusControl=html.slice(html.indexOf("<h2>Bonus nazorati</h2>"),html.indexOf("<h2>Kassa solishtiruvi</h2>"));
if(bonusControl.includes("Balans to‘ldirish bonusi — tanlangan oy") || bonusControl.includes("9+1 aksiya bonusi — tanlangan oy") || bonusControl.includes("finTopupBonusMonth") || bonusControl.includes("finPromoBonusMonth")) throw new Error("Monthly bonus figures must not be duplicated in Bonus nazorati; they belong in the top Finance KPIs");
if(!html.includes('Balans to‘ldirish bonuslari — jami (barcha vaqt)') || !html.includes('9+1 aksiya bonuslari — jami (barcha vaqt)') || !html.includes('id="finTopupBonusAllTime"') || !html.includes('id="finPromoBonusAllTime"')) throw new Error("Finance must display lifetime top-up and 9+1 bonuses separately");
const financeStats=html.slice(html.indexOf('id="page-finance"'),html.indexOf('id="finDayPcSales"'));
if(!financeStats.includes('id="finRevenue"') || !financeStats.includes('id="finTopupBonusGranted"') || !financeStats.includes('id="finPromoBonusGranted"') || !financeStats.includes('id="finBarRevenue"') || !(financeStats.indexOf('id="finRevenue"') < financeStats.indexOf('id="finTopupBonusGranted"') && financeStats.indexOf('id="finTopupBonusGranted"') < financeStats.indexOf('id="finPromoBonusGranted"') && financeStats.indexOf('id="finPromoBonusGranted"') < financeStats.indexOf('id="finBarRevenue"'))) throw new Error("Finance KPI order must be PC revenue, granted bonuses, then Bar sales");

const shiftModal = html.slice(html.indexOf('id="cashierShiftModal"'), html.indexOf('<section class="page active"'));
for (const token of ['id="cashierShiftBarIncome"','id="cashierShiftBarSplit"','id="cashierShiftPcTopupSplit"','PC seanslari + balans to‘ldirish','Bar savdosi tushumi']) if (!shiftModal.includes(token)) throw new Error("Shift modal is missing live income breakdown: " + token);
const shiftClose = script.slice(script.indexOf("function closeCashierShift()"), script.indexOf("function openCashierShiftModal("));
if (shiftClose.includes("confirm(\"SMENA HISOBOTI") || !shiftClose.includes('confirm("Smenani yopishni tasdiqlaysizmi?")')) throw new Error("Shift close confirmation must be a simple confirmation; income breakdown belongs in the shift modal");
const shiftRender = script.slice(script.indexOf("function renderCashierShift()"), script.indexOf("function renderFinanceShiftReport("));
for (const token of ['shiftTypeTotals(shift,"session")','shiftTypeTotals(shift,"topup")','shiftTypeTotals(shift,"bar")','cashierShiftBarIncome','cashierShiftPcTopupSplit']) if (!shiftRender.includes(token)) throw new Error("Shift modal must update separate PC/top-up and Bar totals: " + token);
const transferFn=script.slice(script.indexOf("function transferSession(n)"),script.indexOf("function startSession(n,payAfter)"));
for(const token of ['function confirmTransferSession(from)','transferTargetPc','sessionSegmentElapsed(s)','s.elapsedBeforeTransfer','x.sessionStarted=now.toISOString()','target.state="busy"','pcs[from-1].state="free"','SEANS_BOSHQA_PC_GA_O‘TKAZILDI']) if(!transferFn.includes(token)) throw new Error("PC session transfer safeguard missing: "+token);
if(!transferFn.includes('p.state!=="reserved"') || !transferFn.includes('!sessions.some(x=>x.pc===p.num)')) throw new Error("Session transfer target must be a free, non-reserved PC");
const addTimeFn=script.slice(script.indexOf("function addTime(n)"),script.indexOf("function addServiceToSession(n)"));
for(const token of ['function confirmAddTime(n)','addTimeAmount','addTimePayment','Math.round(amount*60/rate)','s.paidAmount=Number(s.paidAmount)+amount','s.prepaidCollected=(Number(s.prepaidCollected)||0)+amount','amount,payment:pay','timeAddedMinutes:mins','Qo‘shiladigan summa (so‘m)']) if(!addTimeFn.includes(token)) throw new Error("Amount-based session time extension/accounting missing: "+token);
if(addTimeFn.includes('addTimeMinutes') || addTimeFn.includes('Math.ceil(mins*rate/60)')) throw new Error("Time extension UI must accept money amount, not minutes");
if(!script.includes('Number(fee)-(Number(s.prepaidCollected)||0)')) throw new Error("Already collected time-extension payments must not be counted twice at session close");
if(!script.includes('function sessionSegmentElapsed(s)') || !script.includes('(Number(s.elapsedBeforeTransfer)||0)+sessionSegmentElapsed(s)')) throw new Error("Elapsed time must remain cumulative after PC transfer");
const shiftGuards = [
  ['function startSession(n,payAfter)', 'requireOpenCashierShift("PC seansini boshlash")'],
  ['function startBooked(id)', 'requireOpenCashierShift("Bron orqali seans boshlash")'],
  ['function openStartDialog(n)', 'requireOpenCashierShift("PC seansini boshlash")'],
  ['function confirmStartSelected()', 'requireOpenCashierShift("PC seansini boshlash")'],
  ['function confirmClose(n)', 'requireOpenCashierShift("Seans to‘lovini qabul qilish")'],
  ['function confirmStopSelected()', 'requireOpenCashierShift("Seansni yakunlash")'],
  ['function openBarPicker(n)', 'requireOpenCashierShift("Bar mahsuloti sotish")'],
  ['function confirmBarCart()', 'requireOpenCashierShift("Bar mahsuloti sotish")'],
  ['function doTopup()', 'requireOpenCashierShift("Mijoz balansini to‘ldirish")'],
  ['function confirmCustomerTopup(id)', 'requireOpenCashierShift("Mijoz balansini to‘ldirish")']
];
for (const [fn, guard] of shiftGuards) {
  const start = script.indexOf(fn);
  const next = script.indexOf("function ", start + fn.length);
  const source = script.slice(start, next < 0 ? script.length : next);
  if (start < 0 || !source.includes(guard)) throw new Error("Paid operation is not protected by the open-shift requirement: " + fn);
}
const shiftReport = script.slice(script.indexOf("function renderFinanceShiftReport("), script.indexOf("function ", script.indexOf("function renderFinanceShiftReport(") + 10));
for (const token of ['shiftTypeTotals(sh,"session")','shiftTypeTotals(sh,"topup")','shiftTypeTotals(sh,"bar")','PC seanslari — Naqd:','Balans to‘ldirish — Naqd:','Bar — Naqd:','Jami naqd:','Jami karta:']) if (!shiftReport.includes(token)) throw new Error("Shift report must split PC, top-up and Bar receipts by payment method: " + token);
const settle = script.slice(script.indexOf("function settleSessionFinance("), script.indexOf("function recordFinanceAudit("));
if (!settle.includes('x.shiftId=paidShift.id') || !settle.includes('x.operator=paidActor.name') || !settle.includes('x.payment=payment')) throw new Error("Pending Bar sales must be assigned to the shift that actually collects payment");

console.log("Admin demo validation passed: JavaScript parses; 64 PCs, zone allocation, dual session modes, selected-session Stop, PC power controls, customer/guest reminder bookings, login autocomplete search and selection, required phone, zone-first multi-PC selection with PC-derived count, no PC locking or end time, 20-minute no-show expiry, Pay After Play conversion, multi-product bar cart, product images, hourly finance and manual-IP-only safeguards are present.");


const saleFn=script.slice(script.indexOf("function confirmBarCart()"),script.indexOf("\\nfunction doTopup()",script.indexOf("function confirmBarCart()")));
for(const token of ['String(y.id)===String(x.id)','Number(p.stock)-qty','costPrice:unitCost','barSalesLedger.push(sale)','saveBarData();barCart=[]','renderProducts();renderAll()','Ombor, kunlik tushum va foyda hisoboti']) if(!saleFn.includes(token)) throw new Error("Live bar sale update missing: "+token);
if(!html.includes('.session-charge-row{') || !html.includes('class="row session-charge-row"><span>SEANS NARXI</span>')) throw new Error("Session fee must be visually highlighted in the close-session summary");

const warehouseStart=html.indexOf('<h2>Ombor — to‘liq qoldiq</h2>');
const warehouseEnd=html.indexOf('</section>',warehouseStart);
const warehousePage=html.slice(warehouseStart,warehouseEnd);
for(const token of ['id="warehouseSku"','id="warehouseQty"','id="warehouseCost"','id="warehouseRetail"','id="warehouseList"']) if(!warehousePage.includes(token)) throw new Error("Full warehouse inventory view missing: "+token);
for(const token of ['Xarid: ','Sotuv: ','warehouse-item-qty','Kirim']) if(!script.includes(token)) throw new Error("Warehouse list row missing: "+token);
for(const token of ['function saveBarData()','701_demo_products','701_demo_bar_sales','function openStockIn(id)','function confirmStockIn(id)','p.stock=oldQty+qty','p.costPrice=(oldQty*oldCost+qty*cost)/(oldQty+qty)']) if(!script.includes(token)) throw new Error("Bar persistence or stock-in workflow missing: "+token);
if(!script.includes('byId=Object.fromEntries(sales.map(x=>[String(x.productId||""),x]))')) throw new Error("Bar sales must reconcile by product ID, not mutable product name");

if(!script.includes('renderAll();openPage("bar");toast("Mahsulot saqlandi"')) throw new Error("Saving product edits must refresh and remain on the Bar page");
if(!script.includes('class="warehouse-item"')||!script.includes('warehouse-item-qty')) throw new Error("Warehouse must render as a readable stock list");


const financePageStart=html.indexOf('<section class="page" id="page-finance">');
const financePageEnd=html.indexOf('<section class="page" id="page-network">',financePageStart);
const financePage=html.slice(financePageStart,financePageEnd);
for(const token of ['id="finRevenue"','id="finBarRevenue"','id="finBarProfit"','id="finExpenses"','id="finProfit"','id="finCashExpected"','id="finCashActual"','id="financeExpenseRows"','id="financeIncomeRows"','id="financeBudget"','id="financeMonth"']) if(!financePage.includes(token)) throw new Error("Compact finance UI missing: "+token);
for(const token of ['id="finBonusGranted"','id="finBonusOutstanding"','id="finBonusCount"','id="finDayPcSales"','id="finDayPcTopups"','id="finDayPcCash"','id="finDayPcCard"','id="finDayBarSales"','id="finDayBarCash"','id="finDayBarCard"']) if(!financePage.includes(token)) throw new Error("Finance breakdown missing: "+token);
for(const token of ['function addFinanceExpense()','function voidFinanceExpense(id)','function saveFinanceBudget()','function saveFinanceData()','701_demo_finance_audit','XARAJAT_BEKOR_QILINDI','XARAJAT_QO‘SHILDI','e.status="voided"','Xarajatni bekor qilish sababi majburiy:','function financeMethodTotal','profit=sessionRev+barProfit-operatingExpenses']) if(!script.includes(token)) throw new Error("Finance audit/accounting safeguard missing: "+token);
if(financePage.includes('id="finSourceSession"')||financePage.includes('id="finWalletCredited"')||financePage.includes('<th>Jami daromad</th>')) throw new Error("Duplicate finance summaries remain");
if(!script.includes('dayPcTx=dayTx.filter(x=>x.type==="session"||x.type==="topup")')||!script.includes('dayBarTx=dayTx.filter(x=>x.type==="bar")')||!script.includes('dayPcCash=methodIn(dayPcTx,"Naqd")')||!script.includes('dayBarCash=methodIn(dayBarTx,"Naqd")')) throw new Error("Separate PC/Bar real receipt calculations missing");
if(!script.includes('financeExpenses.filter(x=>String(x.date).slice(0,7)===month&&x.status!=="voided")')) throw new Error("Voided expenses must not affect totals");
if(!script.includes('e.status="voided"')||!script.includes('e.voidReason=reason.trim()')||!script.includes('financeAudit.unshift')) throw new Error("Expense cancellation must be auditable, not deleted");


const financeAuditPanel=financePage.includes('id="financeAuditRows"')&&financePage.includes('id="financeAuditCount"');
if(!financeAuditPanel||!financePage.includes('onclick="exportFinanceBackup()"')) throw new Error("Finance audit journal and JSON backup action must be visible");
for(const token of ['function recordFinanceTransactions(...rows)','function recordFinanceAudit(action,recordId,amount,title,reason)','function exportFinanceBackup()','financeAudit.slice(0,100)','financeAudit=financeAudit.slice(0,10000)','transactions.push(x)','ZAXIRA_NUSXA_OLINDI']) if(!script.includes(token)) throw new Error("Central financial audit/backup workflow missing: "+token);
if(script.split("transactions.push(").length-1!==1) throw new Error("All transaction writes must pass through the central audited writer");
for(const token of ['BAR_MAHSULOTI_SOTILDI','OMBORGA_KIRIM','MAHSULOT_SOZLAMASI','crmEsc(x.title)','crmEsc(x.desc)','crmEsc(x.voidReason)']) if(!script.includes(token)) throw new Error("Bar/inventory audit or finance output escaping missing: "+token);
if(!script.includes('schemaVersion:1,exportedAt:at,transactions,financeExpenses,financeAudit,financeBudget,barSalesLedger,products,walletTransactions,closedSessions')) throw new Error("Backup must include the finance ledger, expense and audit registers, inventory and wallet transaction history");


const cashierStart=html.indexOf('<section class="page" id="page-cashier">');
const cashierEnd=html.indexOf('<section class="page"',cashierStart+20);
const cashierPage=html.slice(cashierStart,cashierEnd);
for(const token of ['id="cashierDate"','id="cashierRows"','id="walletCash"','id="barPendingCash"','id="cashierRowCount"']) if(!cashierPage.includes(token)) throw new Error("Cashier must show dated transaction rows and wallet/pending totals: "+token);
for(const token of ['function renderCashier()','payment==="Kutilmoqda"','x.payment==="Balans"','cashierRows','cash+card+other']) if(!script.includes(token)) throw new Error("Cashier transaction reconciliation missing: "+token);
if(!script.includes('recordFinanceTransactions({at:now,type:"bar",desc:"Bar · "+p.name+" ×"+qty,amount:lineTotal,payment:"Kutilmoqda",pc:servedPc,sessionStarted:s.started')) throw new Error("Each Bar sale must be recorded immediately as a pending cashier/finance transaction");
if(!script.includes('function settleSessionFinance(s,fee,bar,payment,at,description)')||!script.includes('x.payment=payment')||!script.includes('x.status="paid"')||!script.includes('x.settledAt=at')) throw new Error("Pending Bar transactions must be settled once when their session closes");
for(const token of ['settleSessionFinance(s,fee,bar,pay','settleSessionFinance(x,fee,bar,pay','settleSessionFinance(s,fee,bar,s.payment']) if(!script.includes(token)) throw new Error("Every session-close route must post session and settle Bar revenue: "+token);
if(!script.includes('bonusAmount:bonus,payment:method,customerId:c.id')) throw new Error("Customer top-ups must include bonus value in the finance ledger");
if(!financePage.includes('id="financeIncomeRows"')||!html.includes('<th>Bonus</th>')||!script.includes('x.payment==="Kutilmoqda"?')) throw new Error("Finance ledger must show bonus and pending Bar settlement");
if(!script.includes('x.payment!=="Kutilmoqda"')) throw new Error("Pending Bar sales must not be counted as collected cash in the daily finance receipt");

const financeWriter=script.slice(script.indexOf("function recordFinanceTransactions"),script.indexOf("function settleSessionFinance"));
if(!financeWriter.includes("saveFinanceData();refreshFinanceViews()")) throw new Error("Every new finance transaction must immediately persist and refresh Kassa + Moliya");
const settleWriter=script.slice(script.indexOf("function settleSessionFinance"),script.indexOf("function recordFinanceAudit"));
if(!settleWriter.includes("refreshFinanceViews()")) throw new Error("Session close must immediately refresh Kassa + Moliya after Bar settlement");
if(!script.includes("function refreshFinanceViews(){let today=dateKey(new Date())")) throw new Error("Finance refresh must move daily views to the current transaction day before rendering");
if(!script.includes("function reloadFinanceDataFromStorage()")||!script.includes("window.addEventListener(\"storage\"")||!script.includes("701_demo_transactions")||!script.includes("refreshFinanceViews()}")) throw new Error("Kassa/Moliya must reload and refresh when transactions are written from another browser tab");


// Real server-side Admin and Super Admin authentication.
const authClient = readFileSync(new URL("./auth-api.js", import.meta.url), "utf8");
new Function(authClient);
for (const token of [
  'id="loginScreen"', 'id="loginForm"', 'id="loginUsername"', 'id="loginPassword"',
  'id="currentRoleBadge"', 'id="currentUserLabel"', 'onclick="logoutDemo()"',
  'id="page-superadmin"', 'data-role="superadmin"', 'id="authActivityRows"',
  'id="createAdminForm"', 'id="staffAccountRows"', 'onsubmit="loginDemo();return false"',
  'auth-api.js', 'VAQTINCHALIK DEMO LOGINLARI'
]) {
  if (!html.includes(token)) throw new Error("Authentication UI missing: " + token);
}
for (const token of ['window.DEMO_AUTH_MODE=true','username:"yusuf",password:"0701demo",role:"admin"','username:"caesar",password:"12701demo",role:"superadmin"','VAQTINCHALIK DEMO LOGINLARI','Faqat test uchun']) {
  if (!html.includes(token)) throw new Error("Temporary demo login setup missing: " + token);
}
if (!authClient.includes('if (window.DEMO_AUTH_MODE)') || !authClient.includes('window.createAdminAccount')) {
  throw new Error("API client must defer to the temporary browser-only demo login mode");
}
for (const token of [
  '/api/auth/login', '/api/auth/logout', '/api/auth/users', '/api/auth/users/admin',
  '/api/auth/audit', 'Authorization = "Bearer " + apiToken',
  'currentUser = apiUser', 'apiUser.role !== "superadmin"',
  'window.renderSuperAdmin', 'window.createAdminAccount'
]) {
  if (!authClient.includes(token)) throw new Error("API-backed auth behavior missing: " + token);
}
const backendFiles = [
  "../../backend/app/auth.py", "../../backend/app/security.py",
  "../../backend/app/models.py", "../../backend/app/main.py"
];
for (const file of backendFiles) {
  const source = readFileSync(new URL(file, import.meta.url), "utf8");
  if (!source.length) throw new Error("Missing backend source: " + file);
}
const authSource = readFileSync(new URL("../../backend/app/auth.py", import.meta.url), "utf8");
const securitySource = readFileSync(new URL("../../backend/app/security.py", import.meta.url), "utf8");
for (const token of [
  'def require_superadmin', 'status_code=403', 'def create_admin',
  'password_hash=hash_password(payload.password)', 'def list_audit'
]) if (!authSource.includes(token)) throw new Error("Server-side authorization check missing: " + token);
for (const token of ['PasswordHash.recommended()', 'jwt.encode', 'jwt.decode', 'timedelta(minutes=settings.access_token_minutes)']) {
  if (!securitySource.includes(token)) throw new Error("Secure password/JWT implementation missing: " + token);
}
console.log("Admin demo validation passed: temporary Admin/Super Admin demo logins, role separation, local staff-account test mode, API auth client, backend role checks and password/JWT sources are present.");
