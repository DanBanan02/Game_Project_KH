/* Game Loop Variables */
let Last_Time = null;


/* Main Game Loop */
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


/* Initialize Game */
function Initialize_Game()
{
    /* Validate Game References */
    if (!Character || !World || !Viewport || !Character_Sprite)
    {
        console.error("Error | Game Element Not Found");
        return;
    }

    /* Apply Starting Position */
    Render_Character();

    /* Resolve Spawn Collisions */
    Resolve_Spawn();

    /* Set Initial Camera Position */
    Update_Camera(0, true);

    /* Initialization Messages */
    console.log("Game | Initialized");
    console.log("Character | Loaded");
    console.log("Camera | Initialized");
    console.log("Colliders | " + Get_Surfaces().length);

    /* Start Game Loop */
    requestAnimationFrame(Game_Loop);
}


/* Wait for Game Assets */
if (document.readyState === "complete")
{
    Initialize_Game();
}
else
{
    window.addEventListener("load", Initialize_Game, {
        once: true
    });
}