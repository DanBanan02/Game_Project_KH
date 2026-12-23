// Main goal of this system is to make sure that the syntax tasks are tracked after completion which then allows the player to teleport to the void dimension for debugging tasks once the player done enough, if not the player is not allowed to teleport.


// purpose of progress function via the advanced array is to log the progress of the player and if the teleportation is available after X tasks are completed.

const requiredTasks = 3;

let tasksCompleted = 0;

function progress() {

let remainingTasks = requiredTasks - tasksCompleted;

if (tasksCompleted >= requiredTasks) {
    console.log("The player has completed all 3 tasks")
} else {
    console.log(`The player has completed ${tasksCompleted} out of ${requiredTasks} tasks`);
    console.log(`The needs to complete ${remainingTasks} tasks` );
}

}

function completeTask() {

tasksCompleted = tasksCompleted + 1
    console.log(`Player has completed ${tasksCompleted}`);
}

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
