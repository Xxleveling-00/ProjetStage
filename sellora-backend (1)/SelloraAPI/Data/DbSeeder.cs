using Microsoft.EntityFrameworkCore;
using SelloraAPI.Models;
using System.Security.Cryptography;
using System.Text;

namespace SelloraAPI.Data;

public static class DbSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // ── Users ─────────────────────────────────────────────────────────
        Console.WriteLine("[SEEDER] Checking if users exist...");
        var users = await db.Users.ToListAsync();
        Console.WriteLine($"[SEEDER] Found {users.Count} existing users:");
        foreach (var user in users)
        {
            Console.WriteLine($"[SEEDER] User: {user.Email} / {user.Role} / Hash: {user.MotDePasse}");
        }

        // Define expected users
        var expectedUsers = new[]
        {
            new { Email = "admin@sellora.com",    Nom = "Admin",    Prenom = "Sellora",  Role = UserRole.ADMIN,    Password = "admin123" },
            new { Email = "manager@sellora.com",  Nom = "Manager",  Prenom = "Sellora",  Role = UserRole.MANAGER,  Password = "manager123" },
            new { Email = "caissier@sellora.com", Nom = "Caissier", Prenom = "Sellora",  Role = UserRole.CAISSIER, Password = "caissier123" }
        };

        // Helper to get permissions JSON string for a role
        string GetPermissionsJson(UserRole role) => role switch
        {
            UserRole.ADMIN => "[\"dashboard\",\"products\",\"categories\",\"clients\",\"suppliers\",\"achats\",\"ventes\",\"invoices\",\"devis\",\"returns\",\"stock\",\"users\",\"roles\",\"reports\",\"settings\"]",
            UserRole.MANAGER => "[\"dashboard\",\"products\",\"categories\",\"clients\",\"suppliers\",\"achats\",\"stock\",\"reports\"]",
            UserRole.CAISSIER => "[\"dashboard\",\"ventes\",\"stock\"]",
            UserRole.STOCK_MANAGER => "[\"dashboard\",\"stock\",\"products\",\"achats\"]",
            _ => "[]"
        };

        // Check which expected users are missing or incorrect
        var usersToAdd = new List<User>();
        var usersToUpdate = new List<User>();

        foreach (var expected in expectedUsers)
        {
            var existingUser = users.FirstOrDefault(u => u.Email == expected.Email);
            if (existingUser == null)
            {
                // User doesn't exist, create it
                Console.WriteLine($"[SEEDER] User {expected.Email} not found, will create");
                usersToAdd.Add(new User
                {
                    Nom = expected.Nom,
                    Prenom = expected.Prenom,
                    Email = expected.Email,
                    MotDePasse = Hash(expected.Password),
                    Role = expected.Role,
                    Statut = UserStatut.ACTIF,
                    Permissions = GetPermissionsJson(expected.Role)
                });
            }
            else
            {
                // User exists, check if data is correct
                var expectedHash = Hash(expected.Password);
                if (existingUser.Nom != expected.Nom ||
                    existingUser.Prenom != expected.Prenom ||
                    existingUser.Role != expected.Role ||
                    existingUser.MotDePasse != expectedHash)
                {
                    // Data is incorrect, update it
                    Console.WriteLine($"[SEEDER] User {expected.Email} has incorrect data, will update");
                    existingUser.Nom = expected.Nom;
                    existingUser.Prenom = expected.Prenom;
                    existingUser.Role = expected.Role;
                    existingUser.MotDePasse = expectedHash;
                    existingUser.Statut = UserStatut.ACTIF;
                    existingUser.Permissions = GetPermissionsJson(expected.Role);
                    usersToUpdate.Add(existingUser);
                }
                else
                {
                    Console.WriteLine($"[SEEDER] User {expected.Email} already exists with correct data");
                }
            }
        }

        // Skip removing unexpected users to avoid foreign key constraint errors
        // var unexpectedUsers = users.Where(u => !expectedUsers.Any(e => e.Email == u.Email)).ToList();
        // if (unexpectedUsers.Any())
        // {
        //     Console.WriteLine($"[SEEDER] Removing {unexpectedUsers.Count} unexpected users:");
        //     foreach (var user in unexpectedUsers)
        //     {
        //         Console.WriteLine($"[SEEDER] Removing: {user.Email}");
        //         db.Users.Remove(user);
        //     }
        // }

        // Add new users
        if (usersToAdd.Any())
        {
            Console.WriteLine($"[SEEDER] Adding {usersToAdd.Count} new users:");
            foreach (var user in usersToAdd)
            {
                Console.WriteLine($"[SEEDER] Adding: {user.Email}");
            }
            db.Users.AddRange(usersToAdd);
        }

        // Update existing users
        if (usersToUpdate.Any())
        {
            Console.WriteLine($"[SEEDER] Updating {usersToUpdate.Count} existing users:");
            foreach (var user in usersToUpdate)
            {
                Console.WriteLine($"[SEEDER] Updating: {user.Email}");
            }
        }

        if (usersToAdd.Any() || usersToUpdate.Any())
        {
            await db.SaveChangesAsync();
            Console.WriteLine("[SEEDER] User changes saved successfully");
        }

        // Verify final state
        var finalUsers = await db.Users.ToListAsync();
        Console.WriteLine($"[SEEDER] Final user count: {finalUsers.Count}");
        foreach (var user in finalUsers)
        {
            Console.WriteLine($"[SEEDER] Final user: {user.Email} / {user.Role} / Permissions: {user.Permissions}");
        }

        // ── Categories ────────────────────────────────────────────────────
        if (!await db.Categories.AnyAsync())
        {
            db.Categories.AddRange(
                new Category { Name = "Électronique", Description = "Produits électroniques" },
                new Category { Name = "Vêtements",    Description = "Mode et habillement" },
                new Category { Name = "Alimentaire",  Description = "Produits alimentaires" },
                new Category { Name = "Bureautique",  Description = "Fournitures de bureau" }
            );
            await db.SaveChangesAsync();
        }

        // ── Suppliers ─────────────────────────────────────────────────────
        if (!await db.Suppliers.AnyAsync())
        {
            db.Suppliers.AddRange(
                new Supplier { Company = "TechDistrib",   ContactName = "Ali Benali",    Email = "ali@techdistrib.ma",   Phone = "0661234567", City = "Casablanca" },
                new Supplier { Company = "ModaMaroc",     ContactName = "Sara Alami",    Email = "sara@modamaroc.ma",    Phone = "0672345678", City = "Rabat"      },
                new Supplier { Company = "FoodSupply",    ContactName = "Youssef Idrissi",Email = "y@foodsupply.ma",    Phone = "0683456789", City = "Fès"        }
            );
            await db.SaveChangesAsync();
        }

        // ── Clients ───────────────────────────────────────────────────────
        if (!await db.Clients.AnyAsync())
        {
            db.Clients.AddRange(
                new Client { Nom = "Alami",   Prenom = "Mohamed", Email = "m.alami@gmail.com",   Telephone = "0611111111", City = "Casablanca" },
                new Client { Nom = "Chraibi", Prenom = "Fatima",  Email = "f.chraibi@gmail.com", Telephone = "0622222222", City = "Rabat"      },
                new Client { Nom = "Bennis",  Prenom = "Karim",   Email = "k.bennis@gmail.com",  Telephone = "0633333333", City = "Marrakech"  }
            );
            await db.SaveChangesAsync();
        }
    }

    private static string Hash(string password)
    {
        using var sha256 = SHA256.Create();
        var bytes = sha256.ComputeHash(Encoding.UTF8.GetBytes(password));
        return Convert.ToHexString(bytes).ToLower();
    }
}