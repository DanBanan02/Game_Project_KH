// Keys remembers held keys.
// These two flags remember a single press.
const Keys = {};

let Crouch_Pressed = false;
let Climb_Pressed = false;


// Key press
document.addEventListener("keydown", (Event) => {

    const Key = Event.code;

    Keys[Key] = true;


    // Prevent browser scrolling
    if (Key === "Space" || Key.startsWith("Arrow"))
    {
        Event.preventDefault();
    }


    // Prevent repeated actions
    if (Event.repeat) return;


    switch (Key)
    {
        // Move right
        case "KeyD":
        case "ArrowRight":

            console.log(Key + " | Moving right");

            break;


        // Move left
        case "KeyA":
        case "ArrowLeft":

            console.log(Key + " | Moving left");

            break;


        // Running
        case "ShiftLeft":
        case "ShiftRight":

            console.log(Key + " | Run key held");

            break;


        // Crouching or sliding
        case "KeyC":
        case "KeyS":
        case "ArrowDown":

            Crouch_Pressed = true;

            console.log(Key + " | Crouch or slide");

            break;


        // Climbing
        case "KeyE":

            Climb_Pressed = true;

            console.log(Key + " | Try to climb");

            break;


        // Jumping
        case "KeyW":
        case "Space":
        case "ArrowUp":

            if (Player.Active_Move)
            {
                console.log(
                    Key + " | Finish the current move first"
                );
            }

            else if (!Player.Grounded)
            {
                console.log(Key + " | Already airborne");
            }

            else
            {
                Jump();

                console.log(Key + " | Jumping");
            }

            break;


        // Unassigned keys
        default:

            console.log(Key + " | Unassigned key");
    }
});


// Key release
document.addEventListener("keyup", (Event) => {

    Keys[Event.code] = false;

    console.log(Event.code + " | Key released");

});


// Reset keyboard input when switching windows
window.addEventListener("blur", () => {

    Crouch_Pressed = false;
    Climb_Pressed = false;

    for (const Key in Keys)
    {
        Keys[Key] = false;
    }

});