# Dig Valley

A dirt-moving simulator: layered soil, clay, gravel and bedrock you can cut, dig, haul and flatten with a dozer, excavator, dump truck and dirt bike. Farming Simulator 22-style controls, contracts, and LAN/internet multiplayer.

## Playing

Download `DigValley.zip`, extract it, and run `DigValley.exe` (Windows). The game updates itself every time it starts.

## How updates work

The files in `game/` are the live game. On launch, DigValley.exe reads `game/version.json` from this repository; when its `version` is higher than the installed one, it downloads every file listed there, checks each file's SHA-256, and switches to the new version. If GitHub can't be reached, the installed version runs.

To publish an update, replace the files in `game/`, raise `version` in `game/version.json` and update the hashes.
