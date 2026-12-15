// ==========================================
// CAMERA: WORLD + CHARACTER FOLLOW
// ==========================================

/* World Reference */
const world = document.getElementById('world');


// ==========================================
// WORLD SETTINGS
// ==========================================

/* World Dimensions */
const worldWidth = Math.max(3000, window.innerWidth);
const worldHeight = Math.max(1240, window.innerHeight);

/* Apply World Dimensions */
world.style.width = `${worldWidth}px`;
world.style.height = `${worldHeight}px`;


// ==========================================
// GROUND CREATION
// ==========================================

/* Create Ground Element */
const ground = document.createElement('div');

ground.id = 'ground';
ground.style.top = `${worldHeight}px`;

/* Insert Ground Into World */
world.prepend(ground);


// ==========================================
// CAMERA SETTINGS
// ==========================================

/* Current Camera Position */
let cameraX = 0;
let cameraY = 0;

/* Camera Offsets */
let cameraOffsetX = 0;
let cameraOffsetY = 0;

/* Camera Delay (Milliseconds) */
let cameraDelay = 125;

/* Camera Smoothing */
let cameraSpeed = 0.1;

/* Previous Character Positions */
const cameraHistory = [];


// ==========================================
// CHARACTER FOCUS POINTS
// ==========================================

/* Animation Focus Positions */
const headPositions = {

    idle:       { x: 0.48, y: 0.29 },
    walk:       { x: 0.53, y: 0.24 },
    run:        { x: 0.66, y: 0.29 },
    jump:       { x: 0.54, y: 0.30 },
    crouchWalk: { x: 0.61, y: 0.39 }

};

/* Crouch Animation Focus Heights */
const crouchHeadY = [
    0.25,
    0.29,
    0.35,
    0.44,
    0.48,
    0.53,
    0.56,
    0.57
];


// ==========================================
// CAMERA UPDATE
// ==========================================

function updateCamera(playerX, playerY, playerBlock, playerSprite)
{
    /* Current Time */
    const now = performance.now();


    /* Select Animation Focus Point */
    let head = headPositions[currentAnimation]
        || headPositions.idle;


    /* Update Crouch Focus Point */
    if (currentAnimation === 'crouchFrames')
    {
        const frame = Math.max(
            0,
            Math.min(7, crouchFrameIndex)
        );

        head = {
            x: 0.53,
            y: crouchHeadY[frame]
        };
    }


    /* Check Character Direction */
    const facingLeft = playerSprite.style.transform
        .includes('scaleX(-1)');


    /* Adjust Horizontal Focus */
    const ratioX = facingLeft
        ? 1 - head.x
        : head.x;


    /* Character Sprite Dimensions */
    const spriteWidth = playerSprite.offsetWidth;
    const spriteHeight = playerSprite.offsetHeight;


    /* Calculate Horizontal World Focus */
    const focusX =
        playerX +
        playerBlock.clientWidth / 2 +
        spriteWidth * (ratioX - 0.5);


    /* Calculate Vertical World Focus */
    const focusY =
        playerY +
        playerSprite.offsetTop +
        spriteHeight * head.y;


    /* Initialize Camera Position */
    if (cameraHistory.length === 0)
    {
        cameraX = focusX - window.innerWidth / 2;
        cameraY = focusY - window.innerHeight / 2;
    }


    /* Store Character Position */
    cameraHistory.push({
        x: focusX,
        y: focusY,
        time: now
    });


    /* Remove Expired Camera Positions */
    while (
        cameraHistory.length > 1 &&
        cameraHistory[1].time <= now - cameraDelay
    )
    {
        cameraHistory.shift();
    }


    /* Select Delayed Position */
    const target = cameraHistory[0];


    /* Calculate Camera Target */
    const targetX =
        target.x - window.innerWidth / 2;

    const targetY =
        target.y - window.innerHeight / 2;


    /* Smooth Horizontal Camera Movement */
    cameraX +=
        (targetX - cameraX) * cameraSpeed;


    /* Smooth Vertical Camera Movement */
    cameraY +=
        (targetY - cameraY) * cameraSpeed;


    /* Apply Camera Offsets */
    const finalCameraX = cameraX + cameraOffsetX;
    const finalCameraY = cameraY + cameraOffsetY;


    /* Render World Position */
    world.style.transform =
        `translate3d(${-finalCameraX}px, ${-finalCameraY}px, 0)`;
}