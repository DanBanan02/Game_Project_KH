/* ========================================== */
/* CHARACTER REFERENCE                        */
/* ========================================== */

const Character = document.querySelector(".Emo_Character");


/* ========================================== */
/* CHARACTER PROPERTIES                       */
/* ========================================== */

const Player = {

    // Movement
    Axis: 0,
    Speed: 240,
    Horizontal_Speed: 0,
    Facing_Direction: 1,

    // Position
    Position_X: 450,
    Position_Y: 2,

    // Physics
    Velocity_Y: 0,
    Gravity: 1800,
    Jump_Force: 840,
    Grounded: false,

    // Special Movements
    Active_Move: null,
    Move_Elapsed_Seconds: 0,
    Move_Progress: 0,
    Climb_Path: null

};


/* ========================================== */
/* CHARACTER ANIMATIONS                       */
/* ========================================== */

// Character Animation Folder
const Animation_Folder = "/Assets/Character_Sprites/";


// Character Animation Files
const Animations = {

    // Standing Still
    Idle: "Emo_idle.gif",

    // Movement
    Walk: null,
    Run: null,

    // Special Movements
    Crouch: null,
    Slide: null,
    Climb: null,

    // Jump Animation Frames
    Jump: [
        "Jump/bleeding_jump_01.jpg",
        "Jump/bleeding_jump_02.jpg",
        "Jump/bleeding_jump_03.jpg",
        "Jump/bleeding_jump_04.jpg"
    ]

};


// Current Animation
let Current_Animation = Animations.Idle;


/* ========================================== */
/* PRELOAD JUMP ANIMATIONS                    */
/* ========================================== */

// Load jump images before they are needed
const Jump_Images = Animations.Jump.map(Frame => {

    const Sprite = new Image();


    // Display loading errors
    Sprite.onerror = () => {

        console.error("Failed to load | " + Sprite.src);

    };


    // Load animation frame
    Sprite.src = Animation_Folder + Frame;


    return Sprite;

});


/* ========================================== */
/* UPDATE CHARACTER POSITION                  */
/* ========================================== */

function Render_Character()
{
    // Apply horizontal and vertical position
    Character.style.transform =
        `translate(${Player.Position_X}px, ${Player.Position_Y}px)`;
}


/* ========================================== */
/* CHANGE CHARACTER ANIMATION                 */
/* ========================================== */

function Change_Animation(Animation_File)
{
    // Use Idle when an animation is unavailable
    if (!Animation_File)
    {
        Animation_File = Animations.Idle;
    }


    // Prevent loading multiple images as one file
    if (Array.isArray(Animation_File)) return;


    // Prevent restarting the same animation
    if (Current_Animation === Animation_File) return;


    // Update current animation
    Current_Animation = Animation_File;


    // Display the selected animation
    Character_Sprite.src =
        Animation_Folder + Animation_File;


    // Display current animation in console
    console.log("Animation | " + Animation_File);
}


/* ========================================== */
/* JUMP ANIMATION                             */
/* ========================================== */

function Jump_Animation()
{
    // Frame 1 - Takeoff
    if (Player.Velocity_Y < -500)
    {
        Change_Animation(Animations.Jump[0]);
    }


    // Frame 2 - Moving Upwards
    else if (Player.Velocity_Y < -150)
    {
        Change_Animation(Animations.Jump[1]);
    }


    // Frame 3 - Highest Point
    else if (Player.Velocity_Y < 150)
    {
        Change_Animation(Animations.Jump[2]);
    }


    // Frame 4 - Falling Downwards
    else
    {
        Change_Animation(Animations.Jump[3]);
    }
}


/* ========================================== */
/* UPDATE CHARACTER ANIMATION                 */
/* ========================================== */

function Animate_Character()
{
    // Face movement direction
    Character_Sprite.style.transform =
        `scaleX(${Player.Facing_Direction})`;


    // Climbing
    if (Player.Active_Move === "Climb")
    {
        Change_Animation(Animations.Climb);
    }


    // Sliding
    else if (Player.Active_Move === "Slide")
    {
        Change_Animation(Animations.Slide);
    }


    // Crouching
    else if (Player.Active_Move === "Crouch")
    {
        Change_Animation(Animations.Crouch);
    }


    // Jumping and Falling
    else if (!Player.Grounded)
    {
        Jump_Animation();
    }


    // Running
    else if (
        Player.Horizontal_Speed > 0 &&
        (Keys.ShiftLeft || Keys.ShiftRight)
    )
    {
        Change_Animation(Animations.Run);
    }


    // Walking
    else if (Player.Horizontal_Speed > 0)
    {
        Change_Animation(Animations.Walk);
    }


    // Standing Still
    else
    {
        Change_Animation(Animations.Idle);
    }
}