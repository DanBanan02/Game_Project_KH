/* Camera References */
const Viewport = document.querySelector(".Viewport");
const World = document.querySelector(".World");
const Character_Sprite = document.querySelector(".EmoIdle");

/* Camera Position */
let Camera_X = 0;
let Camera_Y = 0;

/* Camera Settings */
let Camera_Smoothness = 8;

/* Character Focus Point */
let Camera_Focus_X = 0.5;
let Camera_Focus_Y = 0.30;


/* Update Camera Position */
function Update_Camera(Delta_Time, Snap = false)
{
    /* Get Element Boundaries */
    const Viewport_Box = Viewport.getBoundingClientRect();
    const Sprite_Box = Character_Sprite.getBoundingClientRect();

    /* Calculate Viewport Center */
    const Center_X = Viewport_Box.left
        + Viewport_Box.width / 2;

    const Center_Y = Viewport_Box.top
        + Viewport_Box.height / 2;

    /* Calculate Character Focus Point */
    const Focus_X = Sprite_Box.left
        + Sprite_Box.width * Camera_Focus_X;

    const Focus_Y = Sprite_Box.top
        + Sprite_Box.height * Camera_Focus_Y;

    /* Calculate Target Camera Position */
    const Target_X = Camera_X + Center_X - Focus_X;
    const Target_Y = Camera_Y + Center_Y - Focus_Y;

    /* Calculate Camera Smoothing */
    const Smoothness = Snap
        ? 1
        : 1 - Math.exp(-Camera_Smoothness * Delta_Time);

    /* Update Camera Coordinates */
    Camera_X += (Target_X - Camera_X) * Smoothness;
    Camera_Y += (Target_Y - Camera_Y) * Smoothness;

    /* Apply Camera Position */
    World.style.transform =
        `translate(${Camera_X}px, ${Camera_Y}px)`;
}