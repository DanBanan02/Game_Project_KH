/* Keyboard State */
const Keys = {};


/* Key Press */
document.addEventListener("keydown", (Event) => {

    Keys[Event.code] = true;

    /* Prevent Browser Scrolling */
    if (["Space", "ArrowUp", "ArrowLeft", "ArrowRight"]
        .includes(Event.code))
    {
        Event.preventDefault();
    }

    /* Prevent Repeated Console Messages */
    if (Event.repeat) return;

    switch (Event.code)
    {
        /* Move Right */
        case "KeyD":
        case "ArrowRight":
            console.log(Event.code + " | Moving Right");
            break;

        /* Move Left */
        case "KeyA":
        case "ArrowLeft":
            console.log(Event.code + " | Moving Left");
            break;

        /* Jump */
        case "KeyW":
        case "Space":
        case "ArrowUp":

            if (Player.Grounded)
            {
                Jump();
                console.log(Event.code + " | Jumping");
            }
            else
            {
                console.log(Event.code + " | Already Airborne");
            }

            break;

            /* Running */
            case "ShiftLeft":
            case "ShiftRight":
                console.log(Event.code + " | Run key held");
                break;

        /* Unassigned Keys */
        default:
            console.log(Event.code + " | Unassigned Key");
            break;
    }
});


/* Key Release */
document.addEventListener("keyup", (Event) => {

    Keys[Event.code] = false;

    console.log(Event.code + " | Key Released");
});


/* Reset Input When Window Loses Focus */
window.addEventListener("blur", () => {

    for (const Key in Keys)
    {
        Keys[Key] = false;
    }
});