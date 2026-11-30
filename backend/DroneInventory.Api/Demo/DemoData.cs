using DroneInventory.Api.Data;
using DroneInventory.Api.Domain;
using Microsoft.EntityFrameworkCore;

namespace DroneInventory.Api.Demo;

/// <summary>
/// Fills an empty database with demo data that shows every state of the pages (REQ-055). All dates are relative to
/// today, so overdue, due and long-running loans and the reservations are right on any day.
/// </summary>
public static class DemoData
{
    /// <summary>The start option that fills the database and ends the application.</summary>
    public const string Option = "--demo-data";

    /// <summary>Fills the database; false, and nothing changed, when it already contains data.</summary>
    public static async Task<bool> SeedAsync(DroneInventoryDbContext db, DateOnly today, CancellationToken cancellationToken = default)
    {
        if (await db.Drones.AnyAsync(cancellationToken)
            || await db.StudentGroups.AnyAsync(cancellationToken)
            || await db.Loans.AnyAsync(cancellationToken)
            || await db.Reservations.AnyAsync(cancellationToken)
            || await db.DefectReports.AnyAsync(cancellationToken))
        {
            return false;
        }

        DateOnly Day(int offset) => today.AddDays(offset);

        // Groups and drones first, so the defect reports can name the reporting group by its id.
        await using var transaction = await db.Database.BeginTransactionAsync(cancellationToken);

        // Student groups: with a leader, without a leader, without members and one in the trash.
        var group1 = Group("4AHIF Gruppe 1", ("Anna Huber", true), ("Ben Gruber", false), ("Clara Mayr", false));
        var group2 = Group("4AHIF Gruppe 2", ("David Wimmer", true), ("Eva Pichler", false));
        var robotics = Group("4BHIF Robotik", ("Felix Steiner", true), ("Greta Moser", false), ("Hannah Lechner", false), ("Jonas Brandstätter", false));
        var project = Group("3AHIF Projekt", ("Lena Hofer", false), ("Max Bauer", false));
        var club = Group("Drohnen-AG", ("Nina Winkler", true), ("Paul Aigner", false), ("Sara Eder", false));
        var thesis = Group("5AHIF Diplomarbeit", ("Tobias Reiter", true), ("Lukas Fuchs", false));
        var teachers = Group("Lehrerteam");
        var oldGroup = Group("3BHIF 2025/26", ("Mia Koller", true), ("Noah Berger", false));
        oldGroup.DeletedAt = Day(-5);
        StudentGroup[] groups = [group1, group2, robotics, project, club, thesis, teachers, oldGroup];
        db.StudentGroups.AddRange(groups);

        // Drones: available, loaned, defective and one in the trash.
        var tello = Enumerable.Range(1, 8)
            .Select(number => new Drone { Name = $"TELLO-{number:00}", Description = number % 2 == 0 ? "DJI Tello, schwarz" : "DJI Tello, weiß" })
            .ToArray();
        var mini1 = new Drone { Name = "DJI-MINI-01", Description = "DJI Mini 4 Pro mit Kamera" };
        var mini2 = new Drone { Name = "DJI-MINI-02", Description = "DJI Mini 4 Pro mit Kamera" };
        var avata = new Drone { Name = "DJI-AVATA-01", Description = "FPV-Drohne mit Brille" };
        var anafi = new Drone { Name = "PARROT-ANAFI-01", Description = "Ausgemustert", DeletedAt = Day(-3) };
        Drone[] drones = [.. tello, mini1, mini2, avata, anafi];
        db.Drones.AddRange(drones);
        await db.SaveChangesAsync(cancellationToken);

        // Active loans: normal, overdue, due today, long-running and loaned today.
        var activeLoans = new List<Loan>
        {
            Active(tello[0], group1, Day(-2), due: Day(3), batteries: 3, propellers: 8, note: "Flugübung im Turnsaal"),
            Active(tello[1], robotics, Day(-6), due: Day(-2), batteries: 2, propellers: 4, note: "Hinderniskurs"),
            Active(tello[2], group2, Day(-3), due: Day(0), batteries: 2, propellers: 0),
            Active(mini1, thesis, Day(-12), due: null, batteries: 3, propellers: 4, note: "Luftaufnahmen für die Diplomarbeit"),
            Active(tello[3], club, Day(-20), due: Day(-9), batteries: 4, propellers: 8),
            Active(tello[4], project, Day(0), due: null, batteries: 1, propellers: 0),
        };
        db.Loans.AddRange(activeLoans);

        // Returned loans of the last months, one after the other per drone, with a few missing accessories.
        Drone[] historyDrones = [.. tello, mini1, mini2, avata, anafi];
        StudentGroup[] historyGroups = [group1, group2, robotics, project, club, thesis, oldGroup];
        var counter = 0;
        foreach (var (drone, index) in historyDrones.Select((drone, index) => (drone, index)))
        {
            var end = activeLoans.FirstOrDefault(loan => loan.Drone == drone)?.LoanDate.AddDays(-2)
                ?? (drone == anafi ? Day(-4) : drone == tello[7] ? Day(-6) : Day(-3));
            var start = Day(-110 + index * 3);
            while (true)
            {
                counter++;
                var length = 1 + counter * 7 % 6;
                var returnDate = start.AddDays(length);
                if (returnDate > end)
                {
                    break;
                }

                var group = historyGroups[(counter * 5 + index) % historyGroups.Length];
                var missingBattery = counter % 11 == 0 ? 1 : 0;
                var missingPropellers = counter % 13 == 0 ? 2 : 0;
                db.Loans.Add(Returned(
                    drone,
                    group,
                    start,
                    returnDate,
                    batteries: 1 + counter % 4,
                    propellers: counter % 3 * 4,
                    missingBattery,
                    missingPropellers,
                    note: counter % 9 == 0 ? "Wandertag" : counter % 7 == 0 ? "Freifach Robotik" : null));
                start = returnDate.AddDays(2 + counter * 3 % 9);
            }
        }

        // Loans of a drone and of a group that were deleted for good with "keep the history".
        db.Loans.AddRange(
            Former(null, "TELLO-00", group1, null, Day(-150), Day(-146)),
            Former(null, "TELLO-00", null, "2AHIF 2024/25", Day(-140), Day(-138)),
            Former(tello[5], null, null, "2AHIF 2024/25", Day(-135), Day(-130)));

        // Damage history: open defects of two drones and repaired ones of others.
        avata.DefectNote = "Akku bläht sich auf";
        avata.DefectGroupName = robotics.Name;
        tello[7].DefectNote = "Propellerhalterung gebrochen";
        tello[7].DefectGroupName = group2.Name;
        db.DefectReports.AddRange(
            Defect(avata, robotics, "Akku bläht sich auf", Day(-1), repaired: null),
            Defect(tello[7], group2, "Propellerhalterung gebrochen", Day(-4), repaired: null),
            Defect(tello[2], group2, "Motor 2 brummt laut", Day(-40), repaired: Day(-35)),
            Defect(mini1, thesis, "Gimbal klemmt", Day(-70), repaired: Day(-60)),
            Defect(tello[0], club, "Kamera zeigt kein Bild", Day(-25), repaired: Day(-24)),
            Defect(anafi, oldGroup, "Gehäuse gerissen", Day(-30), repaired: Day(-20)),
            new DefectReport { Drone = tello[5], StudentGroupName = "2AHIF 2024/25", Description = "Landefuß abgebrochen", ReportedOn = Day(-130), RepairedOn = Day(-128) });

        // Reservations: today (one for a drone that is still loaned) and the coming days.
        db.Reservations.AddRange(
            Reserve(tello[5], group1, Day(0)),
            Reserve(tello[0], club, Day(0)),
            Reserve(tello[6], robotics, Day(1)),
            Reserve(mini2, thesis, Day(2)),
            Reserve(tello[5], group2, Day(4)),
            Reserve(tello[6], project, Day(6)),
            Reserve(mini2, club, Day(9)));

        await db.SaveChangesAsync(cancellationToken);
        await transaction.CommitAsync(cancellationToken);
        return true;
    }

