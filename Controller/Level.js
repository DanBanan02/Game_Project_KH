/* Load Game Level */
async function Load_Level()
{
    /* Read URL Parameters */
    const Parameters = new URLSearchParams(
        window.location.search
    );

    const Preview = Parameters.get("preview");

    let Level;


    /* Load Editor Preview */
    if (Preview === "true")
    {
        const Draft = sessionStorage.getItem(
            "Editor_Level"
        );


        /* Validate Preview Data */
        if (!Draft)
        {
            throw new Error(
                "No preview found. Open the editor and press Play in this tab."
            );
        }


        /* Parse Editor Level */
        Level = JSON.parse(Draft);
    }
    else
    {
        /* Load Saved Level */
        const Response = await fetch(
            "/Levels/Level_01.json",
            {
                cache: "no-store"
            }
        );


        /* Validate File Request */
        if (!Response.ok)
        {
            throw new Error(
                "Check Levels/Level_01.json (HTTP " +
                Response.status + ")."
            );
        }

        Level = await Response.json();
    }


    /* Validate Level Structure */
    if (
        !Level?.World ||
        !Level.Player_Spawn ||
        !Array.isArray(Level.Objects)
    )
    {
        throw new Error(
            "The level needs World, Player_Spawn and Objects."
        );
    }


    /* Apply World Dimensions */
    World.style.width =
        `${Level.World.Width}px`;

    World.style.height =
        `${Level.World.Height}px`;


    /* Apply Background Color */
    Viewport.style.backgroundColor =
        Level.World.Background;


    /* Get Level Container */
    const Geometry =
        document.querySelector(".Level_Geometry");


    /* Remove Previous Geometry */
    Geometry.replaceChildren();


    /* Generate Level Objects */
    for (const Object of Level.Objects)
    {
        const Element = document.createElement("div");


        /* Assign Collision Type */
        Element.className = Object.Type === "OneWay"
            ? "OneWay"
            : "Collider";


        /* Apply Object Position */
        Element.style.left =
            `${Object.X}px`;

        Element.style.top =
            `${Object.Y}px`;


        /* Apply Object Dimensions */
        Element.style.width =
            `${Object.Width}px`;

        Element.style.height =
            `${Object.Height}px`;


        /* Apply Object Color */
        Element.style.backgroundColor =
            Object.Color;


        /* Insert Object Into World */
        Geometry.appendChild(Element);
    }


    /* Refresh Collision References */
    Colliders = Geometry.querySelectorAll(
        ".Collider, .OneWay"
    );


    /* Reset Character Position */
    Player.Position_X = 0;
    Player.Position_Y = 0;

    Render_Character();


    /* Get Character and World Boundaries */
    const Player_Box = Get_Hitbox(Character);

    const World_Box = World.getBoundingClientRect();


    /* Align Character Horizontally */
    Player.Position_X =
        Level.Player_Spawn.X +
        World_Box.left -
        (Player_Box.left + Player_Box.right) / 2;


    /* Align Character Feet */
    Player.Position_Y =
        Level.Player_Spawn.Y +
        World_Box.top -
        Player_Box.bottom;


    /* Reset Vertical Physics */
    Player.Velocity_Y = 0;
    Player.Grounded = false;


    /* Apply Spawn Position */
    Render_Character();


    console.log("Level Loaded | " + Level.Name);
}