using System.Net.Http.Json;
using System.Text.Json;
using DroneInventory.Api.Data;
using DroneInventory.Api.Demo;
using Microsoft.Extensions.DependencyInjection;

namespace DroneInventory.Api.Tests;

/// <summary>Scenarios of the requirements "Demo data" and "Demo data only for an empty database" (REQ-055).</summary>
public sealed class DemoDataApiTests : IDisposable
{
    private static readonly DateOnly Today = new(2026, 11, 30);

    private readonly DroneInventoryApiFactory _factory = new();
    private readonly HttpClient _client;

    public DemoDataApiTests()
    {
        _factory.Time.SetNow(new DateTimeOffset(Today, new TimeOnly(9, 0), TimeSpan.Zero));
        _client = _factory.CreateClient();
    }

    [Fact]
    public async Task Fill_an_empty_database()
    {
        Assert.True(await SeedAsync());

        var drones = await GetAsync("/api/drones");
        var statuses = drones.Select(drone => drone.GetProperty("status").GetString()).ToHashSet();
        Assert.Equal(["Available", "Defective", "Loaned"], statuses.Order());

        var active = await GetAsync("/api/loans?status=Active");
        Assert.Contains(active, loan => loan.GetProperty("isOverdue").GetBoolean());
        Assert.Contains(active, loan => loan.GetProperty("isDueToday").GetBoolean());
        Assert.Contains(active, loan => loan.GetProperty("isLongRunning").GetBoolean());

        var reservations = await GetAsync("/api/reservations");
        Assert.Contains(reservations, reservation => reservation.GetProperty("isToday").GetBoolean());
        Assert.Contains(reservations, reservation => reservation.GetProperty("droneIsLoaned").GetBoolean());

        var history = await GetAsync("/api/loans?status=Returned");
        Assert.True(history.Count >= 30);
        Assert.Contains(history, loan => loan.GetProperty("missingBatteries").GetInt32() > 0);
        Assert.Contains(history, loan => loan.GetProperty("droneId").ValueKind == JsonValueKind.Null);
        Assert.Contains(history, loan => loan.GetProperty("studentGroupId").ValueKind == JsonValueKind.Null);

        Assert.Single(await GetAsync("/api/drones/trash"));
        Assert.Single(await GetAsync("/api/student-groups/trash"));

        var groups = await GetAsync("/api/student-groups");
        Assert.Contains(groups, group => group.GetProperty("name").GetString() == "Lehrerteam");
        var group1 = groups.Single(group => group.GetProperty("name").GetString() == "4AHIF Gruppe 1");
        var details = await _client.GetFromJsonAsync<JsonElement>($"/api/student-groups/{group1.GetProperty("id").GetInt32()}");
        Assert.Contains(details.GetProperty("members").EnumerateArray(), member => member.GetProperty("isLeader").GetBoolean());

        var defects = await GetAsync("/api/defects");
        Assert.Contains(defects, defect => defect.GetProperty("repairedOn").ValueKind == JsonValueKind.Null);
        Assert.Contains(defects, defect => defect.GetProperty("repairedOn").ValueKind != JsonValueKind.Null);
    }

    [Fact]
    public async Task Dates_follow_the_day_of_the_start()
    {
        await SeedAsync();

        var active = await GetAsync("/api/loans?status=Active");
        Assert.All(
            active.Where(loan => loan.GetProperty("isOverdue").GetBoolean()),
            loan => Assert.True(DateOnly.Parse(loan.GetProperty("dueDate").GetString()!) < Today));

        var reservations = await GetAsync("/api/reservations");
        Assert.All(reservations, reservation => Assert.True(DateOnly.Parse(reservation.GetProperty("date").GetString()!) >= Today));
    }

    [Fact]
    public async Task Database_already_has_data()
    {
        var created = await _client.PostAsJsonAsync("/api/drones", new { name = "TELLO-07" });
        created.EnsureSuccessStatusCode();

        Assert.False(await SeedAsync());

        var drones = await GetAsync("/api/drones");
        Assert.Equal("TELLO-07", Assert.Single(drones).GetProperty("name").GetString());
        Assert.Empty(await GetAsync("/api/student-groups"));
    }

    private async Task<bool> SeedAsync()
    {
        using var scope = _factory.Services.CreateScope();
        var db = scope.ServiceProvider.GetRequiredService<DroneInventoryDbContext>();
        return await DemoData.SeedAsync(db, Today);
    }

    private async Task<List<JsonElement>> GetAsync(string url) =>
        [.. (await _client.GetFromJsonAsync<JsonElement>(url)).EnumerateArray()];

    public void Dispose()
    {
        _client.Dispose();
        _factory.Dispose();
    }
}
