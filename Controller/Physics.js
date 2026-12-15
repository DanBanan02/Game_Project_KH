/* Character Jump */
function Jump()
{
    /* Prevent Midair Jumping */
    if (!Player.Grounded) return;

    /* Apply Jump Velocity */
    Player.Velocity_Y = -Player.Jump_Force;

    /* Update Character State */
    Player.Grounded = false;
}


/* Character Physics */
function Physics(Delta_Time)
{
    /* Apply Gravity */
    Player.Velocity_Y += Player.Gravity * Delta_Time;

    /* Calculate Vertical Distance */
    const Distance_Y = Player.Velocity_Y * Delta_Time;

    /* Check Falling State */
    const Falling = Player.Velocity_Y >= 0;

    /* Check Vertical Collision */
    const Collision = Check_Collision_Y(Distance_Y);

    /* Update Vertical Position */
    Player.Position_Y += Collision.Distance;

    /* Update Grounded State */
    Player.Grounded = Collision.Hit && Falling;

    /* Stop Vertical Velocity on Collision */
    if (Collision.Hit)
    {
        Player.Velocity_Y = 0;
    }
}