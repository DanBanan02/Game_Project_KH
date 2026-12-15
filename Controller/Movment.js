/* Horizontal Character Movement */
function Movement(Delta_Time)
{
    /* Movement Input */
    const Right = Keys["KeyD"] || Keys["ArrowRight"];
    const Left = Keys["KeyA"] || Keys["ArrowLeft"];

    /* Calculate Horizontal Axis */
    Player.Axis = Number(!!Right) - Number(!!Left);

    /* Calculate Movement Distance */
    let Distance_X =
        Player.Axis * Player.Speed * Delta_Time;

    /* Check Horizontal Collision */
    Distance_X = Check_Collision_X(Distance_X);

    /* Update Horizontal Position */
    Player.Position_X += Distance_X;
}