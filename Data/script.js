/* ========================================== */
/* GAME LOOP SETTINGS                         */
/* ========================================== */

let Last_Time = null;


/* ========================================== */
/* MAIN GAME LOOP                             */
/* ========================================== */

function Game_Loop(Current_Time)
{
    /* Initialize Frame Time */
    if (Last_Time === null)
    {
        Last_Time = Current_Time;
    }


    /* Calculate Delta Time */
    const Delta_Time = Math.min(
        (Current_Time - Last_Time) / 1000,
        0.05
    );

    Last_Time = Current_Time;


    if (Delta_Time > 0)
    {
        /* Update Horizontal Movement */
        Movement(Delta_Time);


        /* Apply Horizontal Position */
        Render_Character();


        /* Update Character Physics */
        Physics(Delta_Time);


        /* Apply Final Character Position */
        Render_Character();


        /* Update Camera Position */
        Update_Camera(Delta_Time);
    }


    /* Continue Game Loop */
    requestAnimationFrame(Game_Loop);
}


/* ========================================== */
/* INITIALIZE GAME                            */
/* ========================================== */

async function Initialize_Game()
{
    /* Check Editor Preview */
    const Preview =
        new URLSearchParams(location.search)
            .get("preview") === "true";


    /* Show Editor Return Button */
    document.getElementById("Back_To_Editor")
        .hidden = !Preview;


    try
    {
        /* Validate Game References */
        if (
            !Character ||
            !World ||
            !Viewport ||
            !Character_Sprite
        )
        {
            throw new Error(
                "A game element is missing from Data/index.html."
            );
        }


        /* Load Level JSON */
        await Load_Level();


        /* Resolve Spawn Collisions */
        Resolve_Spawn();


        /* Initialize Camera */
        Update_Camera(0, true);


        /* Start Game Loop */
        requestAnimationFrame(Game_Loop);
    }
    catch (Error_Message)
    {
        /* Display Initialization Error */
        const Message =
            document.getElementById("Game_Error");

        Message.textContent =
            "Could not start the game. " +
            Error_Message.message;

        Message.hidden = false;


        /* Log Error Information */
        console.error(Error_Message);
    }
}


/* ========================================== */
/* START GAME                                 */
/* ========================================== */

/* Wait for Game Assets */
if (document.readyState === "complete")
{
    Initialize_Game();
}
else
{
    window.addEventListener(
        "load",
        Initialize_Game,
        { once: true }
    );
}