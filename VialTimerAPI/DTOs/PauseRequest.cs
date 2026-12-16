using VialTimerAPI.Models;

namespace VialTimerAPI.DTOs;

public class PauseRequest
{
    public PauseReason Reason {get; set;}
}