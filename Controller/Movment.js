/* ========================================== */
/* MOVEMENT SETTINGS                          */
/* ========================================== */

// Running
const Run_Multiplier = 2.4;


// Crouching
const Crouch_Walk_Speed = 105;
const Crouch_Hitbox_Height = 104;


// Sliding
const Slide_Duration_Seconds = 0.48;

// Lose 72% of the starting speed
const Slide_Speed_Loss = 0.72;


// Climbing
const Climb_Duration_Seconds = 0.48;
const Max_Ledge_Height = 128;
const Max_Distance_To_Ledge = 12;


/* ========================================== */
/* CHARACTER HITBOX SETTINGS                  */
/* ========================================== */

// Normal standing hitbox
const Standing_Top_Offset =
    Number(Character.dataset.hitboxTop);


// Distance between the feet and sprite bottom
const Feet_Offset =
    Number(Character.dataset.hitboxBottom);


// Smaller hitbox when crouching or sliding
const Crouching_Top_Offset =
    Character.offsetHeight -
    Feet_Offset -
    Crouch_Hitbox_Height;


/* ========================================== */
/* CHANGE CHARACTER MOVEMENT                  */
/* ========================================== */

function Change_Move(New_Move)
{
    // Prevent restarting the same movement
    if (Player.Active_Move === New_Move) return;


    // Update movement
    Player.Active_Move = New_Move;


    // Reset movement timer
    Player.Move_Elapsed_Seconds = 0;

    Player.Move_Progress = 0;


    // Check whether a smaller hitbox is needed
    const Needs_Low_Hitbox =
        New_Move === "Crouch" ||
        New_Move === "Slide";


    // Change hitbox without moving the feet
    Character.dataset.hitboxTop =
        Needs_Low_Hitbox
            ? Crouching_Top_Offset
            : Standing_Top_Offset;
}


/* ========================================== */
/* CHECK IF CHARACTER CAN STAND               */
/* ========================================== */

function Can_Stand_Up()
{
    // Create a temporary standing hitbox
    const Standing_Box = Get_Hitbox(Character);


    // Restore the normal character height
    Standing_Box.top =
        Character.getBoundingClientRect().top +
        Standing_Top_Offset;


    // Check surrounding platforms
    for (const Surface of Get_Surfaces())
    {
        // Ignore one-way platforms
        if (Surface.OneWay) continue;


        // Check for a ceiling
        if (
            Overlap_X(Standing_Box, Surface.Box) &&
            Overlap_Y(Standing_Box, Surface.Box)
        )
        {
            return false;
        }
    }


    // Enough room to stand
    return true;
}


/* ========================================== */
/* HORIZONTAL MOVEMENT                        */
/* ========================================== */

function Move_Horizontally(
    Requested_Distance,
    Delta_Time
)
{
    // Check walls and platforms
    const Allowed_Distance =
        Check_Collision_X(Requested_Distance);


    // Update character position
    Player.Position_X += Allowed_Distance;


    // Calculate actual movement speed
    Player.Horizontal_Speed =
        Math.abs(Allowed_Distance) / Delta_Time;


    return Allowed_Distance;
}


/* ========================================== */
/* SLIDING                                    */
/* ========================================== */

