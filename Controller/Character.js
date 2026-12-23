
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


    // Walking Animation
    Walk: [
        "limp/bleeding_limp_01.png",
        "limp/bleeding_limp_02.png",
        "limp/bleeding_limp_03.png",
        "limp/bleeding_limp_04.png"
    ],


    // Running Animation
    Run: [
        "run/bleeding_run_01.png",
        "run/bleeding_run_02.png",
        "run/bleeding_run_03.png",
        "run/bleeding_run_04.png",
        "run/bleeding_run_05.png",
        "run/bleeding_run_06.png",
        "run/bleeding_run_07.png",
        "run/bleeding_run_08.png"
    ],


    // Crouching Animation
    Crouch: null,


    // Sliding Animation
    Slide: [
        "slide/bleeding_slide_01.png",
        "slide/bleeding_slide_02.png",
        "slide/bleeding_slide_03.png",
        "slide/bleeding_slide_04.png"
    ],


    // Climbing Animation
    Climb: null,


    // Jump Animation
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
/* WALK ANIMATION                             */
/* ========================================== */

// Remember when walking started
let Walk_Start = 0;


// Time between walking frames in milliseconds
const Walk_Frame_MS = 150;


function Walk_Animation()
{
    // Get the current time
    const Now = performance.now();


    // Restart animation when walking begins
    if (!Animations.Walk.includes(Current_Animation))
    {
        Walk_Start = Now;
    }


    // Calculate the current walking frame
    const Frame = Math.floor(

        (Now - Walk_Start) / Walk_Frame_MS

    ) % Animations.Walk.length;


    // Display the selected walking frame
    Change_Animation(Animations.Walk[Frame]);
}


/* ========================================== */
/* RUN ANIMATION                              */
/* ========================================== */

// Remember when running started
let Run_Start = 0;


// Time between running frames in milliseconds
const Run_Frame_MS = 80;


function Run_Animation()
{
    // Get the current time
    const Now = performance.now();


    // Restart animation when running begins
    if (!Animations.Run.includes(Current_Animation))
    {
        Run_Start = Now;
    }


    // Calculate the current running frame
    const Frame = Math.floor(

        (Now - Run_Start) / Run_Frame_MS

    ) % Animations.Run.length;


    // Display the selected running frame
    Change_Animation(Animations.Run[Frame]);
}


/* ========================================== */
/* SLIDE ANIMATION                            */
/* ========================================== */

function Slide_Animation()
{
    // Get the sliding animation frames
    const Frames = Animations.Slide;


    // Calculate the current sliding frame
    const Frame = Math.min(

        Math.floor(Player.Move_Progress * Frames.length),

        Frames.length - 1

    );


    // Display the selected sliding frame
    Change_Animation(Frames[Frame]);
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
        Slide_Animation(); 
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
        Run_Animation();
    }


    // Walking
    else if (Player.Horizontal_Speed > 0)
    {
        Walk_Animation();
    }


    // Standing Still
    else
    {
        Change_Animation(Animations.Idle);
    }
}