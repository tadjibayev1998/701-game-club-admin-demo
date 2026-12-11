# 701 Admin Panel DEMO

Standalone browser prototype for reviewing the 701 Game Club admin experience.

## Run locally

Open `index.html` directly in a modern browser. No API, database, Python, Node, or network access is required.

## Demo behavior

- Uses sample data for 64 PCs and the four approved zones.
- Allows changing a PC's demo status and entering its IP/MAC manually.
- Simulates session start, extension, close, and lock/unlock.
- Shows approved tariff and top-up examples.
- Changes exist only in the current page memory and reset on reload.

## Safety boundary

This is a UI prototype only. It does not call an API, contact PCs, send Wake-on-LAN, restart or shut down computers, process payments, persist customer data, or change any Admin PC, MikroTik, router, bridge, DHCP, DNS, or other network settings. No real PC IP addresses are pre-filled. The known Admin PC address is shown as `192.168.88.110` from the owner's preflight output.

This prototype is separate from the production desktop app. Do not copy it into the production app until the owner has reviewed and approved the demo.

See [`docs/NETWORK_CONFIGURATION_POLICY.md`](../../docs/NETWORK_CONFIGURATION_POLICY.md) for the owner-approved LAN constraints.
