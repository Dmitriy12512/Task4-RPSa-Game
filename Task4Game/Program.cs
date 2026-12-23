using System.Security.Cryptography;
using System.Text;
using Microsoft.Extensions.Caching.Memory;

var builder = WebApplication.CreateBuilder(args);
builder.Services.AddMemoryCache();

var app = builder.Build();
app.UseDefaultFiles();
app.UseStaticFiles();

app.MapPost("/api/round", (CreateRoundRequest req, IMemoryCache cache) =>
{
    var moves = req.Moves?
        .Select(m => (m ?? string.Empty).Trim())
        .ToArray() ?? [];

    if (moves.Length < 3 || moves.Length % 2 == 0)
        return Results.BadRequest(new { error = "The number of moves must be odd and at least 3." });
    if (moves.Any(string.IsNullOrEmpty))
        return Results.BadRequest(new { error = "Move names cannot be empty." });
    if (moves.Select(m => m.ToLowerInvariant()).Distinct().Count() != moves.Length)
        return Results.BadRequest(new { error = "Every move must have a unique name." });

    byte[] key = RandomNumberGenerator.GetBytes(32);
    int computerIndex = RandomNumberGenerator.GetInt32(moves.Length);
    string computerMove = moves[computerIndex];
    byte[] mac = HMACSHA256.HashData(key, Encoding.UTF8.GetBytes(computerMove));
    string commitment = Convert.ToHexStringLower(mac);

    string roundId = Convert.ToHexStringLower(RandomNumberGenerator.GetBytes(16));
    cache.Set(roundId, new RoundState(moves, key, computerIndex, computerMove, commitment),
        new MemoryCacheEntryOptions { AbsoluteExpirationRelativeToNow = TimeSpan.FromMinutes(30) });

    return Results.Ok(new { roundId, commitment });
});

app.MapPost("/api/round/{roundId}/play", (string roundId, PlayRequest req, IMemoryCache cache) =>
{
    if (!cache.TryGetValue(roundId, out RoundState? state) || state is null)
        return Results.NotFound(new { error = "Round not found or expired." });

    if (req.PlayerChoice < 0 || req.PlayerChoice >= state.Moves.Length)
        return Results.BadRequest(new { error = "Invalid move index." });

    // Consume the round so it cannot be replayed
    cache.Remove(roundId);

    string result;
    if (req.PlayerChoice == state.ComputerIndex)
    {
        result = "It's a draw";
    }
    else
    {
        int distance = (req.PlayerChoice - state.ComputerIndex + state.Moves.Length) % state.Moves.Length;
        result = distance <= (state.Moves.Length - 1) / 2 ? "You win!" : "Computer wins!";
    }

    return Results.Ok(new
    {
        result,
        playerMove = state.Moves[req.PlayerChoice],
        computerMove = state.ComputerMove,
        commitment = state.Commitment,
        key = Convert.ToHexStringLower(state.Key)
    });
});

app.Run();

record CreateRoundRequest(string[] Moves);
record PlayRequest(int PlayerChoice);
record RoundState(string[] Moves, byte[] Key, int ComputerIndex, string ComputerMove, string Commitment);