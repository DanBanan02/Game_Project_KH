// Main goal of this system is to track completed syntax tasks,
// allowing the player to teleport between the Overworld and the Void
// and unlock traversal abilities through debugging tasks.

const requiredTasksOverworld = 3;
const requiredTasksVoid = 3;

let tasksCompletedOverworld = 0;
let tasksCompletedVoid = 0;

let canTeleportVoid = false;
let canTeleportOverworld = false;

// Tracks Overworld progression

function overworldProgress() {
    const remainingTasksOverworld =
        requiredTasksOverworld - tasksCompletedOverworld;

    canTeleportVoid = tasksCompletedOverworld >= requiredTasksOverworld;

    console.log(`Tasks completed: ${tasksCompletedOverworld}/${requiredTasksOverworld}`);
    console.log(`Remaining tasks: ${remainingTasksOverworld}`);
    console.log(`Can teleport to the Void: ${canTeleportVoid}`);
}

// Tracks Void progression

function voidProgress() {
    canTeleportOverworld = tasksCompletedVoid >= requiredTasksVoid;

    console.log(`The player can teleport to overworld ${canTeleportOverworld}`);
}

// Completes an Overworld task

function completeTaskOverworld() {
    if (tasksCompletedOverworld < requiredTasksOverworld) {
        tasksCompletedOverworld++;

        console.log(`Player has completed ${tasksCompletedOverworld} tasks`);

        overworldProgress();
    } else {
        console.log("No more tasks to complete");
    }
}

// Completes a Void task

function completeTaskVoid() {
    if (tasksCompletedVoid < requiredTasksVoid) {
        tasksCompletedVoid++;

        console.log(`Player has completed ${tasksCompletedVoid} tasks`);

        voidProgress();

        if (canTeleportOverworld) {
            unlockAbility();
        }
    } else {
        console.log("No more tasks to complete");
    }
}

// Handles teleportation between dimensions

function teleportPlayer() {
    if (playerCurrentWorld === "Overworld" && canTeleportVoid) {
        playerCurrentWorld = "Void";
    } else if (playerCurrentWorld === "Void" && canTeleportOverworld) {
        playerCurrentWorld = "Overworld";
    } else {
        console.log("Teleportation unavailable");
    }
}

// Determines which ability is unlocked depending on the completed Void stage

let currentVoidLevel = 1;

const abilityUnlock = [
    { ability: "Jump", voidLevel: 1 },
    { ability: "Climb", voidLevel: 2 },
    { ability: "Slide", voidLevel: 3 }
];

const unlockedAbilities = [];

function unlockAbility() {
    const reward = abilityUnlock.find(
        item => item.voidLevel === currentVoidLevel
    );

    if (reward && !unlockedAbilities.includes(reward.ability)) {
        unlockedAbilities.push(reward.ability);

        console.log(`Jacques unlocked ${reward.ability}`);
    }
}

// Checks which dimension the player is currently in

let playerCurrentWorld = "Overworld";

function checkPlayerWorld() {
    console.log(`Jacques is currently in the ${playerCurrentWorld}`);
}

// Testing task progression and teleportation

checkPlayerWorld();

overworldProgress();

completeTaskOverworld();
completeTaskOverworld();
completeTaskOverworld();

teleportPlayer();

completeTaskVoid();
completeTaskVoid();
completeTaskVoid();

teleportPlayer();