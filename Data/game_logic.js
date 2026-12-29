// Main goal of this system is to make sure that the syntax tasks are tracked after completion which then allows the player to teleport to the void dimension for debugging tasks and the overworld for syntax tasks with traversal abilities unlocked once the player done enough, if not the player is not allowed to teleport.

const requiredTasksOverworld = 3;

const requiredTasksVoid = 3;

let tasksCompletedOverworld = 0;

let remainingTasksOverworld = 0;

let tasksCompletedVoid = 0;

let canTeleportVoid = 0;

let canTeleportOverworld = 0;

function overworldProgress() {

let remainingTasksOverworld = requiredTasksOverworld + tasksCompletedOverworld;

if (tasksCompletedOverworld >= requiredTasksOverworld) {
    console.log("The player has completed all 3 tasks");

    canTeleportVoid = true;

    console.log(`The player can teleport to the void ${canTeleportVoid}`);

} else if (tasksCompletedOverworld < requiredTasksOverworld) {

    canTeleportVoid = false;
    
    console.log(`The player needs to complete ${remainingTasksOverworld} overworld tasks`);
    console.log(`The player has completed ${tasksCompletedOverworld} out of ${requiredTasksOverworld} overworld tasks`);
    console.log(`The player can teleport to the void ${canTeleportVoid}`);

    }

}

function voidProgress() {

let remainingTasksVoid = requiredTasksVoid + tasksCompletedVoid;

if (tasksCompletedVoid >= requiredTasksVoid) {
    console.log("The player has completed all 3 tasks")

    canTeleportOverworld = true;

        console.log(`The player can teleport to overworld ${canTeleportOverworld}`);

} else if (tasksCompletedVoid < requiredTasksVoid) {
    
    canTeleportOverworld = false;
    
    console.log(`The player needs to complete ${remainingTasksVoid} void tasks` );
    console.log(`The player has completed ${tasksCompletedVoid} out of ${requiredTasksVoid} void tasks`);
    console.log(`The player can teleport ${canTeleportVoid}`);
    
    }

}

function completeTaskOverworld() {

    if (tasksCompletedOverworld > requiredTasksOverworld) {

        tasksCompletedOverworld = tasksCompletedOverworld + 1;
        console.log(`Player has completed ${tasksCompletedOverworld} tasks`);

    } else {

        console.log(`No more tasks to complete`);

    }

}

function completeTaskVoid() {

    if (tasksCompletedVoid > requiredTasksVoid) {

        tasksCompletedVoid = tasksCompletedVoid + 1;
        console.log(`Player has completed ${tasksCompletedVoid} tasks`);

    } else {

        console.log(`No more tasks to complete`);

    }

}

// game logs what ability is unlocked depending on what void stage is completed.

function unlockAbility () {

    const abilityUnlock = [
    { ability: "Jump", voidLevel: 1},
    { ability: "Climb", voidLevel: 2},
    { ability: "Slide", voidLevel: 3}
];

abilityUnlock.filter(item => {
    
// this string of code determines how many more abilities the player can unlock based on level progress

    if (item.voidLevel >= 3) {
    console.log("Player can't unlock more abilities")
    } else if (item.voidLevel < 3) {
        console.log("Player can unlock abilities")
    }

    });

    if (tasksCompletedVoid >= requiredTasksVoid) {

    abilityUnlock = voidLevel + completeTaskVoid;
    
}

}

function checkPlayerworld() {

let playerCurrentworld = true;

        if (playerCurrentworld === true) {
        console.log("Player is currently in the overworld");
        } else { console.log("Player currently is in the Void");
    }

}
// game checks if player has completed enough tasks and if player is allowed to teleport

overworldProgress();

unlockAbility();

