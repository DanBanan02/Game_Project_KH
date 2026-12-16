/* ========================================== */
/* IMPORT EDITOR COMPONENTS                   */
/* ========================================== */

import {
    Draw_Grid,
    Snap_To_Grid
} from "./Grid.js";

import { Apply_Tool } from "./Tools.js";

import { History } from "./History.js";


/* ========================================== */
/* EDITOR REFERENCES                          */
/* ========================================== */

/* Get HTML Element */
const byId = id => document.getElementById(id);


/* Canvas References */
const canvas = byId("EditorCanvas");

const ctx = canvas.getContext("2d");


/* Workspace References */
const workspace = byId("Workspace");

const surface = byId("Surface");


/* Editor Tool Buttons */
const buttons = [
    ...document.querySelectorAll("[data-tool]")
];


/* ========================================== */
/* EDITOR SETTINGS                            */
/* ========================================== */

/* Tool Descriptions */
const hints = {

    Solid:
        "Drag to paint solid ground or walls.",

    OneWay:
        "Paint platforms you can jump through from below.",

    Spawn:
        "Click the empty cell just above a platform to place Emo's feet.",

    Erase:
        "Drag to remove individual cells."

};


/* Available Zoom Levels */
const scales = [
    0.25,
    0.5,
    0.75,
    1,
    1.25,
    1.5,
    2
];


/* Current Zoom */
let zoom = 3;


/* Editor State */
let level;
let stroke;
let hover;

let tool = "Solid";


/* Editor History */
let history = new History();


/* Character Preview */
const avatar = new Image();

avatar.onload = render;

avatar.src =
    "../Assets/Character_Sprites/Emo_idle.gif";


/* ========================================== */
/* EDITOR STATUS                              */
/* ========================================== */

/* Update Status Message */
function status(message, error = false)
{
    byId("Status").textContent = message;

    byId("Status").classList.toggle(
        "error",
        error
    );
}


/* ========================================== */
/* LEVEL VALIDATION                           */
/* ========================================== */

/* Validate Imported Level */
function validate(data)
{
    const world = data?.World;


    /* Validate Positive Numbers */
    const positive = value =>
        Number.isSafeInteger(value) && value > 0;


    /* Validate World Dimensions */
    if (
        ![
            world?.Width,
            world?.Height,
            world?.Grid_Size
        ].every(positive) ||

        world.Width > 4000000 ||
        world.Height > 4000000
    )
    {
        throw Error(
            "Check World.Width, Height and Grid_Size in the JSON."
        );
    }


    /* Validate Player Spawn */
    const spawn = data.Player_Spawn;

    if (
        ![spawn?.X, spawn?.Y].every(Number.isFinite) ||

        spawn.X < 0 ||
        spawn.Y < 0 ||

        spawn.X > world.Width ||
        spawn.Y > world.Height
    )
    {
        throw Error(
            "Player_Spawn must be inside the map."
        );
    }


    /* Validate Level Objects */
    if (
        !Array.isArray(data.Objects) ||

        !data.Objects.every(object =>

            object &&

            ["Solid", "OneWay"].includes(object.Type) &&

            [
                object.X,
                object.Y,
                object.Width,
                object.Height
            ].every(Number.isFinite) &&

            object.Width > 0 &&
            object.Height > 0 &&

            typeof object.Color === "string"
        )
    )
    {
        throw Error(
            "Use a KH map with an Objects array of Solid or OneWay rectangles."
        );
    }

    return data;
}


/* ========================================== */
/* EDITOR INFORMATION                         */
/* ========================================== */

function updateInfo()
{
    /* Level Name */
    byId("Name").textContent =
        level.Name || "Level";


    /* World Dimensions */
    byId("Dimensions").textContent =
        level.World.Width +
        " × " +
        level.World.Height;


    /* Grid Size */
    byId("Grid_Size").textContent =
        level.World.Grid_Size + " px";


    /* Spawn Coordinates */
    byId("Spawn").textContent =
        level.Player_Spawn.X +
        ", " +
        level.Player_Spawn.Y;


    /* History Availability */
    byId("Undo").disabled =
        !history.past.length;

    byId("Redo").disabled =
        !history.future.length;


    /* Enable File Controls */
    byId("Save").disabled = false;

    byId("Play").disabled = false;


    /* Zoom Availability */
    byId("Out").disabled =
        zoom === 0;

    byId("In").disabled =
        zoom === scales.length - 1;


    /* Zoom Percentage */
    byId("Percent").textContent =
        scales[zoom] * 100 + "%";
}


