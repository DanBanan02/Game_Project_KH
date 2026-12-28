// Main goal of this system is to make sure that the syntax tasks are tracked after completion which then allows the player to teleport to the void dimension for debugging tasks and the overworld for syntax tasks with traversal abilities unlocked once the player done enough, if not the player is not allowed to teleport.

const requiredTasksOverworld = 3;

const requiredTasksVoid = 3;

let tasksCompletedOverWorld = 0;

let tasksCompletedVoid = 0;

let canTeleportVoid = 0;

let canTeleportOverworld = 0;

function progress() {

let remainingTasksOverworld = requiredTasksOverworld - tasksCompletedOverWorld

if (tasksCompletedOverWorld >= requiredTasksOverworld) {
    console.log("The player has completed all 3 tasks");

    canTeleportVoid = true;

    console.log(`The player can teleport to the void ${canTeleportVoid}`);


} else {
        
    console.log(`The player has completed ${tasksCompletedOverWorld} out of ${requiredTasksOverworld} overworld tasks`);
    console.log(`The player needs to complete ${remainingTasksOverworld} overworld tasks`);
    console.log(`The player can teleport to the void ${canTeleportVoid}`);

    canTeleportVoid = false;
}

let remainingTasksVoid = requiredTasksVoid - tasksCompletedVoid;

if (tasksCompletedVoid >= requiredTasksVoid) {
    console.log("The player has completed all 3 tasks")

    canTeleportOverworld = true;

        console.log(`The player can teleport to overworld ${canTeleportOverworld}`);

} else {
    
    canTeleportOverworld = false;
    
    console.log(`The player has completed ${tasksCompletedVoid} out of ${requiredTasksVoid} void tasks`);
    console.log(`The player needs to complete ${remainingTasksVoid} void tasks` );
    console.log(`The player can teleport ${canTeleportVoid}`);
}

}

function completeTaskOverworld() {

    if (tasksCompletedOverWorld < requiredTasksOverworld) {

        tasksCompletedOverWorld = tasksCompletedOverWorld + 1;
        console.log(`Player has completed ${tasksCompletedOverWorld} tasks`);

    } else {

        console.log(`No more tasks to complete`);

    }
}

function completeTaskVoid() {

    if (tasksCompletedVoid < requiredTasksVoid) {

        tasksCompletedVoid = tasksCompletedVoid + 1;
        console.log(`Player has completed ${tasksCompletedVoid} tasks`);

    } else {

        console.log(`No more tasks to complete`);

    }
}

function checkPlayerWorld() {

let playerCurrentWorld = true;

        if (playerCurrentWorld === true) {
        console.log("Player is currently in the overworld");
        } else { console.log("Player currently is in the Void");
    }
}

// game checks if player has completed enough tasks and if player is allowed to teleport

progress();

completeTaskOverworld();
progress();

completeTaskVoid();
progress();

checkPlayerWorld();