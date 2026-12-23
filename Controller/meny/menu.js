/* All menu state stays on this launcher page. */

(() => {

    // GET HTML ELEMENTS

    const byId = id => document.getElementById(id);

    const menu = byId("menu");

    const pause = byId("pause");

    const dialog = byId("confirmDialog");

    const status = byId("status");

    const beacon = byId("beacon");

    const actions = Array.from(
        menu.querySelectorAll("[data-action]")
    );

    const action = name => actions.find(
        button => button.dataset.action === name
    );


    // MENU VARIABLES

    let busy = false;

    let pending = null;

    let dragging = null;


    // DISPLAY INFORMATION TO THE PLAYER

    function message(text, error = false) {

        status.textContent = text;

        status.classList.toggle("error", error);

    }


    // UPDATE SAVE AND LOAD BUTTONS

    function updateSaveInfo() {

        action("save").disabled = !KHGame.started;

        byId("SaveInfo").textContent =
            KHGame.started ? "" : "Start a game first";

        try {

            const save = KHSaves.read();

            action("load").disabled = !save;

            byId("LoadInfo").textContent = save

                ? new Date(save.savedAt).toLocaleString(
                    undefined,
                    {
                        month: "short",
                        day: "numeric",
                        hour: "2-digit",
                        minute: "2-digit"
                    }
                )

                : "No save yet";

        } catch (error) {

            action("load").disabled = true;

            byId("LoadInfo").textContent = "Unavailable";

            message(error.message, true);

        }

    }


    // SHOW MAIN MENU OR PAUSE MENU

    function showMenu(screen) {

        KHGame.pause();

        const paused = screen === "paused";

        pause.hidden = true;

        menu.hidden = false;

        menu.dataset.screen = screen;

        byId("menuTitle").textContent =
            paused ? "Paused" : "Main Menu";

        document.title =
            "The Last Beacon · " + byId("menuTitle").textContent;


        // Only show Resume when a game has started

        action("resume").hidden = !KHGame.started;

        byId("resumeLabel").textContent =
            paused ? "Resume" : "Continue";

        action("main").hidden = !paused;


        // Display instructions

        message(

            paused

                ? "Drag an action to the beacon or press Esc to resume."

                : "Drag an action to the beacon and release it there."

        );

        updateSaveInfo();


        // Check if the user opened the HTML directly

        if (location.protocol === "file:") {

            message(
                "Start the project server and open /Controller/meny/index.html there.",
                true
            );

        }

        action(KHGame.started ? "resume" : "new")
            .focus({ preventScroll: true });

    }


    // HIDE MENU AND SHOW GAME

    function showGame() {

        menu.hidden = true;

        pause.hidden = false;

        document.title = "The Last Beacon";

        // Keep Space available for jumping
        // after using a menu button.

        document.activeElement?.blur();

    }


    // START NEW GAME OR LOAD SAVED GAME

    async function launch(save = null) {

        busy = true;

        menu.setAttribute("aria-busy", "true");

        message("Opening The Last Beacon…");

        try {

            await KHGame.start(save);

            if (document.hidden) {

                showMenu("paused");

            } else {

                showGame();

            }

        } catch (error) {

            KHGame.pause();

            message("Unable to start. " + error.message, true);

        } finally {

            busy = false;

            menu.removeAttribute("aria-busy");

        }

    }


    // CONFIRMATION WINDOW
    // A drop that could overwrite progress still needs confirmation.

    function ask(title, description, label, onConfirm) {

        byId("confirmTitle").textContent = title;

        byId("confirmText").textContent = description;

        byId("confirm").textContent = label;

        pending = onConfirm;

        dialog.showModal();

    }


    // CANCEL CONFIRMATION

    byId("cancel").addEventListener("click", () => {

        pending = null;

        dialog.close();

    });


    dialog.addEventListener("cancel", () => {

        pending = null;

    });


    // ACCEPT CONFIRMATION

    byId("confirm").addEventListener("click", () => {

        const run = pending;

        pending = null;

        dialog.close();

        if (run) run();

    });


    // SAVE GAME

    function saveGame() {

        try {

            KHSaves.write(KHGame.snapshot());

            updateSaveInfo();

            message("Game saved in this browser.");

        } catch (error) {

            message(error.message, true);

        }

    }


    // RESUME GAME
    // Escape can resume without dragging a menu button.

    function resumeGame() {

        if (!KHGame.started || KHGame.running) return;

        KHGame.resume();

        showGame();

    }


    // ==================================================
    // INDIVIDUAL BUTTON FUNCTIONS
    // ==================================================

    function runAction(name) {

        // Prevent unavailable actions from running

        if (
            busy ||
            menu.hidden ||
            dialog.open ||
            action(name).disabled ||
            action(name).hidden
        ) return;


        switch (name) {

            // RESUME GAME

            case "resume":

                resumeGame();

                break;


            // NEW GAME

            case "new":

                if (KHGame.started) {

                    ask(

                        "Start a new game?",

                        "Unsaved progress will be lost. Your saved game will stay available.",

                        "New Game",

                        () => launch()

                    );

                } else {

                    launch();

                }

                break;


            // SAVE GAME

            case "save": {

                if (!KHGame.started) return;

                let existing;

                try {

                    existing = KHSaves.read();

                } catch {

                    // A damaged save also needs explicit consent
                    // before replacing it.

                    existing = true;

                }

                if (existing) {

                    ask(

                        "Replace the local save?",

                        "This will replace the one save in this browser with your current progress.",

                        "Replace Save",

                        saveGame

                    );

                } else {

                    saveGame();

                }

                break;

            }


            // LOAD SAVE

            case "load": {

                try {

                    const save = KHSaves.read();

                    if (!save) {

                        updateSaveInfo();

                        message("No save found in this browser.");

                    } else if (KHGame.started) {

                        ask(

                            "Load saved game?",

                            "Your current run will be replaced by the saved game.",

                            "Load Save",

                            () => launch(save)

                        );

                    } else {

                        launch(save);

                    }

                } catch (error) {

                    message(error.message, true);

                }

                break;

            }


            // EDITOR MODE

            case "editor":

                // The editor only opens after a valid drop.

                window.open(

                    "../../Editor/Editor.html",

                    "_blank",

                    "noopener"

                );

                break;


            // RETURN TO MAIN MENU

            case "main":

                showMenu("main");

                break;

        }

    }


    // ==================================================
    // DRAG AND DROP SYSTEM
    // ==================================================


    // CHECK IF THE POINTER IS INSIDE THE DROP AREA

    function overBeacon(event) {

        const rect = beacon.getBoundingClientRect();

        return (

            event.clientX >= rect.left &&

            event.clientX <= rect.right &&

            event.clientY >= rect.top &&

            event.clientY <= rect.bottom

        );

    }


    // START DRAGGING

    function beginDrag(event) {

        const button = event.currentTarget;


        // Prevent dragging disabled or unavailable buttons

        if (

            dragging ||

            busy ||

            menu.hidden ||

            dialog.open ||

            event.button !== 0 ||

            !event.isPrimary ||

            button.disabled ||

            button.hidden

        ) return;


        // Remember which button was selected
        // and where the pointer started

        dragging = {

            button,

            pointer: event.pointerId,

            x: event.clientX,

            y: event.clientY,

            ghost: null

        };


        // Continue receiving pointer events
        // even when leaving the original button

        button.setPointerCapture(event.pointerId);

    }


    // MOVE THE DRAGGED BUTTON

    function moveDrag(event) {

        if (
            !dragging ||
            event.pointerId !== dragging.pointer
        ) return;

        const drag = dragging;


        // Create a visual copy when dragging begins

        if (!drag.ghost) {

            // Ignore clicks and small movements

            if (

                Math.hypot(

                    event.clientX - drag.x,

                    event.clientY - drag.y

                ) < 6

            ) return;


            // Create the moving button preview

            const ghost = document.createElement("div");

            ghost.className = "moving-action";

            ghost.textContent =
                drag.button.querySelector("span").textContent;

            ghost.setAttribute("aria-hidden", "true");

            document.body.append(ghost);

            drag.ghost = ghost;


            // Activate dragging styles

            drag.button.classList.add("moving");

            menu.classList.add("dragging");

        }


        // Follow the pointer

        drag.ghost.style.left = event.clientX + "px";

        drag.ghost.style.top = event.clientY + "px";


        // Highlight DROP ACTION HERE
        // when the pointer is inside it

        beacon.classList.toggle(

            "ready",

            overBeacon(event)

        );

    }


    // RELEASE THE DRAGGED BUTTON

    function finishDrag(event) {

        if (

            !dragging ||

            (event && event.pointerId !== dragging.pointer)

        ) return;


        const { button, ghost, pointer } = dragging;


        // <--- IMPORTANT CHANGE
        // Only a real drag released inside
        // DROP ACTION HERE counts.

        const validDrop =

            ghost &&

            event?.type === "pointerup" &&

            overBeacon(event);


        // Reset dragging information

        dragging = null;


        // Release the pointer

        if (button.hasPointerCapture(pointer)) {

            button.releasePointerCapture(pointer);

        }


        // If there was no moving preview,
        // the user only clicked the button

        if (!ghost) return;


        // Remove the moving preview

        ghost.remove();


        // Reset CSS styles

        button.classList.remove("moving");

        menu.classList.remove("dragging");

        beacon.classList.remove("ready");


        // <--- IMPORTANT CHANGE
        // Only execute the action if the drop was valid

        if (validDrop) {

            runAction(button.dataset.action);

        }

    }


    // ==================================================
    // BUTTON EVENT LISTENERS
    // ==================================================

    for (const button of actions) {

        button.addEventListener(
            "pointerdown",
            beginDrag
        );

        button.addEventListener(
            "pointermove",
            moveDrag
        );

        button.addEventListener(
            "pointerup",
            finishDrag
        );

        button.addEventListener(
            "lostpointercapture",
            finishDrag
        );

        button.addEventListener(
            "pointercancel",
            finishDrag
        );


        // XXX No click event listener here.
        // This prevents normal clicks from starting actions.

    }


    // ==================================================
    // PAUSE SYSTEM
    // ==================================================


    function pauseGame() {

        if (KHGame.running) {

            showMenu("paused");

        }

    }


    // The in-game pause button can still be clicked

    pause.addEventListener("click", pauseGame);


    // KEYBOARD CONTROLS

    window.addEventListener("keydown", event => {

        const toggle =

            event.code === "Escape" ||

            event.code === "KeyP";


        // PAUSE WHILE PLAYING

        if (KHGame.running) {

            if (

                !toggle ||

                event.ctrlKey ||

                event.metaKey ||

                event.altKey

            ) return;


            event.preventDefault();

            event.stopPropagation();


            // Prevent holding Escape from repeatedly pausing

            if (!event.repeat) {

                pauseGame();

            }

            return;

        }


        // Prevent game controls while inside the menu

        event.stopPropagation();

        if (busy || dialog.open) return;


        // CANCEL DRAGGING WITH ESCAPE

        if (dragging) {

            if (event.code === "Escape") {

                event.preventDefault();

                finishDrag();

            }

            return;

        }


        // RESUME GAME WITH ESCAPE OR P

        if (

            toggle &&

            menu.dataset.screen === "paused" &&

            !event.ctrlKey &&

            !event.metaKey &&

            !event.altKey

        ) {

            event.preventDefault();

            if (!event.repeat) {

                resumeGame();

            }

            return;

        }


        // Arrow keys can still highlight buttons.
        // They cannot execute the buttons.

        const direction = {

            ArrowUp: -1,

            ArrowDown: 1

        }[event.code];


        if (direction) {

            event.preventDefault();

            const available = actions.filter(

                item => !item.hidden && !item.disabled

            );

            const index = available.indexOf(
                document.activeElement
            );

            const next =

                (index + direction + available.length)

                % available.length;

            available[next].focus();

        }

    }, true);


    // BLOCK GAME INPUT WHILE PAUSED

    window.addEventListener("keyup", event => {

        if (!KHGame.running) {

            event.stopPropagation();

        }

    }, true);


    // PAUSE WHEN THE USER LEAVES THE WINDOW

    window.addEventListener("blur", () => {

        finishDrag();

        pauseGame();

    });


    // PAUSE WHEN THE USER CHANGES BROWSER TABS

    document.addEventListener("visibilitychange", () => {

        if (document.hidden) {

            finishDrag();

            pauseGame();

        }

    });


    // UPDATE SAVE INFORMATION

    window.addEventListener("storage", () => {

        if (!menu.hidden) {

            updateSaveInfo();

        }

    });


    // ==================================================
    // START WITH THE MAIN MENU
    // ==================================================

    showMenu("main");


})();