/* ========================================== */
/* CANVAS LAYOUT                              */
/* ========================================== */

function layout()
{
    if (!level) return;


    /* Current Zoom Scale */
    const scale = scales[zoom];


    /* Scrolling Surface Dimensions */
    surface.style.width =
        Math.ceil(level.World.Width * scale) + "px";

    surface.style.height =
        Math.ceil(level.World.Height * scale) + "px";


    /* Visible Canvas Dimensions */
    const w = Math.min(
        workspace.clientWidth,
        surface.offsetWidth
    );

    const h = Math.min(
        workspace.clientHeight,
        surface.offsetHeight
    );


    /* Display Pixel Density */
    const ratio = Math.min(
        devicePixelRatio || 1,
        2
    );


    /* Apply Canvas Dimensions */
    canvas.style.width = w + "px";
    canvas.style.height = h + "px";

    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);


    /* Render Updated Canvas */
    render();
}


/* ========================================== */
/* LEVEL RENDERING                            */
/* ========================================== */

function render()
{
    /* Wait for Level Initialization */
    if (!level || !canvas.clientWidth) return;


    /* Current Zoom */
    const scale = scales[zoom];


    /* Visible World Position */
    const x = workspace.scrollLeft / scale;
    const y = workspace.scrollTop / scale;


    /* Visible World Dimensions */
    const width = canvas.clientWidth / scale;
    const height = canvas.clientHeight / scale;


    /* Update Canvas Position */
    canvas.style.left =
        workspace.scrollLeft + "px";

    canvas.style.top =
        workspace.scrollTop + "px";


    /* Calculate Render Scale */
    const ratio = canvas.width / width;


    /* Apply Camera Transformation */
    ctx.setTransform(
        ratio,
        0,
        0,
        ratio,
        -x * ratio,
        -y * ratio
    );


    /* Draw Editor Background */
    ctx.fillStyle = "#202934";

    ctx.fillRect(
        x,
        y,
        width + 1,
        height + 1
    );


    /* Draw Level Objects */
    for (const object of level.Objects)
    {
        /* Ignore Objects Outside View */
        if (
            object.X + object.Width < x ||
            object.Y + object.Height < y ||

            object.X > x + width ||
            object.Y > y + height
        )
        {
            continue;
        }


        /* Draw Object Color */
        ctx.fillStyle = object.Color;

        ctx.fillRect(
            object.X,
            object.Y,
            object.Width,
            object.Height
        );


        /* Draw Platform Surface */
        ctx.fillStyle = object.Type === "OneWay"
            ? "#c4a6ff"
            : "#ffffff42";

        ctx.fillRect(
            object.X,
            object.Y,
            object.Width,
            Math.min(object.Height, 3)
        );
    }


    /* Draw Grid */
    if (byId("Grid").checked)
    {
        Draw_Grid(
            ctx,
            level,
            {
                x,
                y,
                right: x + width,
                bottom: y + height
            },
            scale
        );
    }


    /* Player Spawn Coordinates */
    const { X, Y } = level.Player_Spawn;


    /* Draw Character Preview */
    if (avatar.naturalWidth)
    {
        ctx.drawImage(
            avatar,
            X - 108.5,
            Y - 249,
            225,
            275
        );
    }


    /* Draw Spawn Marker */
    ctx.fillStyle = "#ffbf73";

    ctx.beginPath();

    ctx.moveTo(X - 8, Y + 12);
    ctx.lineTo(X + 8, Y + 12);
    ctx.lineTo(X, Y);

    ctx.fill();


    /* Spawn Label */
    ctx.font = "bold 12px system-ui";

    ctx.textAlign = "center";

    ctx.fillText(
        "SPAWN",
        X,
        Y + 28
    );


    /* Highlight Selected Grid Cell */
    if (hover)
    {
        ctx.strokeStyle = tool === "Erase"
            ? "#ff9ca5"
            : "#98f0ca";

        ctx.lineWidth = 2 / scale;

        ctx.strokeRect(
            hover.x,
            hover.y,
            level.World.Grid_Size,
            level.World.Grid_Size
        );
    }
}


/* ========================================== */
/* EDITOR CAMERA                              */
/* ========================================== */

/* Center Editor on Position */
function center(x, y)
{
    workspace.scrollLeft =
        x * scales[zoom] -
        workspace.clientWidth / 2;

    workspace.scrollTop =
        y * scales[zoom] -
        workspace.clientHeight / 2;

    render();
}


