// Main goal of this system is to make sure that the syntax tasks are tracked after completion which then allows the player to teleport to the void dimension for debugging tasks and the overworld for syntax tasks with traversal abilities unlocked once the player done enough, if not the player is not allowed to teleport.

const requiredTasksOverworld = 3;

const requiredTasksVoid = 3;

let tasksCompletedOverworld = 0;

let tasksCompletedVoid = 0;

let canTeleportVoid = false;

let canTeleportOverworld = false;

function overworldProgress() {

const remainingTasksOverworld =
    
    requiredTasksOverworld - tasksCompletedOverworld;

    canTeleportVoid = tasksCompletedOverworld >= requiredTasksOverworld;

    console.log(`Tasks completed: ${tasksCompletedOverworld}/${requiredTasksOverworld}`);

    console.log(`Remaining tasks: ${remainingTasksOverworld}`);

    console.log(`Can teleport to the Void: ${canTeleportVoid}`);

}


function voidProgress() {

canTeleportOverworld = tasksCompletedVoid >= requiredTasksVoid;

    console.log(`The player can teleport to overworld ${canTeleportOverworld}`);

} 

function completeTaskOverworld() {

    if (tasksCompletedOverworld < requiredTasksOverworld) {

        tasksCompletedOverworld++;

        console.log(`Player has completed ${tasksCompletedOverworld} tasks`);

        overworldProgress();

    } else {

        console.log(`No more tasks to complete`);

    }

}

function completeTaskVoid() {

    if (tasksCompletedVoid > requiredTasksVoid) {

        tasksCompletedVoid++;

        console.log(`Player has completed ${tasksCompletedVoid} tasks`);

        overworldProgress();

    } else {

        console.log(`No more tasks to complete`);

    }

}

function teleportPlayer() {

    if (playerCurrentWorld === "Overworld" && canTeleportVoid) {

        playerCurrentWorld = "Void";

        checkPlayerworld();
    } else (playerCurrentWorld === "Void" && canTeleportOverworld)

}

// game logs what ability is unlocked depending on what void stage is completed.

let currentVoidLevel = 1;

    const abilityUnlock = [
    { ability: "Jump", voidLevel: 1},
    { ability: "Climb", voidLevel: 2},
    { ability: "Slide", voidLevel: 3}
];

const unlockedAbilities = [];


function unlockAbility () {

        const reward = abilityUnlock.find(item =>
            item.voidLevel === currentVoidLevel
        );

    if (reward && !unlockedAbilities.includes(reward.ability)) {

            unlockedAbilities.push(reward.ability);

            console.log(`Jacques unlocked ${reward.ability}`);
        }
}

// checks what dimension the player is in

let playerCurrentWorld = "Overworld";

function checkPlayerworld() {

console.log(`Jacques is currently in the ${playerCurrentWorld}`

)
    
}

// game checks if player has completed enough tasks and if player is allowed to teleport

checkPlayerworld();

overworldProgress();

completeTaskOverworld();
completeTaskOverworld();
completeTaskOverworld();
completeTaskOverworld();

teleportPlayer();
checkPlayerworld();

completeTaskVoid();
completeTaskVoid();
completeTaskVoid();

teleportPlayer();
checkPlayerworld();
