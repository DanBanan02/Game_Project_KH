/* ========================================== */
/* TILE REMOVAL                               */
/* ========================================== */

/* Preserve Object Parts Outside Erased Cell */
function Cut_Cell(object, x, y, width, height)
{
    /* Calculate Overlapping Boundaries */
    const left = Math.max(object.X, x);

    const top = Math.max(object.Y, y);

    const right = Math.min(
        object.X + object.Width,
        x + width
    );

    const bottom = Math.min(
        object.Y + object.Height,
        y + height
    );


    /* Ignore Non-Overlapping Objects */
    if (left >= right || top >= bottom)
    {
        return [object];
    }


    /* Remaining Object Parts */
    const parts = [];


    /* Create Remaining Rectangle */
    function Keep(X, Y, Width, Height)
    {
        if (Width <= 0 || Height <= 0) return;

        const ID = parts.length
            ? crypto.randomUUID()
            : object.ID;

        parts.push({
            ...object,
            ID,
            X,
            Y,
            Width,
            Height
        });
    }


    /* Preserve Upper Section */
    Keep(
        object.X,
        object.Y,
        object.Width,
        top - object.Y
    );


    /* Preserve Lower Section */
    Keep(
        object.X,
        bottom,
        object.Width,
        object.Y + object.Height - bottom
    );


    /* Preserve Left Section */
    Keep(
        object.X,
        top,
        left - object.X,
        bottom - top
    );


    /* Preserve Right Section */
    Keep(
        right,
        top,
        object.X + object.Width - right,
        bottom - top
    );

    return parts;
}


/* ========================================== */
/* APPLY EDITOR TOOL                          */
/* ========================================== */

export function Apply_Tool(level, tool, x, y)
{
    /* World Dimensions */
    const {
        Width,
        Height,
        Grid_Size
    } = level.World;


    /* Prevent Drawing Outside World */
    if (
        x < 0 ||
        y < 0 ||
        x >= Width ||
        y >= Height
    )
    {
        return;
    }


    /* Calculate Tile Dimensions */
    const w = Math.min(Grid_Size, Width - x);

    const h = Math.min(Grid_Size, Height - y);


    /* Set Player Spawn */
    if (tool === "Spawn")
    {
        level.Player_Spawn = {
            X: x + w / 2,
            Y: y + h
        };

        return;
    }


    /* Remove Previous Tile Material */
    level.Objects = level.Objects.flatMap(
        object => Cut_Cell(object, x, y, w, h)
    );


    /* Stop After Erasing */
    if (tool === "Erase") return;


    /* Create New Tile */
    level.Objects.push({

        ID: crypto.randomUUID(),

        Name: tool,
        Type: tool,

        X: x,
        Y: y,

        Width: w,
        Height: h,

        Color: tool === "Solid"
            ? "#659744"
            : "#7952B3"

    });
}