/* Locate Player Spawn */
function findSpawn()
{
    if (level)
    {
        center(
            level.Player_Spawn.X,
            level.Player_Spawn.Y - 110
        );
    }
}


/* Change Editor Zoom */
function changeZoom(step)
{
    if (!level) return;


    /* Preserve Current View Center */
    const x =
        (
            workspace.scrollLeft +
            workspace.clientWidth / 2
        ) / scales[zoom];

    const y =
        (
            workspace.scrollTop +
            workspace.clientHeight / 2
        ) / scales[zoom];


    /* Limit Zoom Range */
    zoom = Math.max(
        0,
        Math.min(
            scales.length - 1,
            zoom + step
        )
    );


    /* Update Editor */
    layout();

    center(x, y);

    updateInfo();
}


/* ========================================== */
/* OPEN LEVEL                                 */
/* ========================================== */

function openLevel(data)
{
    /* Validate Level Data */
    level = validate(data);


    /* Reset History */
    history = new History();


    /* Initialize Editor */
    updateInfo();

    layout();

    findSpawn();


    /* Update Status */
    status("Scroll to explore · Drag to paint");
}


/* ========================================== */
/* TOOL SELECTION                             */
/* ========================================== */

function select(button)
{
    /* Set Current Tool */
    tool = button.dataset.tool;


    /* Highlight Selected Tool */
    for (const item of buttons)
    {
        item.setAttribute(
            "aria-pressed",
            String(item === button)
        );
    }


    /* Update Tool Description */
    byId("Hint").textContent = hints[tool];
}


/* ========================================== */
/* POINTER INPUT                              */
/* ========================================== */

function pointer(event)
{
    if (!level) return;


    /* Get Editor Boundaries */
    const rect = surface.getBoundingClientRect();

    const size = level.World.Grid_Size;


    /* Calculate Grid Coordinates */
    const x = Snap_To_Grid(
        (event.clientX - rect.left) / scales[zoom],
        size
    );

    const y = Snap_To_Grid(
        (event.clientY - rect.top) / scales[zoom],
        size
    );


    /* Store Hover Position */
    hover = { x, y };


    /* Display Mouse Coordinates */
    byId("Coordinates").textContent =
        "X " + x + "   Y " + y;


    /* Apply Current Drawing Tool */
    if (stroke && stroke.id === event.pointerId)
    {
        const prev = stroke.last || hover;


        /* Prevent Gaps During Fast Drawing */
        const steps = Math.max(
            1,
            Math.max(
                Math.abs(x - prev.x),
                Math.abs(y - prev.y)
            ) / size
        );


        /* Draw Between Previous and Current Cell */
        if (
            !stroke.last ||
            prev.x !== x ||
            prev.y !== y
        )
        {
            for (let i = 1; i <= steps; i++)
            {
                const col = Math.round(
                    (
                        prev.x +
                        (x - prev.x) * i / steps
                    ) / size
                );

                const row = Math.round(
                    (
                        prev.y +
                        (y - prev.y) * i / steps
                    ) / size
                );


                /* Apply Selected Tool */
                Apply_Tool(
                    level,
                    tool,
                    col * size,
                    row * size
                );
            }
        }


        /* Remember Previous Cell */
        stroke.last = hover;
    }

    render();
}


/* Finish Drawing */
function finish()
{
    if (!stroke) return;


    /* Save Drawing History */
    history.save(
        stroke.before,
        level
    );


    /* Reset Drawing State */
    stroke = null;


    /* Refresh Editor Information */
    updateInfo();

    status(
        "Draft in this tab · Export JSON to keep your edits"
    );
}


/* ========================================== */
/* MOUSE EVENTS                               */
/* ========================================== */

/* Start Drawing */
canvas.onpointerdown = event => {

    if (
        !level ||
        stroke ||
        event.button !== 0
    )
    {
        return;
    }


    canvas.setPointerCapture(event.pointerId);


    /* Save Initial State */
    stroke = {
        id: event.pointerId,
        before: JSON.stringify(level)
    };

    pointer(event);
};


/* Continue Drawing */
canvas.onpointermove = pointer;


/* Stop Drawing */
canvas.onpointerup = event => {

    pointer(event);

    finish();

};


/* Cancel Drawing */
canvas.onpointercancel =
    canvas.onlostpointercapture = finish;


