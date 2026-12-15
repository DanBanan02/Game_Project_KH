namespace VialTimerAPI.Models;

public enum GameStatus // enum er en spesiall klasse som definerer "constants", de er read only og kan ikke endres eksternt
{
    Running,
    Paused,
    GameOver,
    Ended,
    ConnectionLost
}