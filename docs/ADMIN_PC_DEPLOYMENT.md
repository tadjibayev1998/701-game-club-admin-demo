# 701 Game Club — Existing Admin PC Deployment (Low-Resource Profile)

**Target:** Windows 10 Pro 22H2, Intel Core i3-2100 (2 cores / 3.10 GHz), 8 GB RAM, 256 GB SATA SSD, integrated graphics, Realtek PCIe FE Ethernet.
**Status:** Repository scripts and instructions only. Nothing has been installed on the physical Admin PC.

## 1. Deployment decision

This machine is a constrained pilot host. Use native Windows services and avoid virtualization overhead:
- Install PostgreSQL 16 directly on Windows as a Windows service.
- Run FastAPI in a Python 3.12 x64 virtual environment.
- Run the API through Windows Task Scheduler at startup, with one Uvicorn worker and automatic restart.
- Use the packaged desktop admin UI as a client of the local API.
- Do not install Docker Desktop, WSL2 or a Linux VM on this PC. WSL and Virtual Machine Platform are currently disabled and should remain disabled; they are not required.
- Keep Docker Compose for developer machines and CI only.

The machine reported only about 2.1 GB available RAM at inspection. Close unnecessary startup/background applications and measure idle memory after reboot before installing the database and API. This is a controlled pilot/development configuration, not approval for live operation across all 64 PCs.

## 2. Hardware assessment

| Component | Detected | Implication |
|---|---|---|
| OS | Windows 10 Pro 22H2, build 19045 | Native PowerShell, Task Scheduler and firewall supported |
| CPU | Intel Core i3-2100, 2 cores / 3.10 GHz | One API worker; avoid virtualization |
| RAM | 8,082 MB total; 2,185 MB available at inspection | Tight; conservative PostgreSQL settings and monitoring required |
| Storage | 256 GB SATA SSD | Pilot adequate; maintain at least 25% free |
| Network | Realtek PCIe FE | Fast Ethernet (100 Mbps class); likely adequate for pilot control traffic, Gigabit preferred for replacement |
| GPU | Integrated | No discrete GPU required |

Keep the Windows page file system-managed. Do not store backups on the internal SSD. The current NIC is not Gigabit; replace/upgrade the platform before full production. Windows 10 support ended on 2025-10-14. Check whether ESU enrollment is available and applicable to this Pro device. Keep the PC isolated to the private club LAN; the i3-2100 is not a supported Windows 11 CPU.

## 3. Network and security topology

- Admin PC hosts PostgreSQL and FastAPI; gaming PCs connect only to FastAPI on TCP 8000.
- PostgreSQL must listen on 127.0.0.1 only. Never expose TCP 5432 to the club LAN or internet.
- API firewall rule is restricted to LocalSubnet by default and applies only to the Private network profile.
- Owner-confirmed current Admin PC address: 192.168.88.110; gateway 192.168.88.1; DNS 8.8.8.8; Ethernet 100 Mbps (preflight 2026-12-11). Preserve the existing values. Do not request or create a DHCP reservation.
- Do not port-forward TCP 8000, 5432 or Agent ports from the public router.
- Local club operation must not depend on internet availability.

## 4. Installation sequence

### A. Prepare Windows
1. Leave the existing Ethernet/IP/gateway/DNS and network-profile configuration unchanged. Any required host firewall change must be reviewed with the owner before applying.
2. Disable sleep/hibernate during operating hours; keep the page file system-managed.
3. Close unnecessary browser tabs, launchers and startup applications. Record idle RAM usage after reboot.
4. Record the existing Admin PC IP and enter it manually in the application configuration. Enter each client PC's existing IP manually. Do not change DHCP, router, MikroTik or bridge settings.
5. Create C:\\701GameClub and copy/clone the repository there.

