# The Last Beacon

Open **The_Last_Beacon.ldtk** in LDtk. The map, 16 × 16 px tileset and 41 placeable object types are already linked. Keep this folder together. LDtk reads the images using paths relative to the project file.

If you already have the KH project checked out, copy only the **LDtk** folder alongside **Levels**, **Assets** and **Controller**. No installation is needed to edit the map in LDtk beyond the editor itself. The included overview shows the initial layout and three useful test locations.

![Map and three starting points](The_Last_Beacon_Overview.png)

## Make a first edit

1. Open the level **The_Last_Beacon**. The player starts near the bottom left at **624, 2752**.
2. Select **OneWay** and move a wooden lift. Resize its sides to change its reach. The top of the artwork is the landing height.
3. Select **Scenery** and place a lantern post with the bottom of its base on a deck. Select **Supports** for a rope or ladder and resize it vertically.
4. To draw individual tiles, select a **Paint** layer. Choose tiles from **Town_16**. The final two rows hold small strips of decking, planks and masonry for each district.
5. Save in LDtk. Use **Reload** in the optional preview to test the saved version.

## Layer guide

| Layer | Use it for | KH collision |
| --- | --- | --- |
| Actors | Place the single PlayerStart by its feet. Other characters are visual markers. | Spawn only |
| Markers | Syntax books, open and sealed gates | None |
| OneWay | Resizable lifts and ornate ledges | Jump through from below |
| Solid | Resizable walkable decks and blocks | Solid |
| Paint_OneWay | Hand-painted jump-through surfaces | One-way per occupied cell |
| Paint_Solid | Hand-painted terrain | Solid per occupied cell |
| Scenery | Market stall, lamps, mill hoist, railings and ruins | None |
| Supports | Ladder, rope, beam and pillar | None |
| Paint_Decor | Hand-painted detail | None |
| Foundations | Repeating masonry, structural blocks and windows | Solid |

A deck and its foundation are separate objects. Select both layers when relocating a whole section, or move the pieces in turn. Move or resize an existing entity to change its collision. Painting over it leaves the original collider in place. Hiding a layer in LDtk is an editing aid. The preview and exporter still use its contents.

Choose **Harbor**, **Mill** or **Belfry** pieces to match the surrounding district. The atlas in **Art/Town_16.png** uses 16 px cells, with no spacing or padding. **Art/Atlas.json** lists each sprite's source rectangle in pixels and its placement size. The **Beacon** panorama is a static design reference. The three individual PNG backgrounds and their looping MP4 versions are in **Art/Backdrops**.

## Playtest from the KH project

Use the existing project server. For a fresh extraction, install the locked dependencies once with `npm ci` in the **Game_Project_KH** folder. If your existing server is already running, go straight to step 2.

1. Run `npm run game`. The normal KH game opens first.
2. Open [the LDtk preview](http://localhost:5173/LDtk/index.html) on the same server. If Vite chose a different port, keep that port and use the path `/LDtk/index.html`.
3. Walk with **A / D** or the arrow keys. Jump with **Space**, **W** or **Up**. Hold **Shift** to run.

| Control | Result |
| --- | --- |
| Map | Click near a platform to test from there. This does not change the saved spawn. |
| Spawn | Return to the LDtk player start. |
| Collisions | Reveal solid shapes in mint, one-way surfaces in amber and the player hitbox in white. |
| Motion | Switch the original level from its static panorama to the district video loops and animate the open gate. Playback depends on MP4 support. |
| Reload | Load the latest saved version of the LDtk file. |
| Export KH JSON | Download the selected map's geometry and spawn for the KH editor. |

The preview uses the original character, movement, keyboard, collision, physics, camera and game loop scripts. It has a separate level loader and keeps the camera within the artwork. It does not run the student exercise or the vial API. The ordinary game and KH editor still read their existing level. Ladders, ropes, gates, characters and books are visual placeholders for future game logic.

## Reuse the map

Create another level in this same LDtk project to reuse the palette and layers. Put one **PlayerStart** on **Actors**. Assign a background in the level settings, keep external level files disabled and save. Reload the preview and select the new level from the list. The preview supports the included layer names, tile types and entity definitions.

To export every map without running the browser, use `node LDtk/export.mjs` from the project root. It writes to **LDtk/Exports** and replaces earlier exports with the same names. Use the KH editor's file picker to open a copy. The exporter never writes to **Levels/Level_01.json**.

Keep the LDtk document as the editable master for artwork. The KH JSON format stores the collision rectangles and spawn used by the original game. The bridge retains original object IDs, names and colours through **Source.json**. New objects get new IDs. Adjacent painted cells are merged into rectangles. The export uses the original 32 px KH grid for unchanged geometry and switches to 16 px for half-cell geometry. Edits made later in the KH editor do not sync back to LDtk.

## Original dimensions

The KH map measures 12,000 × 3,000 px. LDtk uses 750 × 188 cells and adds 8 px at the bottom for a height of 3,008 px. The original 335 solid and 28 one-way colliders retain their dimensions. The unchanged map exports at 3,000 px tall. Using the bottom padding for new collision geometry extends the export to 3,008 px.
