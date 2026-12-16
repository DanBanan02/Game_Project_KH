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

### Hva introduserer API-et ### 
- [ApiController] forteller ASP.NET Core at dette er en API-controller.
- [Route("api/[controller]")] gir oss basisadressen /api/session.
- [HttpPost], [HttpGet] og [HttpDelete] knytter metodene til HTTP-metodene.
- ActionResult<T> lar oss returnere både data og HTTP-statuskoder.
- CreatedAtAction() returnerer HTTP 201 når en spilløkt opprettes.
- Conflict() returnerer HTTP 409 hvis en aktiv spilløkt allerede finnes.
- NoContent() returnerer HTTP 204 når spilløkten avsluttes.
