// Main goal of this system is to make sure that the syntax tasks are tracked after completion which then allows the player to teleport to the void dimension for debugging tasks once the player done enough, if not the player is not allowed to teleport.


// purpose of progress function via the advanced array is to log the progress of the player and if the teleportation is available after X tasks are completed.

// function progress() {

// const syntaxTracker = [
//     {tasksCompleted: 0, Message: "Complete 3 tasks to activate the void teleporter", Status: "Teleportation not available"},
//     {tasksCompleted: 1, Message: "Jacques is still missing 2 more tasks", Status: "Teleportation not available"},
//     {tasksCompleted: 2, Message: "Jacques is still missing 1 more task", Status: "Teleportation not available"},
//     {tasksCompleted: 3, Message: "Jacques has completed all tasks", Status: "Teleportation now available"}

// ];

const requiredTasks = 3;

let tasksCompleted = 0;

let canTeleport = false;

function progress() {

let remainingTasks = requiredTasks - tasksCompleted;

if (tasksCompleted >= requiredTasks) {
    console.log("The player has completed all 3 tasks")

    canTeleport = true;

        console.log(`The player can teleport ${canTeleport}`);


} else {
    
    canTeleport = false;
    
    console.log(`The player has completed ${tasksCompleted} out of ${requiredTasks} tasks`);
    console.log(`The player needs to complete ${remainingTasks} tasks` );
    console.log(`The player can teleport ${canTeleport}`);
}

}

function completeTask() {

    if (tasksCompleted < requiredTasks) {

        tasksCompleted = tasksCompleted + 1;
        console.log(`Player has completed ${tasksCompleted}`);

    } else {

        console.log(`No more tasks to complete`);

    }
}


completeTask();
// game checks if player is in overworld or the void

function checkPlayerWorld() {

let playerCurrentWorld = true;

        if (playerCurrentWorld === true) {
        console.log("Player is currently in the overworld");
        } else { console.log("Player currently is in the Void");
    }
}

// game checks if player has completed enough tasks and if player is allowed to teleport

progress();

completeTask();
progress();

completeTask();
progress();

completeTask();
progress();