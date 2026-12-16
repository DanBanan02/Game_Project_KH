using System.Diagnostics;
using System.Security.Cryptography.X509Certificates;
using VialTimerAPI.Models;

namespace VialTimerAPI.Services;
public class VialTimeEngine
{
    public void Start(GameSession session)
    {
        session.LastTimestamp = Stopwatch.GetTimestamp(); //Lagrer tidspunktet når spilløkten starter. dette blir referansepunkt for neste tidsberegning
    }
    
public void Update(GameSession session)
{
    if (session.Status != GameStatus.Running)
        return;

    long currentTimestamp = Stopwatch.GetTimestamp();

    double elapsedSeconds =
        (currentTimestamp - session.LastTimestamp)
        / (double)Stopwatch.Frequency;

    session.LastTimestamp = currentTimestamp;

    double adjustedSeconds =
        elapsedSeconds * session.TimeMultiplier;

    if (session.CurrentPlane == GamePlane.RealWorld)
    {
        session.RealWorldTimeRemaining -=
            TimeSpan.FromSeconds(adjustedSeconds);

        if (session.RealWorldTimeRemaining <= TimeSpan.Zero)
        {
            session.RealWorldTimeRemaining = TimeSpan.Zero;
            session.Status = GameStatus.GameOver;
        }
    }
    else if (session.CurrentPlane == GamePlane.TheVoid)
    {
        session.VoidTimeElapsed +=
            TimeSpan.FromSeconds(adjustedSeconds);
    }
}
    public void ResetTimeStamp(GameSession session)
    {
        session.LastTimestamp = Stopwatch.GetTimestamp();
    }
}



//Her skal det ikke opprettes spilløkter eller bestemme spillregler. 
//Her skal vi kun beregne tid og oppdatere spillverdier. 