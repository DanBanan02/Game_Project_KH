// Main goal of this system is to make sure that the syntax tasks are tracked after completion which then allows the player to teleport to the void dimension for debugging tasks once the player done enough, if not the player is not allowed to teleport.

function syntaxProgress() {

const syntaxTracker = [
    {tasksCompleted: 0, Message: "Complete 3 tasks to activate the void teleporter", Status: "Teleportation not available"},
    {tasksCompleted: 1, Message: "Jacques is still missing 2 more tasks", Status: "Teleportation not available"},
    {tasksCompleted: 2, Message: "Jacques is still missing 1 more task", Status: "Teleportation not available"},
    {tasksCompleted: 3, Message: "Jacques has completed all tasks", Status: "Teleportation now available"}
];




//     if (syntaxCompleted + 1) {
//   console.log("Player has finished a task");
//     } else if (syntaxCompleted + 3)
//   console.log("Player is almost finished");
//      else if (syntaxCompleted === 3) {
//     console.log("Player has completed all challenges")
//     }
}

// game checks if player is in overworld or the void

let playerCurrentWorld = false;

function checkPlayerWorld() {

    if (playerCurrentWorld === true) {
        console.log("Player is currently in the overworld");
    } else console.log("Player currently is in the Void");
    
}

// game checks if player has completed enough tasks and if player is allowed to teleport

function teleportPlayer() {

let voidTeleport = false;

(voidTeleport = true);
    console.log("Player has switched to the void");
} 

    console.log("Player has not switched.");

    if (syntaxProgress() + teleportPlayer ()) true; {
    console.log("Player has been teleported.")
} 

checkPlayerWorld();

syntaxProgress();

teleportPlayer();
