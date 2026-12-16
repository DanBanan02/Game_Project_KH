/* ========================================== */
/* MOVEMENT SETTINGS                          */
/* ========================================== */

/* Running Speed Multiplier */
const Run_Multiplier = 2.4;


/* ========================================== */
/* CHARACTER MOVEMENT                         */
/* ========================================== */

function Movement(Delta_Time)
{
    /* Movement Input */
    const Right = Keys["KeyD"] || Keys["ArrowRight"];
    const Left = Keys["KeyA"] || Keys["ArrowLeft"];


    /* Calculate Horizontal Axis */
    Player.Axis = Number(!!Right) - Number(!!Left);


    /* Run Only While Holding Shift and Moving */
    const Running =
        Player.Axis !== 0 &&
        (Keys["ShiftLeft"] || Keys["ShiftRight"]);


    /* Calculate Walking or Running Speed */
    const Speed = Running
        ? Player.Speed * Run_Multiplier
        : Player.Speed;


    /* Calculate Movement Distance */
    let Distance_X =
        Player.Axis * Speed * Delta_Time;


    /* Check Horizontal Collision */
    Distance_X = Check_Collision_X(Distance_X);


    /* Update Character Position */
    Player.Position_X += Distance_X;
}