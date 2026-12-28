
using Microsoft.AspNetCore.Mvc;
using VialTimerAPI.DTOs;
using VialTimerAPI.Models;
using VialTimerAPI.Services;

namespace VialTimerAPI.Controllers;

[ApiController]
[Route("api/[controller]")]
public class SessionController : ControllerBase
{
    private readonly GameSessionService _sessionService;

    public SessionController(GameSessionService sessionService)
    {
        _sessionService = sessionService;
    }

    [HttpPost]
    public ActionResult<SessionResponse> CreateSession()
    {
        try
        {
            var session = _sessionService.CreateSession();

            return CreatedAtAction(
                nameof(GetSession),
                ToResponse(session));
        }
        catch (InvalidOperationException)
        {
            return Conflict(new ApiErrorResponse
            {
                Message = "An active game session already exists."
            });
        }
    }

    [HttpGet]
    public ActionResult<SessionResponse> GetSession()
    {
        var session = _sessionService.GetSession();

        if (session == null)
            return NotFound(new ApiErrorResponse
            {
                Message = "No active game session exists"
            });

        return Ok(ToResponse(session));
    }

    [HttpDelete]
    public IActionResult EndSession()
    {
        var ended = _sessionService.EndSession();

        if (!ended)
        {
            return NotFound(new ApiErrorResponse
            {
                Message = "No active game session"
            });
        }
            return NoContent();
    }


[HttpPost("pause")]
public IActionResult PauseSession([FromBody] PauseRequest request)
{
    if (!Enum.IsDefined(request.Reason) ||
        request.Reason == PauseReason.None)
    {
        return BadRequest(new ApiErrorResponse
        {
            Message = "Invalid pause reason."
        });
    }

    var paused = _sessionService.PauseSession(request.Reason);

    if (!paused)
        return Conflict(new ApiErrorResponse
        {
            Message = "The session could not be paused."
        });

    return NoContent();
}

[HttpPost("resume")]
public IActionResult ResumeSession([FromBody] ResumeRequest request)
{
    if (!Enum.IsDefined(request.Reason) ||
        request.Reason == PauseReason.None)
    {
        return BadRequest(new ApiErrorResponse
        {
            Message = "Invalid resume reason."
        });
    }

    var resumed = _sessionService.ResumeSession(request.Reason);

    if (!resumed)
        return Conflict(new ApiErrorResponse
        {
            Message = "The session could not be resumed."
        });

    return NoContent();
}

[HttpPost("plane")]
public IActionResult SwitchPlane([FromBody] SwitchPlaneRequest request)
{
    if (!Enum.IsDefined(request.TargetPlane))
    {
        return BadRequest(new ApiErrorResponse
        {
            Message = "Invalid target plane."
        });
    }

    var switched = _sessionService.SwitchPlane(request.TargetPlane);

    if (!switched)
        return Conflict(new ApiErrorResponse
        {
            Message = "The plane could not be changed."
        });

    return NoContent();
}


    private static SessionResponse ToResponse(GameSession session)
    {
        return new SessionResponse
        {
            SessionId = session.SessionId,
            Status = session.Status,
            CurrentPlane = session.CurrentPlane,
            RealWorldTimeRemaining = session.RealWorldTimeRemaining,
            VoidTimeElapsed = session.VoidTimeElapsed,
            PauseReason = session.PauseReason,
            TimeMultiplier = session.TimeMultiplier
        };
    }
}