    private static StudentGroup Group(string name, params (string Name, bool IsLeader)[] members)
    {
        var group = new StudentGroup { Name = name };
        group.Members.AddRange(members.Select(member => new StudentGroupMember { Name = member.Name, IsLeader = member.IsLeader }));
        return group;
    }

    private static Loan Active(Drone drone, StudentGroup group, DateOnly loanDate, DateOnly? due, int batteries, int propellers, string? note = null) =>
        new()
        {
            Drone = drone,
            StudentGroup = group,
            LoanDate = loanDate,
            DueDate = due,
            Note = note,
            Items = Items(batteries, propellers, returned: false, 0, 0),
        };

    private static Loan Returned(
        Drone drone,
        StudentGroup group,
        DateOnly loanDate,
        DateOnly returnDate,
        int batteries,
        int propellers,
        int missingBatteries,
        int missingPropellers,
        string? note) =>
        new()
        {
            Drone = drone,
            StudentGroup = group,
            LoanDate = loanDate,
            ReturnDate = returnDate,
            Status = LoanStatus.Returned,
            Note = note,
            Items = Items(batteries, propellers, returned: true, missingBatteries, propellers > 0 ? missingPropellers : 0),
        };

    private static Loan Former(Drone? drone, string? droneName, StudentGroup? group, string? groupName, DateOnly loanDate, DateOnly returnDate) =>
        new()
        {
            Drone = drone,
            FormerDroneName = droneName,
            StudentGroup = group,
            FormerStudentGroupName = groupName,
            LoanDate = loanDate,
            ReturnDate = returnDate,
            Status = LoanStatus.Returned,
            Items = Items(2, 4, returned: true, 0, 0),
        };

    private static List<LoanItem> Items(int batteries, int propellers, bool returned, int missingBatteries, int missingPropellers)
    {
        var items = new List<LoanItem>();
        if (batteries > 0)
        {
            items.Add(new LoanItem { Type = LoanItemType.Battery, Quantity = batteries, ReturnedQuantity = returned ? batteries - missingBatteries : null });
        }

        if (propellers > 0)
        {
            items.Add(new LoanItem { Type = LoanItemType.Propeller, Quantity = propellers, ReturnedQuantity = returned ? propellers - missingPropellers : null });
        }

        return items;
    }

    private static DefectReport Defect(Drone drone, StudentGroup group, string description, DateOnly reported, DateOnly? repaired) =>
        new() { Drone = drone, StudentGroupId = group.Id, StudentGroupName = group.Name, Description = description, ReportedOn = reported, RepairedOn = repaired };

    private static Reservation Reserve(Drone drone, StudentGroup group, DateOnly date) =>
        new() { Drone = drone, StudentGroup = group, Date = date };
}
