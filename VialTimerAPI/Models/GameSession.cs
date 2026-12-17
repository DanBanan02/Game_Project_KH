namespace VialTimerAPI.Models;

public class GameSession
{
    public Guid SessionId {get; set;} = Guid.NewGuid(); // Guid står for Globaly unique identifier. Brukes til å skille en ting fra en annen, her bruker vi det for å identifisere hver spilløkt. 
    public GameStatus Status {get; set;} = GameStatus.Running;
    public GamePlane CurrentPlane {get; set;} = GamePlane.RealWorld;
    public TimeSpan RealWorldTimeRemaining {get; set;} = TimeSpan.FromMinutes(10); // setter tiden for en gamesession, her har vi 10 min
    public TimeSpan VoidTimeElapsed {get; set;} = TimeSpan.Zero;
    public PauseReason PauseReason{get; set;} = PauseReason.None;
    public double TimeMultiplier {get; set;} = 1.0;
    public long LastTimestamp {get; set;}
}