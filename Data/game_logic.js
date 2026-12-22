// Main goal of this system is to make sure that the syntax tasks are tracked after completion which then allows the player to teleport to the void dimension for debugging tasks once the player done enough, if not the player is not allowed to teleport.


// purpose of progress function via the advanced array is to log what 
function progress() {

const syntaxTracker = [
    {tasksCompleted: 0, Message: "Complete 3 tasks to activate the void teleporter", Status: "Teleportation not available"},
    {tasksCompleted: 1, Message: "Jacques is still missing 2 more tasks", Status: "Teleportation not available"},
    {tasksCompleted: 2, Message: "Jacques is still missing 1 more task", Status: "Teleportation not available"},
    {tasksCompleted: 3, Message: "Jacques has completed all tasks", Status: "Teleportation now available"}
    
];

syntaxTracker.find(item => {
    console.log(`${item.tasksCompleted} - ${item.Message}`);
    console.log(`${item.Status}`)
});

let tasksCompleted = true;

if (tasksCompleted +- 0) {
    console.log(`Player has currently done ${tasksCompleted}`);
} 

}



// game checks if player is in overworld or the void

let playerCurrentWorld = true;

function checkPlayerWorld() {

    if (playerCurrentWorld === true) {
        console.log("Player is currently in the overworld");
    } else console.log("Player currently is in the Void");
    
}

// game checks if player has completed enough tasks and if player is allowed to teleport
 
checkPlayerWorld();

progress();

