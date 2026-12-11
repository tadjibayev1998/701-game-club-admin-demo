# 701 Game Club — Existing LAN Configuration Policy

**Status:** Owner-confirmed constraint, 2026-12-11  
**Applies to:** Admin Panel DEMO and subsequent production implementation.

## Non-negotiable network constraint

The software must adapt to the club's existing LAN. Do not redesign, renumber, re-address, or reconfigure the existing network as a prerequisite for the application.

Do not change:
- Admin PC's current IPv4 address or existing network configuration.
- Gaming PCs' current IP addresses or existing network configuration.
- MikroTik router IP addresses or configuration.
- Bridge-router IP addresses or bridge configuration.
- Existing DHCP and DNS configuration.
- Existing gateway, subnet, routing, or other network-device settings.

No DHCP reservation is required by the application. Do not assume there is one central router or a single DHCP server. Do not scan the network or attempt automatic network reconfiguration.

## Manual application configuration

- Admin enters the existing Admin PC/API address in the application settings.
- Admin enters each gaming PC's existing IP address manually.
- PC number, display name, zone, IP address and (where needed) MAC address are editable in the application.
- The application validates address syntax but does not assign, reserve, or change an IP address.
- Client applications use the configured Admin API address. They must not assume a hard-coded subnet or gateway.
- Any connection check is read-only and targets only the explicitly configured address.

## Current observed Admin PC values

Captured from the owner's Admin PC preflight on 2026-12-11:
- Admin PC IPv4: `192.168.88.110`
- Default gateway: `192.168.88.1`
- DNS: `8.8.8.8`
- Ethernet link: `100 Mbps`

These values are observations, not instructions to change the network. Treat the current values as configurable inputs; do not overwrite them automatically.

## Demo boundary

The Admin Panel DEMO stores edits only in browser memory. It must not contact real PCs, send Wake-on-LAN, invoke restart/shutdown, write to DHCP/DNS/router configuration, or send financial transactions.

## Production implementation requirements

1. Provide manual Admin API address configuration.
2. Provide manual PC IP/MAC entry and CSV import as a later optional convenience.
3. Preserve all existing addresses and network settings.
4. Keep PostgreSQL private to the Admin PC; clients communicate with the API only.
5. Do not expose database or agent-control ports to the public internet.
6. Document any future Windows firewall requirement separately and request owner approval before changing host network/security settings.
