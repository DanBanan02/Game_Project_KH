/* This launcher uses the existing controllers in the same order as Data/script.js.
   It owns its animation frame so Pause can cancel it without changing the
   original game's startup script or running a second loop. */
const KHGame = (() => {
    let running = false;
    let started = false;
    let frameID = null;
    let previousTime = null;

    function clearInput() {
        for (const key in Keys) Keys[key] = false;
        Crouch_Pressed = false;
        Climb_Pressed = false;
        Player.Axis = 0;
    }

    function frame(now) {
        if (!running) return;

        // The first frame after Resume starts a fresh clock.
        const delta = previousTime === null ? 0 : Math.min((now - previousTime) / 1000, 0.05);
        previousTime = now;

        if (delta > 0) {
            Movement(delta);
            Render_Character();
            Physics(delta);
            Render_Character();
            Update_Camera(delta);
        }
        frameID = requestAnimationFrame(frame);
    }

    function pause() {
        running = false;
        if (frameID !== null) cancelAnimationFrame(frameID);
        frameID = null;
        previousTime = null;
        clearInput();
    }

    function resume() {
        if (!started || running) return;
        clearInput();
        previousTime = null;
        running = true;
        frameID = requestAnimationFrame(frame);
    }

    function snapshot() {
        if (!started) throw new Error("Start a game before saving.");
        return {
            tasksCompleted,
            canTeleport,
            player: {
                Position_X: Player.Position_X,
                Position_Y: Player.Position_Y,
                Facing_Direction: Player.Facing_Direction,
                Velocity_Y: Player.Velocity_Y,
                Horizontal_Speed: Player.Horizontal_Speed,
                Grounded: Player.Grounded,
                Active_Move: Player.Active_Move,
                Move_Elapsed_Seconds: Player.Move_Elapsed_Seconds,
                Move_Progress: Player.Move_Progress,
                Climb_Path: Player.Climb_Path ? { ...Player.Climb_Path } : null
            }
        };
    }

    function restore(state) {
        const saved = state.player;

        // Change_Move sets the collision height and resets the timers.
        // Restore the saved timers afterwards, including a mid-slide or climb.
        Change_Move(saved.Active_Move);
        Player.Position_X = saved.Position_X;
        Player.Position_Y = saved.Position_Y;
        Player.Facing_Direction = saved.Facing_Direction;
        Player.Velocity_Y = saved.Velocity_Y;
        Player.Horizontal_Speed = saved.Horizontal_Speed;
        Player.Grounded = saved.Grounded;
        Player.Move_Elapsed_Seconds = saved.Move_Elapsed_Seconds;
        Player.Move_Progress = saved.Move_Progress;
        Player.Climb_Path = saved.Climb_Path ? { ...saved.Climb_Path } : null;
        tasksCompleted = state.tasksCompleted;
        canTeleport = state.canTeleport;
    }

    // Cache the actual resolved spawn for restarts on this page.
    // A new page always loads Level_01 through the existing level controller.
    let spawn = null;

    async function start(save = null) {
        pause();

        if (!spawn) {
            await Load_Level();
            Resolve_Spawn();
            spawn = { x: Player.Position_X, y: Player.Position_Y };
        }

        if (save) {
            restore(save);
        } else {
            Change_Move(null);
            Player.Position_X = spawn.x;
            Player.Position_Y = spawn.y;
            Player.Facing_Direction = 1;
            Player.Velocity_Y = 0;
            Player.Horizontal_Speed = 0;
            Player.Grounded = false;
            Player.Move_Elapsed_Seconds = 0;
            Player.Move_Progress = 0;
            Player.Climb_Path = null;

            // The exercise in game_logic.js completes sample tasks on load.
            // New Game always starts the player's actual progress at zero.
            tasksCompleted = 0;
            canTeleport = false;
        }

        Render_Character();
        Animate_Character();
        Update_Camera(0, true);
        started = true;
        resume();
    }

    return {
        start, pause, resume, snapshot,
        get running() { return running; },
        get started() { return started; }
    };
})();
