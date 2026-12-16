/* Collision References */
let Colliders = [];


/* Collision Settings */
const Collision_Epsilon = 0.01;


/* ========================================== */
/* CHARACTER AND OBJECT HITBOXES              */
/* ========================================== */

function Get_Hitbox(Element)
{
    /* Element Boundaries */
    const Box = Element.getBoundingClientRect();


    /* Hitbox Offsets */
    const Top =
        Number(Element.dataset.hitboxTop) || 0;

    const Bottom =
        Number(Element.dataset.hitboxBottom) || 0;

    const Left =
        Number(Element.dataset.hitboxLeft) || 0;

    const Right =
        Number(Element.dataset.hitboxRight) || 0;


    /* Adjust Collision Boundaries */
    return {

        top: Box.top + Top,
        bottom: Box.bottom - Bottom,

        left: Box.left + Left,
        right: Box.right - Right,

        width: Box.width - Left - Right,
        height: Box.height - Top - Bottom

    };
}


/* ========================================== */
/* COLLISION SURFACES                         */
/* ========================================== */

function Get_Surfaces()
{
    const Surfaces = [];


    /* Loop Through Generated Colliders */
    for (const Collider of Colliders)
    {
        const Box = Get_Hitbox(Collider);


        /* Ignore Invalid Hitboxes */
        if (Box.width <= 0 || Box.height <= 0)
        {
            continue;
        }


        /* Store Collision Surface */
        Surfaces.push({

            Box: Box,

            OneWay:
                Collider.classList.contains("OneWay")

        });
    }

    return Surfaces;
}


/* ========================================== */
/* OVERLAP DETECTION                          */
/* ========================================== */

/* Horizontal Overlap */
function Overlap_X(A, B)
{
    return A.right > B.left + Collision_Epsilon &&
           A.left < B.right - Collision_Epsilon;
}


/* Vertical Overlap */
function Overlap_Y(A, B)
{
    return A.bottom > B.top + Collision_Epsilon &&
           A.top < B.bottom - Collision_Epsilon;
}


/* ========================================== */
/* HORIZONTAL COLLISION                       */
/* ========================================== */

function Check_Collision_X(Distance_X)
{
    /* Character Hitbox */
    const Character_Box = Get_Hitbox(Character);

    let Distance = Distance_X;


    /* Check Collision Surfaces */
    for (const Surface of Get_Surfaces())
    {
        const Box = Surface.Box;


        /* Ignore One-Way Platform Sides */
        if (Surface.OneWay) continue;


        /* Check Vertical Overlap */
        if (!Overlap_Y(Character_Box, Box))
        {
            continue;
        }


        /* Right Collision */
        if (
            Distance_X > 0 &&

            Character_Box.right <=
                Box.left + Collision_Epsilon &&

            Character_Box.right + Distance_X >=
                Box.left
        )
        {
            Distance = Math.min(

                Distance,

                Math.max(
                    0,
                    Box.left - Character_Box.right
                )

            );
        }


        /* Left Collision */
        if (
            Distance_X < 0 &&

            Character_Box.left >=
                Box.right - Collision_Epsilon &&

            Character_Box.left + Distance_X <=
                Box.right
        )
        {
            Distance = Math.max(

                Distance,

                Math.min(
                    0,
                    Box.right - Character_Box.left
                )

            );
        }
    }

    return Distance;
}


/* ========================================== */
/* VERTICAL COLLISION                         */
/* ========================================== */

function Check_Collision_Y(Distance_Y)
{
    /* Character Hitbox */
    const Character_Box = Get_Hitbox(Character);

    let Distance = Distance_Y;
    let Hit = false;


    /* Check Collision Surfaces */
    for (const Surface of Get_Surfaces())
    {
        const Box = Surface.Box;


        /* Check Horizontal Overlap */
        if (!Overlap_X(Character_Box, Box))
        {
            continue;
        }


        /* Ground and Platform Landing */
        if (
            Distance_Y > 0 &&

            Character_Box.bottom <=
                Box.top + Collision_Epsilon &&

            Character_Box.bottom + Distance_Y >=
                Box.top
        )
        {
            Distance = Math.min(

                Distance,

                Box.top - Character_Box.bottom

            );

            Hit = true;
        }


        /* Ignore One-Way Platform Undersides */
        if (Surface.OneWay) continue;


        /* Ceiling Collision */
        if (
            Distance_Y < 0 &&

            Character_Box.top >=
                Box.bottom - Collision_Epsilon &&

            Character_Box.top + Distance_Y <=
                Box.bottom
        )
        {
            Distance = Math.max(

                Distance,

                Box.bottom - Character_Box.top

            );

            Hit = true;
        }
    }


    /* Return Collision Result */
    return {

        Distance: Distance,
        Hit: Hit

    };
}


/* ========================================== */
/* SPAWN COLLISION                            */
/* ========================================== */

function Resolve_Spawn()
{
    /* Check Overlapping Surfaces */
    for (
        let Index = 0;
        Index < Colliders.length;
        Index++
    )
    {
        const Character_Box =
            Get_Hitbox(Character);

        let Correction_Y = 0;


        /* Check Each Collision Surface */
        for (const Surface of Get_Surfaces())
        {
            /* Ignore Overhead One-Way Platforms */
            if (Surface.OneWay) continue;

            const Box = Surface.Box;


            /* Check Hitbox Overlap */
            if (
                Overlap_X(Character_Box, Box) &&
                Overlap_Y(Character_Box, Box)
            )
            {
                Correction_Y = Math.min(

                    Correction_Y,

                    Box.top - Character_Box.bottom

                );
            }
        }


        /* Stop When No Overlap Exists */
        if (Correction_Y === 0) break;


        /* Correct Character Position */
        Player.Position_Y += Correction_Y;


        /* Render Corrected Character */
        Render_Character();
    }
}