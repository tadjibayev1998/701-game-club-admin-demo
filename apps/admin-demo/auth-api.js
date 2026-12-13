(function () {
  if (window.DEMO_AUTH_MODE) {
    const staff = [
      {username:"yusuf",full_name:"Yusuf — Admin",role:"admin",is_active:true},
      {username:"caesar",full_name:"Caesar — Super Admin",role:"superadmin",is_active:true}
    ];
    const esc = value => String(value == null ? "" : value).replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;").replaceAll("'","&#39;");
    window.renderStaffAccounts = function () {
      const body = document.getElementById("staffAccountRows");
      if (!body) return;
      body.innerHTML = staff.map(user => "<tr><td><b>"+esc(user.username)+"</b></td><td>"+esc(user.full_name)+"</td><td>"+esc(user.role)+"</td><td>"+(user.is_active?"Faol":"Nofaol")+"</td></tr>").join("");
    };
    window.createAdminAccount = function () {
      if (currentUser?.role !== "superadmin") return;
      const username = document.getElementById("newAdminUsername").value.trim().toLowerCase();
      const fullName = document.getElementById("newAdminFullName").value.trim();
      const password = document.getElementById("newAdminPassword").value;
      if (!/^[a-z0-9._-]{3,32}$/.test(username) || !fullName || password.length < 12) {
        if (typeof toast === "function") toast("Login, ism yoki parol talablarga mos emas. Parol kamida 12 belgi bo‘lsin.");
        return;
      }
      if (staff.some(user => user.username === username)) {
        if (typeof toast === "function") toast("Bu login allaqachon mavjud.");
        return;
      }
      staff.push({username,full_name:fullName,role:"admin",is_active:true});
      document.getElementById("createAdminForm").reset();
      window.renderStaffAccounts();
      if (typeof toast === "function") toast("Demo Admin hisobi yaratildi (faqat shu sahifa xotirasida).");
    };
    const originalRenderSuperAdmin = window.renderSuperAdmin;
    window.renderSuperAdmin = function () {
      if (typeof originalRenderSuperAdmin === "function") originalRenderSuperAdmin();
      window.renderStaffAccounts();
    };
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
