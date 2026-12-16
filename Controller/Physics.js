/* ========================================== */
/* CHARACTER JUMP                             */
/* ========================================== */

function Jump()
{
    // Prevent jumping in the air
    if (!Player.Grounded) return;


    // Apply jump velocity
    Player.Velocity_Y = -Player.Jump_Force;


    // Character leaves the ground
    Player.Grounded = false;
}


/* ========================================== */
/* CHARACTER PHYSICS                          */
/* ========================================== */

function Physics(Delta_Time)
{
    // Climbing controls the vertical position
    if (Player.Active_Move === "Climb") return;


    // Apply gravity
    Player.Velocity_Y +=
        Player.Gravity * Delta_Time;


    // Calculate vertical movement
    const Distance_Y =
        Player.Velocity_Y * Delta_Time;


    // Check whether the character is falling
    const Falling =
        Player.Velocity_Y >= 0;


    // Check vertical collisions
    const Collision =
        Check_Collision_Y(Distance_Y);


    // Update vertical position
    Player.Position_Y += Collision.Distance;


    // Update grounded state
    Player.Grounded =
        Collision.Hit && Falling;


    // Stop vertical movement after collision
    if (Collision.Hit)
    {
        Player.Velocity_Y = 0;
    }
}