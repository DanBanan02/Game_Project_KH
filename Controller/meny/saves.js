/* One manual save, local to this browser and server address.
   The game, level file and editor draft are never written to. */
const KHSaves = (() => {
    const KEY = "kh.meny.last-beacon.v1";
    const LEVEL = "Level_01";
    const VERSION = 1;

    function validPlayer(player) {
        if (!player || typeof player !== "object") return false;

        const numbers = [
            "Position_X", "Position_Y", "Velocity_Y", "Horizontal_Speed",
            "Facing_Direction", "Move_Elapsed_Seconds", "Move_Progress"
        ];

        if (!numbers.every(name => Number.isFinite(player[name]))) return false;
        if (Math.abs(player.Facing_Direction) !== 1 ||
            typeof player.Grounded !== "boolean" ||
            player.Move_Elapsed_Seconds < 0 ||
            player.Move_Progress < 0 || player.Move_Progress > 1 ||
            ![null, "Climb", "Crouch", "Slide"].includes(player.Active_Move)) return false;

        // An unfinished climb also needs its start point and destination.
        const path = player.Climb_Path;
        if (player.Active_Move !== "Climb") return path === null;
        return !!path && ["Start_X", "Start_Y", "Distance_X", "Ledge_Height"]
            .every(name => Number.isFinite(path[name]));
    }

    function validate(save) {
        if (!save || save.version !== VERSION || save.level !== LEVEL ||
            !Number.isSafeInteger(save.tasksCompleted) || save.tasksCompleted < 0 ||
            save.tasksCompleted > requiredTasks ||
            typeof save.canTeleport !== "boolean" ||
            !Number.isFinite(Date.parse(save.savedAt)) || !validPlayer(save.player)) {
            throw new Error("This save is damaged or belongs to another level.");
        }
        return save;
    }

    function read() {
        let text;
        try {
            text = localStorage.getItem(KEY);
        } catch {
            throw new Error("Browser storage is blocked. Enable it to load or save.");
        }

        if (text === null) return null;

        let record;
        try {
            record = JSON.parse(text);
        } catch {
            throw new Error("The local save could not be read.");
        }
        return validate(record);
    }

    function write(snapshot) {
        const record = validate({
            ...snapshot,
            version: VERSION,
            level: LEVEL,
            savedAt: new Date().toISOString()
        });

        try {
            localStorage.setItem(KEY, JSON.stringify(record));
        } catch {
            throw new Error("Could not save. Check browser storage space and permissions.");
        }
        return record;
    }

    return { read, write };
})();
