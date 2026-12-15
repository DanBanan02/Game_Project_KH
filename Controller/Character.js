/* Character Reference */
const Character = document.querySelector(".Emo_Character");

/* Character Properties */
const Player = {

    /* Movement */
    Axis: 0,
    Speed: 240,

    /* Position */
    Position_X: 450,
    Position_Y: 2,

    /* Physics */
    Velocity_Y: 0,
    Gravity: 1800,
    Jump_Force: 720,

    /* Character State */
    Grounded: false

};


/* Update Character Position */
function Render_Character()
{
    Character.style.transform =
        `translate(${Player.Position_X}px, ${Player.Position_Y}px)`;
}