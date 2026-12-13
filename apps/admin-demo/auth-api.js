(function () {
  if (window.DEMO_AUTH_MODE) {
    const defaultPermissions = ["overview","customers","cashier","services","reports","bookings"];
    const staff = [
      {username:"yusuf",first_name:"Yusuf",last_name:"Admin",password:"0701demo",role:"admin",is_active:true,permissions:defaultPermissions.slice(),last_login:null},
      {username:"caesar",first_name:"Caesar",last_name:"Super Admin",password:"12701demo",role:"superadmin",is_active:true,permissions:["*"],last_login:null}
    ];
    const actions = [];
    const esc = value => String(value == null ? "" : value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
    const stamp = () => new Date().toLocaleString("uz-UZ");
    function logAction(user, action) { actions.unshift({at:stamp(),user:user.username,action,by:currentUser?.username||"tizim"}); }
    window.findDemoStaff = function(username,password) {
      const user=staff.find(x=>x.username===username&&x.password===password&&x.is_active);
      if(!user)return null;
      user.last_login=stamp(); logAction(user,"Tizimga kirdi");
      return {username:user.username,role:user.role,name:user.first_name+" "+user.last_name,permissions:user.permissions.slice()};
    };
    window.renderStaffAccounts = function () {
      const body=document.getElementById("staffAccountRows"); if(!body)return;
      body.innerHTML=staff.map(user=>'<tr><td>'+esc(user.first_name+" "+user.last_name)+'</td><td><b>'+esc(user.username)+'</b></td><td>'+esc(user.role==="superadmin"?"Super Admin":"Admin")+'</td><td>'+(user.is_active?'<span class="tag ok">Faol</span>':'<span class="tag bad">Bloklangan</span>')+'</td><td>'+esc(user.last_login||"Hali kirmagan")+'</td><td><div class="actions"><button class="btn small" onclick="toggleDemoStaff(\''+esc(user.username)+'\')">'+(user.is_active?"Bloklash":"Faollashtirish")+'</button><button class="btn small" onclick="resetDemoStaffPassword(\''+esc(user.username)+'\')">Parol</button><button class="btn small" onclick="showDemoStaffPermissions(\''+esc(user.username)+'\')">Ruxsatlar</button></div></td></tr>').join("");
      const logs=document.getElementById("staffActionRows");
      if(logs)logs.innerHTML=actions.length?actions.map(x=>'<tr><td>'+esc(x.at)+'</td><td>'+esc(x.user)+'</td><td>'+esc(x.action)+'</td><td>'+esc(x.by)+'</td></tr>').join(""):'<tr><td colspan="4" class="muted">Hozircha qayd yo‘q.</td></tr>';
      const count=document.getElementById("staffActionCount");if(count)count.textContent=actions.length+" ta qayd";
    };
    window.createAdminAccount = function () {
      if(currentUser?.role!=="superadmin")return;
      const first=document.getElementById("newAdminFirstName").value.trim();
      const last=document.getElementById("newAdminLastName").value.trim();
      const username=document.getElementById("newAdminUsername").value.trim().toLowerCase();
      const password=document.getElementById("newAdminPassword").value;
      const role=document.getElementById("newAdminRole").value;
      const permissions=[...document.querySelectorAll('input[name="staffPermission"]:checked')].map(x=>x.value);
      if(!first||!last||!/^[a-z0-9._-]{3,32}$/.test(username)||password.length<12){toast("Ism, familiya, login yoki parol talablarga mos emas. Parol kamida 12 belgi bo‘lsin.");return;}
      if(staff.some(x=>x.username===username)){toast("Bu login allaqachon mavjud.");return;}
      const user={username,first_name:first,last_name:last,password,role,is_active:true,permissions,last_login:null};
      staff.push(user);logAction(user,"Yangi xodim yaratildi ("+(role==="superadmin"?"Super Admin":"Admin")+")");
      document.getElementById("createAdminForm").reset();window.renderStaffAccounts();toast("Yangi xodim demo rejimida yaratildi.");
    };
    window.toggleDemoStaff = function(username){
      if(currentUser?.role!=="superadmin")return;const u=staff.find(x=>x.username===username);if(!u||u.username==="caesar"){toast("Asosiy Super Admin akkauntini bloklab bo‘lmaydi.");return;}
      u.is_active=!u.is_active;logAction(u,u.is_active?"Xodim faollashtirildi":"Xodim vaqtincha bloklandi");window.renderStaffAccounts();toast(u.is_active?"Xodim faollashtirildi":"Xodim bloklandi");
    };
    window.resetDemoStaffPassword = function(username){
      if(currentUser?.role!=="superadmin")return;const u=staff.find(x=>x.username===username);if(!u)return;
      const next=prompt("Yangi parolni kiriting (kamida 12 belgi):");if(next===null)return;if(next.length<12){toast("Parol kamida 12 belgidan iborat bo‘lishi kerak.");return;}
      u.password=next;logAction(u,"Parol almashtirildi");window.renderStaffAccounts();toast("Demo parol almashtirildi.");
    };
    window.showDemoStaffPermissions = function(username){
      if(currentUser?.role!=="superadmin")return;const u=staff.find(x=>x.username===username);if(!u)return;
      const names={overview:"Kompyuterlar",customers:"Mijozlar",cashier:"Kassa",services:"Xizmatlar",reports:"Hisobotlar",settings:"Tizim sozlamalari",bookings:"Bronlar"};
      const current=u.permissions.includes("*")?"Barcha bo‘limlar":u.permissions.map(x=>names[x]||x).join(", ")||"Ruxsat berilmagan";
      const next=prompt("Xodim: "+u.first_name+" "+u.last_name+"\nJoriy ruxsatlar: "+current+"\nYangi ruxsatlarni vergul bilan kiriting: overview,customers,cashier,services,reports,settings,bookings");
      if(next===null)return;const selected=next.split(",").map(x=>x.trim()).filter(x=>Object.hasOwn(names,x));u.permissions=selected;logAction(u,"Bo‘lim ruxsatlari yangilandi");window.renderStaffAccounts();toast("Ruxsatlar yangilandi.");
    };
    const originalRenderSuperAdmin=window.renderSuperAdmin;
    window.renderSuperAdmin=function(){if(typeof originalRenderSuperAdmin==="function")originalRenderSuperAdmin();window.renderStaffAccounts();};
    return;
  }


  let apiToken = null;
  let apiUser = null;
  let base = window.API_BASE_URL || "http://127.0.0.1:8000";
  while (base.endsWith("/")) base = base.slice(0, -1);

  async function request(path, options) {
    const headers = {"Content-Type":"application/json"};
    if (apiToken) headers.Authorization = "Bearer " + apiToken;
    const response = await fetch(base + path, {...(options || {}), headers});
    let data = {};
    try { data = await response.json(); } catch (_) {}
    if (!response.ok) throw new Error(data.detail || "API xatosi: " + response.status);
    return data;
  }

  function safe(value) {
    return String(value == null ? "" : value).replaceAll("&","&amp;").replaceAll("<","&lt;")
      .replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
  }

  window.loginDemo = async function () {
    const username = document.getElementById("loginUsername").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;
    const error = document.getElementById("loginError");
    const button = document.querySelector("#loginForm button[type=submit]");
    button.disabled = true;
    error.textContent = "Himoyalangan serverga ulanmoqda...";
    try {
      const result = await request("/api/auth/login", {
        method: "POST", body: JSON.stringify({username, password})
      });
      apiToken = result.access_token;
      apiUser = result.user;
      currentUser = apiUser;
      document.getElementById("loginPassword").value = "";
      document.getElementById("loginScreen").hidden = true;
      document.getElementById("appShell").hidden = false;
      document.getElementById("currentRoleBadge").textContent =
        apiUser.role === "superadmin" ? "SUPER ADMIN" : "ADMIN";
      document.getElementById("currentUserLabel").textContent = apiUser.full_name || apiUser.username;
      document.querySelectorAll('[data-role="superadmin"]').forEach(
        el => el.hidden = apiUser.role !== "superadmin"
      );
      if (typeof init === "function" && !demoAuthInitialized) {
        init();
        demoAuthInitialized = true;
      } else if (typeof renderAll === "function") {
        renderAll();
      }
      if (typeof openPage === "function") openPage(apiUser.role === "superadmin" ? "superadmin" : "overview");
      error.textContent = "";
    } catch (err) {
      apiToken = null;
      apiUser = null;
      error.textContent = err.message;
    } finally {
      button.disabled = false;
    }
    return false;
  };

  window.logoutDemo = async function () {
    try { if (apiToken) await request("/api/auth/logout", {method:"POST"}); } catch (_) {}
    apiToken = null;
    apiUser = null;
    currentUser = null;
    document.getElementById("appShell").hidden = true;
    document.getElementById("loginScreen").hidden = false;
    document.getElementById("loginPassword").value = "";
    document.getElementById("loginError").textContent = "";
    document.getElementById("currentRoleBadge").textContent = "Kirish kutilmoqda";
    document.getElementById("currentUserLabel").textContent = "";
  };

  window.renderStaffAccounts = async function () {
    const body = document.getElementById("staffAccountRows");
    if (!body || apiUser?.role !== "superadmin") return;
    try {
      const users = await request("/api/auth/users");
      body.innerHTML = users.map(u => "<tr><td><b>" + safe(u.username) + "</b></td><td>" +
        safe(u.full_name) + "</td><td>" + safe(u.role) + "</td><td>" +
        (u.is_active ? "Faol" : "Nofaol") + "</td></tr>").join("");
    } catch (err) {
      body.innerHTML = "<tr><td colspan='4'>" + safe(err.message) + "</td></tr>";
    }
  };

  window.renderAuthActivity = async function () {
    const body = document.getElementById("authActivityRows");
    if (!body || apiUser?.role !== "superadmin") return;
    try {
      const logs = await request("/api/auth/audit");
      body.innerHTML = logs.map(x => "<tr><td>" + safe(new Date(x.created_at).toLocaleString()) +
        "</td><td>" + safe(x.username) + "</td><td>—</td><td>" + safe(x.action) +
        "</td></tr>").join("");
      const count = document.getElementById("authActivityCount");
      if (count) count.textContent = logs.length + " ta qayd";
    } catch (err) {
      body.innerHTML = "<tr><td colspan='4'>" + safe(err.message) + "</td></tr>";
    }
  };

  window.renderSuperAdmin = async function () {
    if (apiUser?.role !== "superadmin") return;
    document.getElementById("superPcCount").textContent = pcs.length;
    document.getElementById("superSessionCount").textContent = sessions.length;
    document.getElementById("superCustomerCount").textContent = customers.length;
    await Promise.all([window.renderStaffAccounts(), window.renderAuthActivity()]);
  };

  window.createAdminAccount = async function () {
    if (apiUser?.role !== "superadmin") return;
    const payload = {
      username: document.getElementById("newAdminUsername").value.trim(),
      full_name: document.getElementById("newAdminFullName").value.trim(),
      password: document.getElementById("newAdminPassword").value
    };
    try {
      await request("/api/auth/users/admin", {method:"POST", body:JSON.stringify(payload)});
      document.getElementById("createAdminForm").reset();
      if (typeof toast === "function") toast("Admin hisobi yaratildi");
      await window.renderStaffAccounts();
    } catch (err) {
      if (typeof toast === "function") toast(err.message);
      else document.getElementById("loginError").textContent = err.message;
    }
  };
})();
