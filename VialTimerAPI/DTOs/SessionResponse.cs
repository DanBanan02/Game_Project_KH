
using VialTimerAPI.Models;

namespace VialTimerAPI.DTOs;

public class SessionResponse
{
    public Guid SessionId { get; set; }
    public GameStatus Status { get; set; }
    public GamePlane CurrentPlane { get; set; }
    public TimeSpan RealWorldTimeRemaining { get; set; }
    public TimeSpan VoidTimeElapsed { get; set; }
    public PauseReason PauseReason { get; set; }
    public double TimeMultiplier { get; set; }
}