/* ========================================== */
/* CHARACTER REFERENCE                        */
/* ========================================== */

const Character =
    document.querySelector(".Emo_Character");


/* ========================================== */
/* CHARACTER PROPERTIES                       */
/* ========================================== */

const Player = {

    // Horizontal movement
    Axis: 0,

    Speed: 240,


    // Character position
    Position_X: 450,

    Position_Y: 2,


    // Character physics
    Velocity_Y: 0,

    Gravity: 1800,

    Jump_Force: 840,


    // Ground detection
    Grounded: false,


    // Current special movement
    // Possible values are Crouch, Slide, Climb or null
    Active_Move: null,


    // Time since the movement started
    Move_Elapsed_Seconds: 0,


    // Movement completion between 0 and 1
    Move_Progress: 0,


    // -1 means left, 1 means right
    Facing_Direction: 1,


    // Actual movement speed after collisions
    Horizontal_Speed: 0,


    // Information about the ledge being climbed
    Climb_Path: null

};


/* ========================================== */
/* RENDER CHARACTER                           */
/* ========================================== */

function Render_Character()
{
    Character.style.transform =
        `translate(${Player.Position_X}px, ${Player.Position_Y}px)`;
}


/* ========================================== */
/* CHARACTER ANIMATIONS                       */
/* ========================================== */

// Use the original GIF during normal movement.
// Draw additional poses for crouching, sliding and climbing.

