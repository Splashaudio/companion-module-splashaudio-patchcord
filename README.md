# companion-module-splashaudio-patchcord

Bitfocus Companion module for [Patch Cord](https://github.com/Splashaudio/Patch-Cord-releases): fires salvos.

User help is in [companion/HELP.md](companion/HELP.md). The module talks to Patch Cord's TCP serial port: `LIST` returns routers and salvos as one line of JSON, `SALVO <name|number> ["router"]` fires.

```
corepack enable
yarn install
yarn test
yarn package
```
