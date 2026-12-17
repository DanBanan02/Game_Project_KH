using VialTimerAPI;

namespace VialTimerAPI.DTOs;
public class ApiErrorResponse
{
    public bool Success {get; set;} = false;
    public string Message {get; set;} = "";

}