/* ========================================== */
/* GRID SNAPPING                              */
/* ========================================== */

/* Snap Position to Grid */
export function Snap_To_Grid(position, size)
{
    return Math.floor(position / size) * size;
}


/* ========================================== */
/* GRID RENDERING                             */
/* ========================================== */

/* Draw Visible Grid Lines */
export function Draw_Grid(ctx, level, view, scale)
{
    /* Grid Dimensions */
    const step = level.World.Grid_Size;

    const major = step * 4;


    /* Draw Minor and Major Grid Lines */
    for (const size of [step, major])
    {
        /* Hide Extremely Small Grid Lines */
        if (size * scale < 5) continue;

        ctx.beginPath();


        /* Vertical Grid Lines */
        for (
            let x = Snap_To_Grid(view.x, size);
            x <= view.right;
            x += size
        )
        {
            ctx.moveTo(x, view.y);
            ctx.lineTo(x, view.bottom);
        }


        /* Horizontal Grid Lines */
        for (
            let y = Snap_To_Grid(view.y, size);
            y <= view.bottom;
            y += size
        )
        {
            ctx.moveTo(view.x, y);
            ctx.lineTo(view.right, y);
        }


        /* Grid Appearance */
        ctx.lineWidth = 1 / scale;

        ctx.strokeStyle = size === step
            ? "#b3d0e21b"
            : "#b3d0e225";


        /* Render Grid */
        ctx.stroke();
    }
}