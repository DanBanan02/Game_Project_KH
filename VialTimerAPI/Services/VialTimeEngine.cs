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
        if(session.Status != GameStatus.Running)
        return;

        if (session.Status != GameStatus.Running)
        return;

        long currentTimestamp = Stopwatch.GetTimestamp();//Stopwatch.Time() gir oss et tall, ikke sekunder. Stopwatch.Frequency forteller hvor mange tidsenheter som tilsvarer ett sekund.

        double elapsedSeconds = (currentTimestamp - session.LastTimestamp)/(double)Stopwatch.Frequency;

        session.LastTimestamp = currentTimestamp;

        double adjustedSeconds = elapsedSeconds * session.TimeMultiplier;

        session.RealWorldTimeRemaining -= TimeSpan.FromSeconds(adjustedSeconds); //her trekker vi fra den beregnede tiden fra HP tiden

        if(session.RealWorldTimeRemaining <= TimeSpan.Zero)
        {
            //
            session.RealWorldTimeRemaining = TimeSpan.Zero;
            session.Status = GameStatus.GameOver; 
        }
    }

    public void ResetTimeStamp(GameSession session)
    {
        session.LastTimestamp = Stopwatch.GetTimestamp();
    }
}



//Her skal det ikke opprettes spilløkter eller bestemme spillregler. 
//Her skal vi kun beregne tid og oppdatere spillverdier. 