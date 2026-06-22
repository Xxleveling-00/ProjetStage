using Microsoft.EntityFrameworkCore;
using SelloraAPI.Models;

namespace SelloraAPI.Data;

public class AppDbContext : DbContext
{
    public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }

    public DbSet<User>       Users       { get; set; }
    public DbSet<Category>   Categories  { get; set; }
    public DbSet<Supplier>   Suppliers   { get; set; }
    public DbSet<Product>    Products    { get; set; }
    public DbSet<Client>     Clients     { get; set; }
    public DbSet<Achat>      Achats      { get; set; }
    public DbSet<AchatItem>  AchatItems  { get; set; }
    public DbSet<Vente>      Ventes      { get; set; }
    public DbSet<VenteItem>  VenteItems  { get; set; }
    public DbSet<Invoice>    Invoices    { get; set; }
    public DbSet<Devis>      Devis       { get; set; }
    public DbSet<DevisItem>  DevisItems  { get; set; }
    public DbSet<ReturnItem> ReturnItems { get; set; }
    public DbSet<Activity>   Activities  { get; set; }

    protected override void OnModelCreating(ModelBuilder mb)
    {
        base.OnModelCreating(mb);

        // ── Category self-referencing ──────────────────────────────────────
        mb.Entity<Category>()
            .HasOne(c => c.Parent)
            .WithMany(c => c.Children)
            .HasForeignKey(c => c.ParentId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Product ────────────────────────────────────────────────────────
        mb.Entity<Product>()
            .HasOne(p => p.Category)
            .WithMany(c => c.Products)
            .HasForeignKey(p => p.CategoryId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<Product>()
            .HasOne(p => p.Supplier)
            .WithMany(s => s.Products)
            .HasForeignKey(p => p.SupplierId)
            .OnDelete(DeleteBehavior.SetNull);

        // ── Achat ─────────────────────────────────────────────────────────
        mb.Entity<Achat>()
            .HasOne(a => a.Fournisseur)
            .WithMany(s => s.Achats)
            .HasForeignKey(a => a.FournisseurId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<AchatItem>()
            .HasOne(ai => ai.Achat)
            .WithMany(a => a.Items)
            .HasForeignKey(ai => ai.AchatId)
            .OnDelete(DeleteBehavior.Cascade);

        mb.Entity<AchatItem>()
            .HasOne(ai => ai.Produit)
            .WithMany(p => p.AchatItems)
            .HasForeignKey(ai => ai.ProduitId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Vente ─────────────────────────────────────────────────────────
        mb.Entity<Vente>()
            .HasOne(v => v.Client)
            .WithMany(c => c.Ventes)
            .HasForeignKey(v => v.ClientId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<Vente>()
            .HasOne(v => v.User)
            .WithMany(u => u.Ventes)
            .HasForeignKey(v => v.UserId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<VenteItem>()
            .HasOne(vi => vi.Vente)
            .WithMany(v => v.Items)
            .HasForeignKey(vi => vi.VenteId)
            .OnDelete(DeleteBehavior.Cascade);

        mb.Entity<VenteItem>()
            .HasOne(vi => vi.Produit)
            .WithMany(p => p.VenteItems)
            .HasForeignKey(vi => vi.ProduitId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Invoice ───────────────────────────────────────────────────────
        mb.Entity<Invoice>()
            .HasOne(i => i.Vente)
            .WithMany(v => v.Invoices)
            .HasForeignKey(i => i.VenteId)
            .OnDelete(DeleteBehavior.Cascade);

        // ── Devis ─────────────────────────────────────────────────────────
        mb.Entity<Devis>()
            .HasOne(d => d.Client)
            .WithMany(c => c.Devis)
            .HasForeignKey(d => d.ClientId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<DevisItem>()
            .HasOne(di => di.Devis)
            .WithMany(d => d.Items)
            .HasForeignKey(di => di.DevisId)
            .OnDelete(DeleteBehavior.Cascade);

        mb.Entity<DevisItem>()
            .HasOne(di => di.Produit)
            .WithMany(p => p.DevisItems)
            .HasForeignKey(di => di.ProduitId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Return ────────────────────────────────────────────────────────
        mb.Entity<ReturnItem>()
            .HasOne(r => r.Vente)
            .WithMany()
            .HasForeignKey(r => r.VenteId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<ReturnItem>()
            .HasOne(r => r.Produit)
            .WithMany(p => p.ReturnItems)
            .HasForeignKey(r => r.ProduitId)
            .OnDelete(DeleteBehavior.Restrict);

        mb.Entity<ReturnItem>()
            .HasOne(r => r.Client)
            .WithMany(c => c.ReturnItems)
            .HasForeignKey(r => r.ClientId)
            .OnDelete(DeleteBehavior.Restrict);

        // ── Activity ──────────────────────────────────────────────────────
        mb.Entity<Activity>()
            .HasOne(a => a.User)
            .WithMany(u => u.Activites)
            .HasForeignKey(a => a.UserId)
            .OnDelete(DeleteBehavior.Cascade);

        // ── Enums stored as strings ───────────────────────────────────────
    mb.Entity<User>().Property(u => u.Role).HasConversion<string>()
    .HasColumnType("character varying(50)");
mb.Entity<User>().Property(u => u.Statut).HasConversion<string>()
    .HasColumnType("character varying(50)");
        mb.Entity<Product>().Property(p => p.Status).HasConversion<string>();
        mb.Entity<Client>().Property(c => c.Status).HasConversion<string>();
        mb.Entity<Supplier>().Property(s => s.Status).HasConversion<string>();
        mb.Entity<Achat>().Property(a => a.Statut).HasConversion<string>();
        mb.Entity<Vente>().Property(v => v.Statut).HasConversion<string>();
        mb.Entity<Invoice>().Property(i => i.Status).HasConversion<string>();
        mb.Entity<Devis>().Property(d => d.Status).HasConversion<string>();
        mb.Entity<ReturnItem>().Property(r => r.Status).HasConversion<string>();
    }
}
