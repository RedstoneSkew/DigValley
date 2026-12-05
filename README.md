# Dig Valley

A dirt-moving simulator with Farming Simulator–style controls, by **Redstoneskew**.

Dig, push and haul layered soil, clay and gravel with dozers, excavators, dump trucks, tractors, loaders and a roller. Finish contracts and job offers, level up, grow the map, buy machines at the Valley Dealer and install mods from the ModHub. Play solo in one of 3 save slots on 10 different maps, or host and join multiplayer games.

## Download (Windows)

Download **[DigValley.zip](download/DigValley.zip)**, extract it, and run **Dig Valley Tractor.exe**.
The first time, Windows may show "Windows protected your PC": click **More info → Run anyway**.

The game updates itself: every time it starts it checks this repository for a newer version in `game/` and installs it.

## What's in here

- `game/` – the game itself (`index.html`, `three.min.js`) plus `version.json`, which the .exe reads to update itself.
- `desktop/` – source for the Windows app (Electron): the window, the self-updater and the multiplayer server (port 7777, LAN discovery on 7778).
- `download/DigValley.zip` – the ready-to-run Windows game.

## Multiplayer

Press **Host game** to run a server. Friends on the same network see it under **Join game**; friends elsewhere type the host's IP address. Windows may ask to allow Dig Valley through the firewall: click **Allow**.
