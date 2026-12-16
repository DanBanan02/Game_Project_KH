using VialTimerAPI.Services;

var builder = WebApplication.CreateBuilder(args);

// Add services to the container.
builder.Services.AddControllers();
builder.Services.AddOpenApi();

builder.Services.AddSingleton<VialTimeEngine>();
builder.Services.AddSingleton<GameSessionService>();

var app = builder.Build();

// Configure the HTTP request pipeline.
if (app.Environment.IsDevelopment())
    {
        app.MapOpenApi();
    }

//app.UseHttpsRedirection(); // kommenteres ut, får en HTTPS feilmedling, HTTPS ikke nødvendig for dette prosjektet

app.MapControllers();

app.Run();