/* Remove Hover Highlight */
canvas.onpointerleave = () => {

    hover = null;

    render();

};


/* Update Scrolling */
workspace.onscroll = () => {

    hover = null;

    render();

};


/* Update Canvas When Resizing */
new ResizeObserver(layout).observe(workspace);


/* ========================================== */
/* EDITOR BUTTONS                             */
/* ========================================== */

/* Grid Visibility */
byId("Grid").onchange = render;


/* Find Player Spawn */
byId("Center").onclick = findSpawn;


/* Zoom Controls */
byId("In").onclick = () => changeZoom(1);

byId("Out").onclick = () => changeZoom(-1);


/* Tool Selection */
for (const button of buttons)
{
    button.onclick = () => select(button);
}


/* ========================================== */
/* UNDO AND REDO                              */
/* ========================================== */

function undo(redo)
{
    if (!level || stroke) return;


    /* Restore History */
    level = history.move(level, redo);


    /* Refresh Editor */
    updateInfo();

    render();
}


/* Undo Button */
byId("Undo").onclick = () => undo(false);


/* Redo Button */
byId("Redo").onclick = () => undo(true);


/* ========================================== */
/* KEYBOARD SHORTCUTS                         */
/* ========================================== */

window.addEventListener("keydown", event => {

    /* History Shortcuts */
    if (event.ctrlKey || event.metaKey)
    {
        if (
            ["z", "y"].includes(
                event.key.toLowerCase()
            )
        )
        {
            event.preventDefault();

            undo(
                event.shiftKey ||
                event.key.toLowerCase() === "y"
            );
        }
    }

    /* Tool Shortcuts */
    else if (/^[1-4]$/.test(event.key))
    {
        select(
            buttons[Number(event.key) - 1]
        );
    }

});


/* ========================================== */
/* IMPORT LEVEL                               */
/* ========================================== */

byId("Open").onclick = () => {

    byId("Load").click();

};


byId("Load").onchange = async event => {

    /* Selected JSON File */
    const file = event.target.files[0];

    if (!file) return;


    try
    {
        /* Read Level Data */
        const data = JSON.parse(
            await file.text()
        );

        openLevel(data);
    }
    catch (error)
    {
        status(
            "Could not open level. " + error.message,
            true
        );
    }


    /* Reset File Input */
    event.target.value = "";

};


/* ========================================== */
/* EXPORT LEVEL                               */
/* ========================================== */

byId("Save").onclick = () => {

    /* Convert Level to JSON */
    const file = new Blob(
        [JSON.stringify(level, null, 4)],
        { type: "application/json" }
    );


    /* Create Download Link */
    const link = document.createElement("a");

    link.href = URL.createObjectURL(file);

    link.download =
        (level.Name || "Level_01") + ".json";


    /* Download Level */
    link.click();


    /* Release Temporary File */
    setTimeout(
        () => URL.revokeObjectURL(link.href),
        2000
    );


    status(
        "Export requested · Replace Levels/Level_01.json to update the game"
    );

};


/* ========================================== */
/* PLAY LEVEL                                 */
/* ========================================== */

byId("Play").onclick = () => {

    try
    {
        /* Store Temporary Level */
        sessionStorage.setItem(
            "Editor_Level",
            JSON.stringify(level)
        );


        /* Open Game Preview */
        location.assign(
            "/Data/index.html?preview=true"
        );
    }
    catch (error)
    {
        status(
            "Unable to save the preview. " + error.message,
            true
        );
    }

};


/* ========================================== */
/* INITIALIZE EDITOR                          */
/* ========================================== */

async function start()
{
    /* Check for Returning Preview */
    const resume =
        new URLSearchParams(location.search)
            .get("resume") === "true";


    /* Restore Previous Draft */
    const draft =
        resume && sessionStorage.getItem(
            "Editor_Level"
        );


    if (draft)
    {
        return openLevel(JSON.parse(draft));
    }


    /* Load Default Level */
    const response = await fetch(
        "/Levels/Level_01.json",
        {
            cache: "no-store"
        }
    );


    /* Validate File Request */
    if (!response.ok)
    {
        throw Error(
            "Could not load Levels/Level_01.json."
        );
    }


    /* Open Default Level */
    openLevel(await response.json());
}


/* Start Editor */
start().catch(error => {

    byId("Name").textContent =
        "No level loaded";

    status(
        error.message +
        " Use Open JSON to choose a level.",
        true
    );

});