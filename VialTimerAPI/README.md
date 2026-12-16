### Will include running instrctions for the game API ###


### Gjøremål for 16 Desember ###
Implementer GameSessionService, registrer begge tjenestene i Program.cs, og kjør dotnet build.

### API end points and their responsibilities ### 
POST	/api/session	    Opprette og starte spilløkt
GET	    /api/session	    Hente spillstatus
DELETE	/api/session	    Avslutte spilløkt
POST	/api/session/pause	Pause spillet
POST	/api/session/resume	Gjenoppta spillet
POST	/api/session/plane	Bytte mellom planes
