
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
}

