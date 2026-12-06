# Dig Valley

A dirt-moving simulator with Farming Simulator–style controls, by **Redstoneskew**.

Dig, push and haul layered soil, clay and gravel with dozers, excavators, dump trucks, tractors, loaders and a roller. Finish contracts and job offers, level up, grow the map, buy machines at the Valley Dealer and install mods from the ModHub. Play solo in one of 3 save slots on 10 different maps, or host and join multiplayer games.

## Get the game

**Full game:** buy it on itch.io: **[redstoneskew.itch.io/dig-valley](https://redstoneskew.itch.io/dig-valley)** ($24.99). Extract the zip and run **Dig Valley Tractor.exe**. The first time, Windows may show "Windows protected your PC": click **More info → Run anyway**.

**Free demo:** play it in your browser at **[redstoneskew.itch.io/dig-valley-demo](https://redstoneskew.itch.io/dig-valley-demo)**, or download **[DigValley.zip](download/DigValley.zip)** (the demo), extract it and open `index.html`. The demo has the bulldozer, the first contract and online multiplayer with other demo players.

The full game updates itself: every time it starts it checks this repository for a newer version in `game/` and installs it.

## What's in here

- `game/` – the game itself (`index.html`, `three.min.js`) plus `version.json`, which the .exe reads to update itself.
- `desktop/` – source for the Windows app (Electron): the window, the self-updater and the multiplayer server (port 7777, LAN discovery on 7778).
- `download/DigValley.zip` – the free browser demo (bulldozer and first contract).

## Multiplayer

**Online (anywhere):** press **Host game**, keep **List my valley online** ticked, and optionally set a join code. Friends press **Join game**, click your valley in the list and type the code. Games travel through free public relays (HiveMQ, with EMQX and Mosquitto as backups) and are encrypted with the join code. No router or firewall setup needed.

**Same Wi-Fi only:** untick **List my valley online** when hosting. Friends on your network see it in **Join game**, or type your IP address. If Windows Firewall blocks them, click **Allow friends to join** on the host's screen.