function Update_Slide(Delta_Time)
{
    // Calculate the beginning of this frame
    const Frame_Start = Math.max(
        0,
        Player.Move_Elapsed_Seconds - Delta_Time
    );


    // Prevent sliding longer than allowed
    const Frame_End = Math.min(
        Player.Move_Elapsed_Seconds,
        Slide_Duration_Seconds
    );


    // Calculate time spent sliding this frame
    const Frame_Duration =
        Frame_End - Frame_Start;


    // Keep slide distance consistent across frame rates
    const Average_Progress =
        (Frame_Start + Frame_End) /
        (2 * Slide_Duration_Seconds);


    // Calculate slide completion
    Player.Move_Progress =
        Frame_End / Slide_Duration_Seconds;


    // Start sliding at running speed
    const Starting_Speed =
        Player.Speed * Run_Multiplier;


    // Gradually reduce sliding speed
    const Slide_Speed =
        Starting_Speed *
        (1 - Slide_Speed_Loss * Average_Progress);


    // Calculate sliding distance
    const Slide_Distance =
        Player.Facing_Direction *
        Slide_Speed *
        Frame_Duration;


    // Move character and check collisions
    const Actual_Distance =
        Move_Horizontally(
            Slide_Distance,
            Delta_Time
        );


    // Check whether a wall was hit
    const Hit_Wall =
        Math.abs(
            Slide_Distance - Actual_Distance
        ) > Collision_Epsilon;


    // Stop sliding
    if (
        Player.Move_Progress >= 1 ||
        Hit_Wall ||
        !Player.Grounded
    )
    {
        // Stay low until there is enough room to stand
        Change_Move("Crouch");
    }
}


/* ========================================== */
/* FIND A CLIMBABLE LEDGE                     */
/* ========================================== */

function Find_Climb_Path(Direction)
{
    // Get character hitbox
    const Player_Box = Get_Hitbox(Character);


    // Get solid platforms
    const Solid_Boxes = Get_Surfaces()

        .filter(Surface => !Surface.OneWay)

        .map(Surface => Surface.Box);


    // Check whether an area is blocked
    function Is_Blocked(Area)
    {
        return Solid_Boxes.some(Box =>

            Overlap_X(Area, Box) &&
            Overlap_Y(Area, Box)

        );
    }


    // Check each solid platform
    for (const Ledge of Solid_Boxes)
    {
        // Calculate distance between player and ledge
        const Distance_To_Ledge = Direction > 0

            ? Ledge.left - Player_Box.right

            : Player_Box.left - Ledge.right;


        // Calculate ledge height
        const Ledge_Height =
            Player_Box.bottom - Ledge.top;


        // Ignore platforms that are too far away
        if (
            Distance_To_Ledge < -Collision_Epsilon ||
            Distance_To_Ledge > Max_Distance_To_Ledge
        )
        {
            continue;
        }


        // Ignore platforms that are too high
        if (
            Ledge_Height <= Collision_Epsilon ||
            Ledge_Height >
                Max_Ledge_Height + Collision_Epsilon
        )
        {
            continue;
        }


        // Calculate where the character's head will be
        const Head_At_Landing =
            Player_Box.top - Ledge_Height;


        // Check for a ceiling above the character
        if (
            Is_Blocked({
                ...Player_Box,
                top: Head_At_Landing
            })
        )
        {
            continue;
        }


        // Move slightly inside the platform
        const Landing_Margin =
            Math.min(8, Ledge.width / 2);


        // Calculate horizontal climbing distance
        const Distance_X =
            Direction *
            (
                Distance_To_Ledge +
                Player_Box.width / 2 +
                Landing_Margin
            );


        // Check the path onto the platform
        const Landing_Path = {

            top: Head_At_Landing,

            bottom: Ledge.top,

            left:
                Player_Box.left +
                Math.min(0, Distance_X),

            right:
                Player_Box.right +
                Math.max(0, Distance_X)

        };


        // Ignore blocked ledges
        if (Is_Blocked(Landing_Path)) continue;


        // Return the climbing information
        return {

            Start_X: Player.Position_X,

            Start_Y: Player.Position_Y,

            Distance_X,

            Ledge_Height

        };
    }


    // No climbable ledge found
    return null;
}


/* ========================================== */
/* START CLIMBING                             */
/* ========================================== */

function Try_Start_Climb()
{
    // Check the direction the character faces
    let Path = Find_Climb_Path(
        Player.Facing_Direction
    );


    // Check the other side when standing still
    if (!Path && Player.Axis === 0)
    {
        Path = Find_Climb_Path(
            -Player.Facing_Direction
        );
    }


    // Stop if no ledge was found
    if (!Path) return;


    // Save climbing information
    Player.Climb_Path = Path;


    // Face the ledge
    Player.Facing_Direction =
        Math.sign(Path.Distance_X);


    // Stop normal vertical movement
    Player.Grounded = false;

    Player.Velocity_Y = 0;


    // Start climbing
    Change_Move("Climb");
}