const Animate_Character = (() => {

    const radiansPerDegree = Math.PI / 180;

    let canvas;
    let context;
    let parts;
    let mirrorCenter;


    // Prepare the animation canvas
    function prepareCanvas()
    {
        canvas = document.createElement("canvas");

        canvas.width = 256;
        canvas.height = 256;

        canvas.style.cssText =
            "position:absolute;inset:0;width:100%;" +
            "height:100%;pointer-events:none";

        Character.append(canvas);

        context = canvas.getContext("2d");

        context.imageSmoothingEnabled = false;


        // Find the center of the character hitbox
        const left =
            Number(Character.dataset.hitboxLeft);

        const right =
            Character.offsetWidth -
            Number(Character.dataset.hitboxRight);

        mirrorCenter =
            (left + right) / 2 *
            256 / Character.offsetWidth;


        // Prepare the character body parts
        parts = cutSprite();
    }


    // Copy a section of the original sprite
    function copyPart(outline, shade = 0)
    {
        const partCanvas =
            document.createElement("canvas");

        const xCoordinates =
            outline.map(point => point[0]);

        const yCoordinates =
            outline.map(point => point[1]);

        const x = Math.min(...xCoordinates);

        const y = Math.min(...yCoordinates);

        partCanvas.width =
            Math.max(...xCoordinates) - x;

        partCanvas.height =
            Math.max(...yCoordinates) - y;

        const partContext =
            partCanvas.getContext("2d");

        partContext.translate(-x, -y);


        // Create the outline
        for (const [pointX, pointY] of outline)
        {
            partContext.lineTo(pointX, pointY);
        }

        partContext.clip();

        partContext.drawImage(
            Character_Sprite, 0, 0
        );


        // Apply shading to background body parts
        if (shade)
        {
            partContext.globalCompositeOperation =
                "source-atop";

            partContext.fillStyle =
                "rgba(12,7,12," + shade + ")";

            partContext.fillRect(
                x,
                y,
                partCanvas.width,
                partCanvas.height
            );
        }

        return { partCanvas, x, y };
    }


    // Coordinates for your original 256 x 256 sprite
    function cutSprite()
    {
        const sleeve = [
            [108,81],[119,88],[121,97],
            [117,110],[108,127],[104,136],
            [87,132],[89,118],[86,114],
            [91,104],[94,91],[100,85]
        ];

        const glove = [
            [89,123],[105,129],[109,142],
            [106,153],[110,163],[110,174],
            [108,179],[97,178],[90,173],
            [90,157],[84,147],[86,136],[85,132]
        ];

        return {

            head: copyPart([
                [108,38],[161,38],[161,76],
                [151,84],[141,84],[135,79],
                [123,72],[108,65]
            ]),

            coat: copyPart([
                [109,67],[117,66],[133,77],
                [145,83],[150,84],[147,90],
                [153,99],[148,123],[147,148],
                [105,148],[108,119],[114,97],
                [108,83]
            ]),

            tails: copyPart([
                [110,142],[147,142],[150,171],
                [155,186],[159,195],[146,195],
                [143,189],[141,173],[139,149],
                [135,170],[130,193],[121,192],
                [118,196],[111,198],[108,201],
                [88,199],[98,179],[109,174]
            ]),

            fold: copyPart([
                [110,142],[125,143],[122,189],
                [113,198],[88,199],[98,179],[109,174]
            ]),

            fabric: copyPart([
                [110,169],[129,168],[128,188],
                [120,189],[114,193],[111,190]
            ]),

            knee: copyPart([
                [131,188],[146,187],[149,200],
                [146,205],[132,205],[128,196]
            ]),

            pouch: copyPart([
                [108,142],[132,144],[129,168],
                [110,169],[105,165]
            ]),

            shin: copyPart([
                [130,194],[147,194],[149,204],
                [148,219],[130,223]
            ]),

            boot: copyPart([
                [130,213],[148,213],[164,220],
                [164,231],[128,231]
            ]),

            sleeve: [
                copyPart(sleeve, 0.4),
                copyPart(sleeve)
            ],

            glove: [
                copyPart(glove, 0.4),
                copyPart(glove)
            ]
        };
    }


    // Rotate a body part around its joint
    function drawPart(
        part,
        x,
        y,
        pivotX,
        pivotY,
        degrees
    )
    {
        context.save();

        context.translate(x, y);

        context.rotate(degrees * radiansPerDegree);

        context.drawImage(
            part.partCanvas,
            part.x - pivotX,
            part.y - pivotY
        );

        context.restore();
    }


    // Draw clothing between body joints
    function drawCloth(x1, y1, x2, y2, width, color)
    {
        context.lineCap = "round";

        context.lineWidth = width;

        context.strokeStyle = color;

        context.beginPath();

        context.moveTo(x1, y1);

        context.lineTo(x2, y2);

        context.stroke();
    }


    // Calculate leg and knee positions
    function drawLeg(
        hipX,
        hipY,
        [ankleX, ankleY, bootAngle],
        frontLeg
    )
    {
        const legX = ankleX - hipX;

        const legY = ankleY - hipY;

        const legLength =
            Math.max(1, Math.hypot(legX, legY));

        const kneeBend = Math.sqrt(
            Math.max(
                0,
                38 ** 2 - (legLength / 2) ** 2
            )
        );

        const kneeX =
            hipX + legX / 2 +
            legY / legLength * kneeBend;

        const kneeY =
            hipY + legY / 2 -
            legX / legLength * kneeBend;


        // Draw the leg
        drawCloth(
            hipX, hipY, kneeX, kneeY,
            24, "#160f0f"
        );

        drawCloth(
            hipX, hipY, kneeX, kneeY,
            19, frontLeg ? "#40302a" : "#281e1d"
        );

        drawCloth(
            hipX + 2, hipY, kneeX + 2, kneeY - 4,
            7, frontLeg ? "#574034" : "#392821"
        );

        drawCloth(
            kneeX, kneeY, ankleX, ankleY,
            19, "#201618"
        );

        drawCloth(
            kneeX, kneeY, ankleX, ankleY,
            14, "#392624"
        );


        // Calculate leg rotation
        const thighAngle =
            -Math.atan2(
                kneeX - hipX,
                kneeY - hipY
            ) / radiansPerDegree;

        const shinAngle =
            -Math.atan2(
                ankleX - kneeX,
                ankleY - kneeY
            ) / radiansPerDegree;


        // Draw leg sprites
        drawPart(
            parts.fabric, kneeX, kneeY,
            120, 190, thighAngle
        );

        drawPart(
            parts.knee, kneeX, kneeY,
            139, 196, shinAngle
        );

        drawPart(
            parts.shin, ankleX, ankleY,
            139, 219, shinAngle
        );

        drawPart(
            parts.boot, ankleX, ankleY,
            139, 219, bootAngle
        );
    }


    // Calculate arm and elbow positions
    function drawArm(
        [shoulderX, shoulderY],
        [handX, handY],
        armLayer
    )
    {
        const reachX = handX - shoulderX;

        const reachY = handY - shoulderY;

        const reach = Math.min(
            73,
            Math.max(
                7,
                Math.hypot(reachX, reachY)
            )
        );

        const reachAngle =
            Math.atan2(reachX, reachY);

        const shoulderAngle = Math.acos(
            (reach ** 2 + 33 ** 2 - 40 ** 2) /
            (66 * reach)
        );

        const elbowAngle = Math.acos(
            (reach ** 2 + 40 ** 2 - 33 ** 2) /
            (80 * reach)
        );

        const upperArmAngle =
            reachAngle - shoulderAngle;

        const elbowX =
            shoulderX + 33 * Math.sin(upperArmAngle);

        const elbowY =
            shoulderY + 33 * Math.cos(upperArmAngle);


        // Draw the arm
        drawCloth(
            shoulderX, shoulderY,
            elbowX, elbowY,
            17, "#281c19"
        );

        drawPart(
            parts.sleeve[armLayer],
            shoulderX, shoulderY,
            107, 99,
            -upperArmAngle / radiansPerDegree - 19
        );

        drawPart(
            parts.glove[armLayer],
            elbowX, elbowY,
            96, 131,
            5 - (reachAngle + elbowAngle) /
            radiansPerDegree
        );
    }


    // Draw the complete character pose
    function drawPose(
        hipX,
        hipY,
        bodyAngle,
        headAngle,
        coatAngle,
        backFoot,
        frontFoot,
        backHand,
        frontHand
    )
    {
        const cos =
            Math.cos(bodyAngle * radiansPerDegree);

        const sin =
            Math.sin(bodyAngle * radiansPerDegree);


        // Calculate a position relative to the body
        const bodyPoint = (offsetX, offsetY) => [

            hipX + offsetX * cos - offsetY * sin,

            hipY + offsetY * cos + offsetX * sin

        ];


        const backShoulder = bodyPoint(13, -40);

        const frontShoulder = bodyPoint(-16, -45);

        const lowPose =
            Player.Active_Move !== "Climb";


        // Draw clothing and limbs
        if (lowPose)
        {
            drawPart(
                parts.fold,
                hipX, hipY,
                124, 144,
                coatAngle
            );
        }

        drawLeg(
            hipX + 7,
            hipY,
            backFoot,
            false
        );

        drawArm(backShoulder, backHand, 0);

        drawLeg(
            hipX - 7,
            hipY,
            frontFoot,
            true
        );

        if (!lowPose)
        {
            drawPart(
                parts.tails,
                hipX, hipY,
                124, 144,
                coatAngle
            );
        }


        // Draw the upper body
        context.save();

        context.translate(hipX, hipY);

        context.rotate(bodyAngle * radiansPerDegree);

        drawCloth(
            -11, -4, -4, -42,
            22, "#261914"
        );

        drawPart(
            parts.coat,
            0, 0,
            124, 144, 0
        );

        drawPart(
            parts.pouch,
            lowPose && bodyAngle < 0 ? 5 : 0,
            lowPose ? -10 : -1,
            124, 144,
            -bodyAngle * 0.45
        );

        context.restore();


        // Draw the head and front arm
        drawPart(
            parts.head,
            ...bodyPoint(6, -69),
            130, 75,
            headAngle
        );

        drawArm(frontShoulder, frontHand, 1);
    }


    /* ====================================== */
    /* CROUCH ANIMATION                       */
    /* ====================================== */

    function drawCrouch(elapsedSeconds)
    {
        const moving =
            Player.Horizontal_Speed > 0;

        const strideAngle =
            elapsedSeconds * 2 * Math.PI / 0.66;

        const stride =
            moving ? Math.cos(strideAngle) : 0;

        const footLift =
            moving ? 12 * Math.sin(strideAngle) : 0;

        drawPose(
            86,
            196 + Math.sin(elapsedSeconds * 4),
            65,
            10,
            65,

            [119 - 15 * stride,
             221 - Math.max(0, footLift), 0],

            [92 + 16 * stride,
             215 + Math.min(0, footLift), 17],

            [161 + stride * 12, 180],

            [142 - stride * 16, 193]
        );
    }


    /* ====================================== */
    /* SLIDE ANIMATION                        */
    /* ====================================== */

    function drawSlide(progress)
    {
        const lean =
            Math.sin(progress * Math.PI);

        drawPose(
            125,
            210,
            -62 - 7 * lean,
            -26,
            76,

            [168, 218, -34],

            [195, 219, -21],

            [147, 166],

            [18, 220]
        );
    }


    /* ====================================== */
    /* CLIMB ANIMATION                        */
    /* ====================================== */

    function drawClimb(progress)
    {
        const liftProgress =
            Math.min(1, progress / 0.7);

        const stepProgress =
            Math.max(0, (progress - 0.7) / 0.3);

        const kneeLift =
            Math.sin(Math.PI * progress);


        // Match the boot to the ledge height
        const ledgeY =
            232 -
            Player.Climb_Path.Ledge_Height *
            (1 - liftProgress) *
            256 / Character.offsetHeight;

        drawPose(
            92 + 24 * progress,

            145 + 24 * kneeLift,

            14 + 22 * kneeLift - 10 * stepProgress,

            10 * kneeLift,

            -13,

            [160 + 12 * kneeLift - 25 * stepProgress,
             ledgeY - 14, 5],

            [120 - 26 * kneeLift, 215, 18],

            [170 - 35 * stepProgress,
             Math.min(ledgeY - 9, 177)],

            [161 - 60 * stepProgress,
             Math.min(ledgeY - 8, 168)]
        );
    }


    /* ====================================== */
    /* SELECT CHARACTER ANIMATION              */
    /* ====================================== */

    return function Animate_Character()
    {
        const activeMove = Player.Active_Move;


        // Restore the original character GIF
        if (
            activeMove !== "Crouch" &&
            activeMove !== "Slide" &&
            activeMove !== "Climb"
        )
        {
            if (canvas && !canvas.hidden)
            {
                canvas.hidden = true;

                Character_Sprite.style.visibility = "";
            }

            return;
        }


        // Wait until the sprite has loaded
        if (
            !Character_Sprite.complete ||
            !Character_Sprite.naturalWidth
        )
        {
            return;
        }


        // Prepare animation canvas
        if (!canvas)
        {
            prepareCanvas();
        }


        // Hide the original GIF during special movements
        canvas.hidden = false;

        Character_Sprite.style.visibility = "hidden";


        // Clear the previous animation frame
        context.clearRect(0, 0, 256, 256);

        context.save();


        // Face left when moving left
        if (Player.Facing_Direction === -1)
        {
            context.translate(mirrorCenter * 2, 0);

            context.scale(-1, 1);
        }


        // Crouching
        if (activeMove === "Crouch")
        {
            drawCrouch(Player.Move_Elapsed_Seconds);
        }


        // Sliding
        if (activeMove === "Slide")
        {
            drawSlide(Player.Move_Progress);
        }


        // Climbing
        if (activeMove === "Climb")
        {
            drawClimb(Player.Move_Progress);
        }


        context.restore();
    };

})();