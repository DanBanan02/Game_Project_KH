using VialTimerAPI.Models;

namespace VialTimerAPI.Services;

public class GameSessionService
{
    private readonly VialTimeEngine _timeEngine;
    private GameSession? _activeSession; //Dette er referansen til den aktive spilløkten

    private readonly object _sessionLock = new();

    public GameSessionService(VialTimeEngine timeEngine) //Dependancy injection, tjenesten mottar tidsmotor gjennom konstruktøren. 
    {
        _timeEngine = timeEngine;
    }

    public GameSession CreateSession()
    {
        lock (_sessionLock) //dette beskytter operasjonene mot at flere forespørsler endrer spilløkten samtidig.
        {
            if (_activeSession != null &&
                (_activeSession.Status == GameStatus.Running ||
                 _activeSession.Status == GameStatus.Paused))
            {
                throw new InvalidOperationException(
                    "An active game session already exists.");
            }

            var session = new GameSession();

            _timeEngine.Start(session);

            _activeSession = session;

            return session;
        }
    }

    public GameSession? GetSession()
    {
        lock (_sessionLock)
        {
            if (_activeSession == null)
                return null;

            _timeEngine.Update(_activeSession); // Hver gang klienten ber om spillstatus, oppdateres tiden først. Dermed bruker vi faktisk forløpt tid, ikke antall forespørsler.

            return _activeSession;
        }
    }

    public bool EndSession() //avslutter spilløkten, en game over status beholder slik at vi ikke overskriver årsaken til at spillet stoppet. 
    {
        lock (_sessionLock)
        {
            if (_activeSession == null)
                return false;

            _timeEngine.Update(_activeSession);

            if (_activeSession.Status != GameStatus.GameOver)
            {
                _activeSession.Status = GameStatus.Ended;
            }

            return true;
        }
    }

    public bool PauseSession(PauseReason reason)
    {
        lock (_sessionLock)
        {
            if (_activeSession == null)
                return false;

            if (_activeSession.Status != GameStatus.Running)
                return false;

            if (reason == PauseReason.None)
                return false;

            _timeEngine.Update(_activeSession);

            // Update kan ha ført til GameOver.
            if (_activeSession.Status != GameStatus.Running)
                return false;

            _activeSession.Status = GameStatus.Paused;
            _activeSession.PauseReason = reason;

            return true;
        }
    }

    public bool SwitchPlane(GamePlane targetPlane)
    {
        lock (_sessionLock)
        {
            if (_activeSession == null)
                return false;
            if (!Enum.IsDefined(targetPlane))
                return false;

            if (_activeSession.Status != GameStatus.Running)
                return false;

            if (_activeSession.CurrentPlane == targetPlane)
                return false;

            // Oppdater tiden på nåværende plane.
            _timeEngine.Update(_activeSession);

            // Kontroller om oppdateringen førte til GameOver.
            if (_activeSession.Status != GameStatus.Running)
                return false;

            // Krediter Void-tid når spilleren returnerer.
            if (_activeSession.CurrentPlane == GamePlane.TheVoid &&
                targetPlane == GamePlane.RealWorld)
            {
                _activeSession.RealWorldTimeRemaining +=
                    _activeSession.VoidTimeElapsed;

                _activeSession.VoidTimeElapsed = TimeSpan.Zero;
            }

            // Bytt plane.
            _activeSession.CurrentPlane = targetPlane;

            // Start en ny tidsmåling.
            _timeEngine.ResetTimestamp(_activeSession);

            return true;
        }
    }
    public bool ResumeSession(PauseReason reason)
    {
        lock (_sessionLock)
        {
            if (_activeSession == null)
            return false;

            if (_activeSession.Status != GameStatus.Paused)
            return false;

            if (_activeSession.PauseReason !=reason)
            return false;
            _activeSession.PauseReason = PauseReason.None;
            _activeSession.Status = GameStatus.Running;

            _timeEngine.ResetTimestamp(_activeSession);

            return true;
        }
    }
}

