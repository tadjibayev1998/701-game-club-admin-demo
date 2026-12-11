# 701 Admin Panel DEMO

Standalone browser prototype for reviewing the 701 Game Club admin experience.

## Run locally

Open `index.html` directly in a modern browser. No API, database, Python, Node, or network access is required.

## Included demo workflows

- Approved 64-PC allocation: Main 40, Pro 10, Top 10, Elite 4.
- Main Zone map: four rows, with five PCs on each side of the central aisle.
- PC status colors: green = active session, blue = reserved, gray = free, red = offline.
- Manual IP assignment in a dedicated screen; each PC's IP and zone can be edited there. No MAC field and no IP prompt during session opening.
- Session start by duration or Pay After Play, session extension, detailed closeout, elapsed time, start/arrival/close timestamps, bar services, and group start/stop.
- Booking management.
- Customer creation with mandatory unique login/password and optional name/phone; customer detail shows login and password to the demo administrator.
- Bar product catalog, editable prices, stock, and selling products against an active PC session.
- Hourly finance report, tariffs, ordinary/VIP top-up bonuses.
- Demo-only record of a PC power-on command when a session starts.

## Safety boundary

This is a UI prototype only. It does not call an API, contact PCs, send Wake-on-LAN/restart/shutdown commands, process real payments, persist data, or change any Admin PC, MikroTik, router, bridge, DHCP, DNS, firewall, or other network settings. All demo state resets on page reload. No MAC address is requested or stored.

The power-on command is only shown as a demo queue event; a real Windows agent and approved LAN command path are not connected.

Customer passwords are displayed in this demo to review the requested admin workflow. Do not use real customer credentials in this public prototype. Production authentication must use secure password hashing and a controlled credential-reset/recovery process rather than storing plaintext passwords.

This prototype is separate from the production app. Do not copy it into the production app until the owner has reviewed and approved the demo.
