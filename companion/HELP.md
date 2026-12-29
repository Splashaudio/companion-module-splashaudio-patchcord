## Patch Cord

Fires salvos in [Patch Cord](https://github.com/Splashaudio/Patch-Cord-releases). Needs Patch Cord 1.2 or later (Mac or Windows) and Companion 5.0 or later.

### In Patch Cord

1. Turn on **Allow serial commands** (Mac: Settings; Windows: … > Serial settings), with protocol **TCP**.
2. **Arm** the window. A window that is not armed ignores salvos.

### In Companion

- **Host**: the computer running Patch Cord (127.0.0.1 if it is this one).
- **Port**: the serial port set in Patch Cord, 53536 unless you changed it.
- **Fire salvo**: pick it from the list, type its name (not case-sensitive), or give its hotkey number 1–9.
- **Router**: **All armed windows** fires every armed window that has the salvo; pick one router to fire only that window. It must still be armed.

The lists show connected windows and are refreshed every few seconds.

Patch Cord does not report back after firing. A green connection means the port is open, not that a window is armed or that a salvo fired.

A salvo with a double quote (" “ ”) in its name can only be fired by hotkey number.

Anyone on the network can send these commands, so arm only when you need it.
