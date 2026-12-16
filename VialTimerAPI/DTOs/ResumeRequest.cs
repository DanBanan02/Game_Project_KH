using VialTimerAPI.Models;

namespace VialTimerAPI.DTOs;

public class ResumeRequest
{
    public PauseReason Reason {get; set;}
}