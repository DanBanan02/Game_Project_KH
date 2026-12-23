# The Last Beacon — Main Menu

## Start from Command Prompt

Extract this folder-only version into your existing project root, then open Command Prompt there. The root launch script stays unchanged. Run the following commands to start the Main Menu using Node.

```bat
cd Controller\meny
npm run menu
```

The Main Menu opens automatically through Vite. If Vite is missing or its native dependencies are incompatible, the launcher uses a local Node server. If your browser does not open, copy the Main Menu address printed in the terminal. Keep the terminal open while playing. To stop the server, press Ctrl+C.

The original commands `npm run game` and `npm run editor` still work from the project root. The editor preview is unchanged.

## Play

Drag a command to the glowing beacon, click it, or use the up and down arrows and Enter. Dropping outside the beacon cancels the drag.

- **New Game** starts at the level spawn with zero completed tasks. Starting again leaves the manual save intact.
- **Pause** with the on-screen button, Esc or P. Switching tabs also pauses play. Resume with the same shortcut or choose Resume.
- **Main Menu** leaves the run paused in this tab. **Continue** resumes it. Refreshing or closing the tab loses unsaved progress.
- **Save Game** stores one manual save in this browser. It includes position, facing, vertical velocity, movement state, active climb or slide, task progress and teleport availability. Replacing a save requires confirmation.
- **Load Save** restores that slot and resumes play. Use the same browser, host and port. Clearing site data also clears the save.
- **Editor Mode** opens the existing KH editor in a new tab. The editor's level export and preview stay separate from the game save.

Use A and D or the arrow keys to move, Space or W to jump, Shift to run, C or S to crouch or slide, and E to climb.

## Files

`index.html` defines the menu and the game viewport. `menu.css` references the project's existing Mill backdrop. `menu.js` handles actions, drag and drop, confirmations and shortcuts. `game.js` starts, pauses and restores gameplay. `saves.js` validates the save and reads or writes local storage.

The optional vial timer API is separate from the existing game page and is not used by this launcher.
