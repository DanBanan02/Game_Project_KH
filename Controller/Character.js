/* Character Reference */
const Character = document.querySelector(".Emo_Character");


/* Character Properties */
const Player = {

    // Movement
    Axis: 0,
    Speed: 240,
    Horizontal_Speed: 0,
    Facing_Direction: 1, // -1 = Left, 1 = Right

    // Position
    Position_X: 450,
    Position_Y: 2,

    // Physics
    Velocity_Y: 0,
    Gravity: 1800,
    Jump_Force: 840,
    Grounded: false,

    // Crouching, Sliding and Climbing
    Active_Move: null,
    Move_Elapsed_Seconds: 0,
    Move_Progress: 0,
    Climb_Path: null
};


/* Update Character Position */
function Render_Character()
{
    Character.style.transform =
        `translate(${Player.Position_X}px, ${Player.Position_Y}px)`;
}


/* Update Character Direction */
function Animate_Character()
{
    Character_Sprite.style.transform =
        `scaleX(${Player.Facing_Direction})`;
}