### B. Install PostgreSQL natively
1. Install PostgreSQL 16 for Windows using the official Windows installer.
2. Set its Windows service to Automatic (Delayed Start).
3. Configure PostgreSQL to listen only on 127.0.0.1.
4. Create database 701_game_club and restricted non-superuser role 701_app with a unique password.
5. For this 8 GB pilot host, start with these conservative postgresql.conf values, then restart PostgreSQL:
   - shared_buffers = 256MB
   - effective_cache_size = 2GB (planner estimate, not reserved RAM)
   - work_mem = 4MB
   - maintenance_work_mem = 64MB
   - max_connections = 30
   - checkpoint_completion_target = 0.9
6. Verify PostgreSQL accepts local connections and is not listening on the LAN interface.

### C. Install API natively
1. Install Python 3.12 x64.
2. In PowerShell, go to C:\\701GameClub\\services\\api and run:
   ```powershell
   py -3.12 -m venv .venv
   .\\.venv\\Scripts\\python.exe -m pip install --upgrade pip
   .\\.venv\\Scripts\\python.exe -m pip install .
   ```
3. Create services/api/.env with:
   ```dotenv
   APP_ENV=production
   HOST=0.0.0.0
   PORT=8000
   DATABASE_URL=postgresql+psycopg://701_app:URL_ENCODED_PASSWORD@127.0.0.1:5432/701_game_club
   JWT_SECRET=REPLACE_WITH_UNIQUE_RANDOM_SECRET_AT_LEAST_32_BYTES
   CORS_ALLOWED_ORIGINS=tauri://localhost,http://tauri.localhost
   ```
   URL-encode reserved characters in the DB password. Restrict .env permissions to Administrators and SYSTEM. Never commit secrets.
4. Apply migrations:
   ```powershell
   .\\.venv\\Scripts\\python.exe -m alembic upgrade head
   ```
5. Create the first administrator using scripts/create_initial_admin.py and one-time environment variables. Remove those variables immediately afterward.
6. From elevated PowerShell, install the API startup task:
   ```powershell
   .\\infra\\admin-pc\\install-api-task.ps1 -ApiDirectory C:\\701GameClub\\services\\api -PythonExe C:\\701GameClub\\services\\api\\.venv\\Scripts\\python.exe -ApiPort 8000 -AllowedRemoteAddress LocalSubnet
   ```
7. Start and verify:
   ```powershell
   Start-ScheduledTask -TaskName "701 Game Club API"
   Invoke-RestMethod http://127.0.0.1:8000/api/v1/health/ready
   Get-ScheduledTaskInfo -TaskName "701 Game Club API"
   ```
8. Test TCP 8000 from one gaming PC. Confirm TCP 5432 is not reachable from that PC.

The task uses one Uvicorn worker, concurrency limit 80 and 5-second keep-alive. It waits 45 seconds after boot, logs to services/api/logs/api.log, and retries after process exit. This is a Task Scheduler process supervisor, not a native Windows service.

## 5. First pilot limits

- Start with Admin PC plus 2–5 gaming PCs, not all 64 at once.
- Validate login, PC heartbeat, session start/expiry/lock, shift open/close, and LAN operation with internet disconnected.
- Watch Task Manager CPU, RAM and disk. If available RAM stays below 1 GB, API latency rises or PostgreSQL restarts, stop expanding the pilot.
- Do not run the Vite development server on the Admin PC. Use a packaged desktop client or a separate admin workstation/browser.
- Do not accept live customer payments until database restore and cashier reconciliation tests pass.
- On API/database outage, already-started sessions must obey locally persisted expiry; stop new financial actions until the central database is healthy.

## 6. Backups and recovery

Use a separate encrypted external drive, not the internal SSD. The backup script creates a PostgreSQL custom-format archive, verifies it with pg_restore --list, writes a SHA-256 sidecar and prunes old backups. OperatorVerified encryption mode is an operator assertion, not automatic encryption detection. Keep a second encrypted copy off-site and test restore to a separate database monthly.

## 7. Go-live gate

This configuration is for a limited pilot only. Full 64-PC operation requires measured load testing and preferably a newer Admin PC with at least a modern Core i5, 16 GB RAM (32 GB preferred), 500 GB SSD, Gigabit Ethernet and UPS. Do not expose this Windows 10 host to the public internet.