/* ========================================== */
/* UPDATE CLIMBING                            */
/* ========================================== */

function Update_Climb()
{
    const Path = Player.Climb_Path;


    // Calculate climbing completion
    Player.Move_Progress = Math.min(

        1,

        Player.Move_Elapsed_Seconds /
        Climb_Duration_Seconds

    );


    // First 70% of the movement lifts the character
    const Lift_Progress = Math.min(

        1,

        Player.Move_Progress / 0.7

    );


    // Final 30% moves the character onto the ledge
    const Step_Progress = Math.max(

        0,

        (Player.Move_Progress - 0.7) / 0.3

    );


    // Move upward
    Player.Position_Y =
        Path.Start_Y -
        Path.Ledge_Height * Lift_Progress;


    // Move onto the platform
    Player.Position_X =
        Path.Start_X +
        Path.Distance_X * Step_Progress;


    // Finish climbing
    if (Player.Move_Progress >= 1)
    {
        Player.Climb_Path = null;

        Change_Move(null);
    }
}


/* ========================================== */
/* MAIN CHARACTER MOVEMENT                    */
/* ========================================== */

function Movement(Delta_Time)
{
    // Horizontal input
    const Right =
        Keys.KeyD || Keys.ArrowRight;

    const Left =
        Keys.KeyA || Keys.ArrowLeft;


    // Calculate movement direction
    Player.Axis =
        Number(!!Right) - Number(!!Left);


    // Running requires Shift and movement
    const Running =
        Player.Axis !== 0 &&
        (Keys.ShiftLeft || Keys.ShiftRight);


    // Check whether crouching is held
    const Crouch_Held =
        Keys.KeyC ||
        Keys.KeyS ||
        Keys.ArrowDown;


    // Reset current horizontal speed
    Player.Horizontal_Speed = 0;


    // Prevent changing direction during slides and climbs
    if (
        Player.Active_Move !== "Slide" &&
        Player.Active_Move !== "Climb"
    )
    {
        // Remember the last movement direction
        if (Player.Axis !== 0)
        {
            Player.Facing_Direction = Player.Axis;
        }


        // Attempt to stand up
        if (
            Player.Active_Move === "Crouch" &&
            (!Crouch_Held || !Player.Grounded)
        )
        {
            if (Can_Stand_Up())
            {
                Change_Move(null);
            }
        }


        // Start new movements from the ground
        if (Player.Grounded && !Player.Active_Move)
        {
            // Climbing
            if (Climb_Pressed)
            {
                Try_Start_Climb();
            }


            // Sliding
            if (
                !Player.Active_Move &&
                Crouch_Pressed &&
                Running
            )
            {
                Change_Move("Slide");
            }


            // Crouching
            if (
                !Player.Active_Move &&
                Crouch_Held
            )
            {
                Change_Move("Crouch");
            }
        }
    }


    // Prevent repeated actions while holding a key
    Crouch_Pressed = false;

    Climb_Pressed = false;


    // Update movement timer
    if (Player.Active_Move)
    {
        Player.Move_Elapsed_Seconds += Delta_Time;
    }


    // Climbing movement
    if (Player.Active_Move === "Climb")
    {
        Update_Climb();
    }


    // Sliding movement
    else if (Player.Active_Move === "Slide")
    {
        Update_Slide(Delta_Time);
    }


    // Walking, running and crouching
    else
    {
        let Speed = Player.Speed;


        // Crouching speed
        if (Player.Active_Move === "Crouch")
        {
            Speed = Crouch_Walk_Speed;
        }


        // Running speed
        else if (Running)
        {
            Speed *= Run_Multiplier;
        }


        // Apply horizontal movement
        Move_Horizontally(

            Player.Axis * Speed * Delta_Time,

            Delta_Time

        );
    }


    // Update character animation
    Animate_Character();
}