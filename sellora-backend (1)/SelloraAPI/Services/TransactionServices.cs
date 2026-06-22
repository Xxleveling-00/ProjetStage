using Microsoft.EntityFrameworkCore;
using SelloraAPI.Data;
using SelloraAPI.DTOs;
using SelloraAPI.Models;

namespace SelloraAPI.Services;

// ════════════════════════════════════════════════════════════════
//  ACHAT SERVICE
// ════════════════════════════════════════════════════════════════
public interface IAchatService
{
    Task<List<AchatDto>> GetAllAsync();
    Task<AchatDto?>      GetByIdAsync(int id);
    Task<AchatDto>       CreateAsync(CreateAchatRequest req);
    Task<AchatDto?>      UpdateStatutAsync(int id, string statut);
    Task<bool>           DeleteAsync(int id);
}

public class AchatService : IAchatService
{
    private readonly AppDbContext _db;
    public AchatService(AppDbContext db) => _db = db;

    private IQueryable<Achat> WithIncludes() =>
        _db.Achats.Include(a => a.Fournisseur).Include(a => a.Items).ThenInclude(i => i.Produit);

    private static AchatDto ToDto(Achat a) => new(
        a.Id,
        a.Reference,
        a.FournisseurId,
        a.Fournisseur?.Company ?? "",
        a.DateAchat.ToString("o"),
        a.Statut.ToString(),
        a.Total,
        a.Image,
        a.Items.Select(i => new AchatItemDto(i.Id, i.ProduitId, i.Produit?.Name ?? "", i.Quantite, i.PrixAchat, i.SousTotal)).ToList()
    );

    public async Task<List<AchatDto>> GetAllAsync() =>
        (await WithIncludes().ToListAsync()).Select(ToDto).ToList();

    public async Task<AchatDto?> GetByIdAsync(int id)
    {
        var a = await WithIncludes().FirstOrDefaultAsync(x => x.Id == id);
        return a is null ? null : ToDto(a);
    }

    public async Task<AchatDto> CreateAsync(CreateAchatRequest req)
    {
        var items = req.Items.Select(i => new AchatItem
        {
            ProduitId  = i.ProduitId,
            Quantite   = i.Quantite,
            PrixAchat  = i.PrixAchat,
            SousTotal  = i.Quantite * i.PrixAchat
        }).ToList();

        var total = items.Sum(i => i.SousTotal);
        var count = await _db.Achats.CountAsync() + 1;

        var achat = new Achat
        {
            Reference     = $"ACH-{count:D5}",
            FournisseurId = req.FournisseurId,
            Total         = total,
            Items         = items
        };
        _db.Achats.Add(achat);
        await _db.SaveChangesAsync();
        await _db.Entry(achat).Reference(a => a.Fournisseur).LoadAsync();
        foreach (var item in achat.Items)
            await _db.Entry(item).Reference(i => i.Produit).LoadAsync();
        return ToDto(achat);
    }

    public async Task<AchatDto?> UpdateStatutAsync(int id, string statut)
    {
        var achat = await WithIncludes().FirstOrDefaultAsync(a => a.Id == id);
        if (achat is null) return null;

        var oldStatut = achat.Statut;
        achat.Statut = Enum.Parse<AchatStatut>(statut);

        // When achat is received, update stock
        if (oldStatut == AchatStatut.EN_ATTENTE && achat.Statut == AchatStatut.RECU)
        {
            foreach (var item in achat.Items)
            {
                var product = await _db.Products.FindAsync(item.ProduitId);
                if (product is not null)
                {
                    product.Quantity += item.Quantite;
                    product.Status = product.Quantity == 0 ? ProductStatus.OUT_OF_STOCK
                                   : product.Quantity < 5  ? ProductStatus.LOW_STOCK
                                   : ProductStatus.ACTIVE;
                }
            }
        }

        await _db.SaveChangesAsync();
        return ToDto(achat);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var a = await _db.Achats.FindAsync(id);
        if (a is null) return false;
        _db.Achats.Remove(a);
        await _db.SaveChangesAsync();
        return true;
    }
}

// ════════════════════════════════════════════════════════════════
//  VENTE SERVICE
// ════════════════════════════════════════════════════════════════
public interface IVenteService
{
    Task<List<VenteDto>> GetAllAsync();
    Task<VenteDto?>      GetByIdAsync(int id);
    Task<VenteDto>       CreateAsync(int userId, CreateVenteRequest req);
    Task<VenteDto?>      UpdateStatutAsync(int id, string statut);
    Task<bool>           DeleteAsync(int id);
}

public class VenteService : IVenteService
{
    private readonly AppDbContext _db;
    public VenteService(AppDbContext db) => _db = db;

    private IQueryable<Vente> WithIncludes() =>
        _db.Ventes.Include(v => v.Client).Include(v => v.Items).ThenInclude(i => i.Produit);

    private static VenteDto ToDto(Vente v) => new(
        v.Id, v.ClientId, v.Client is null ? "" : $"{v.Client.Prenom} {v.Client.Nom}",
        v.UserId, v.DateVente.ToString("o"), v.Total, v.Statut.ToString(), v.Res,
        v.Items.Select(i => new VenteItemDto(i.Id, i.VenteId, i.ProduitId, i.Produit?.Name ?? "", i.Quantite, i.PrixUnitaire, i.SousTotal)).ToList()
    );

    public async Task<List<VenteDto>> GetAllAsync() =>
        (await WithIncludes().ToListAsync()).Select(ToDto).ToList();

    public async Task<VenteDto?> GetByIdAsync(int id)
    {
        var v = await WithIncludes().FirstOrDefaultAsync(x => x.Id == id);
        return v is null ? null : ToDto(v);
    }

    public async Task<VenteDto> CreateAsync(int userId, CreateVenteRequest req)
    {
        var items = req.Items.Select(i => new VenteItem
        {
            ProduitId    = i.ProduitId,
            Quantite     = i.Quantite,
            PrixUnitaire = i.PrixUnitaire,
            SousTotal    = i.Quantite * i.PrixUnitaire
        }).ToList();

        var total = items.Sum(i => i.SousTotal);

        var vente = new Vente
        {
            ClientId  = req.ClientId,
            UserId    = userId,
            Total     = total,
            Res       = req.Res,
            Statut    = VenteStatut.PENDING,
            Items     = items
        };
        _db.Ventes.Add(vente);

        // Decrease stock
        foreach (var item in items)
        {
            var product = await _db.Products.FindAsync(item.ProduitId);
            if (product is not null)
            {
                product.Quantity = Math.Max(0, product.Quantity - item.Quantite);
                product.Status = product.Quantity == 0 ? ProductStatus.OUT_OF_STOCK
                               : product.Quantity < 5  ? ProductStatus.LOW_STOCK
                               : ProductStatus.ACTIVE;
            }
        }

        await _db.SaveChangesAsync();

        // Auto-create invoice
        var invoiceCount = await _db.Invoices.CountAsync() + 1;
        _db.Invoices.Add(new Invoice
        {
            VenteId   = vente.Id,
            Reference = $"INV-{invoiceCount:D5}",
            Total     = total,
            Status    = InvoiceStatus.PENDING
        });
        await _db.SaveChangesAsync();

        await _db.Entry(vente).Reference(v => v.Client).LoadAsync();
        foreach (var item in vente.Items)
            await _db.Entry(item).Reference(i => i.Produit).LoadAsync();
        return ToDto(vente);
    }

    public async Task<VenteDto?> UpdateStatutAsync(int id, string statut)
    {
        var vente = await WithIncludes().FirstOrDefaultAsync(v => v.Id == id);
        if (vente is null) return null;
        vente.Statut = Enum.Parse<VenteStatut>(statut);

        // Sync invoice status
        var invoice = await _db.Invoices.FirstOrDefaultAsync(i => i.VenteId == id);
        if (invoice is not null)
        {
            invoice.Status = statut == "COMPLETED" ? InvoiceStatus.PAID
                           : statut == "CANCELLED" ? InvoiceStatus.CANCELLED
                           : InvoiceStatus.PENDING;
        }

        await _db.SaveChangesAsync();
        return ToDto(vente);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var v = await _db.Ventes.FindAsync(id);
        if (v is null) return false;
        _db.Ventes.Remove(v);
        await _db.SaveChangesAsync();
        return true;
    }
}

// ════════════════════════════════════════════════════════════════
//  INVOICE SERVICE
// ════════════════════════════════════════════════════════════════
public interface IInvoiceService
{
    Task<List<InvoiceDto>> GetAllAsync();
    Task<InvoiceDto?>      GetByIdAsync(int id);
    Task<InvoiceDto?>      UpdateStatusAsync(int id, string status);
}

public class InvoiceService : IInvoiceService
{
    private readonly AppDbContext _db;
    public InvoiceService(AppDbContext db) => _db = db;

    private static InvoiceDto ToDto(Invoice i, Vente? v) => new(
        i.Id,
        v?.Client is null ? "" : $"{v.Client.Prenom} {v.Client.Nom}",
        i.Total,
        i.Date.ToString("o"),
        i.Status.ToString(),
        v?.Items.Count ?? 0
    );

    public async Task<List<InvoiceDto>> GetAllAsync()
    {
        var invoices = await _db.Invoices
            .Include(i => i.Vente).ThenInclude(v => v!.Client)
            .Include(i => i.Vente).ThenInclude(v => v!.Items)
            .ToListAsync();
        return invoices.Select(i => ToDto(i, i.Vente)).ToList();
    }

    public async Task<InvoiceDto?> GetByIdAsync(int id)
    {
        var i = await _db.Invoices.Include(x => x.Vente).ThenInclude(v => v!.Client)
            .Include(x => x.Vente).ThenInclude(v => v!.Items)
            .FirstOrDefaultAsync(x => x.Id == id);
        return i is null ? null : ToDto(i, i.Vente);
    }

    public async Task<InvoiceDto?> UpdateStatusAsync(int id, string status)
    {
        var i = await _db.Invoices.Include(x => x.Vente).ThenInclude(v => v!.Client)
            .Include(x => x.Vente).ThenInclude(v => v!.Items)
            .FirstOrDefaultAsync(x => x.Id == id);
        if (i is null) return null;
        i.Status = Enum.Parse<InvoiceStatus>(status);
        await _db.SaveChangesAsync();
        return ToDto(i, i.Vente);
    }
}

// ════════════════════════════════════════════════════════════════
//  DEVIS SERVICE
// ════════════════════════════════════════════════════════════════
public interface IDevisService
{
    Task<List<DevisDto>> GetAllAsync();
    Task<DevisDto?>      GetByIdAsync(int id);
    Task<DevisDto>       CreateAsync(int userId, CreateDevisRequest req);
    Task<DevisDto?>      UpdateStatusAsync(int id, string status);
    Task<bool>           DeleteAsync(int id);
}

public class DevisService : IDevisService
{
    private readonly AppDbContext _db;
    public DevisService(AppDbContext db) => _db = db;

    private IQueryable<Devis> WithIncludes() =>
        _db.Devis.Include(d => d.Client).Include(d => d.Items).ThenInclude(i => i.Produit);

    private static DevisDto ToDto(Devis d) => new(
        d.Id, d.Reference, d.ClientId,
        d.Client is null ? "" : $"{d.Client.Prenom} {d.Client.Nom}",
        d.UserId, d.DateDevis.ToString("o"), d.Total,
        d.Items.Count, d.Status.ToString(), d.DateDevis.ToString("o"),
        d.Items.Select(i => new DevisItemDto(i.Id, i.DevisId, i.ProduitId, i.Produit?.Name ?? "", i.Quantite, i.PrixUnitaire, i.SousTotal)).ToList()
    );

    public async Task<List<DevisDto>> GetAllAsync() =>
        (await WithIncludes().ToListAsync()).Select(ToDto).ToList();

    public async Task<DevisDto?> GetByIdAsync(int id)
    {
        var d = await WithIncludes().FirstOrDefaultAsync(x => x.Id == id);
        return d is null ? null : ToDto(d);
    }

    public async Task<DevisDto> CreateAsync(int userId, CreateDevisRequest req)
    {
        var items = req.Items.Select(i => new DevisItem
        {
            ProduitId    = i.ProduitId,
            Quantite     = i.Quantite,
            PrixUnitaire = i.PrixUnitaire,
            SousTotal    = i.Quantite * i.PrixUnitaire
        }).ToList();

        var count = await _db.Devis.CountAsync() + 1;
        var devis = new Devis
        {
            Reference = $"DEV-{count:D5}",
            ClientId  = req.ClientId,
            UserId    = userId,
            Total     = items.Sum(i => i.SousTotal),
            Items     = items
        };
        _db.Devis.Add(devis);
        await _db.SaveChangesAsync();
        await _db.Entry(devis).Reference(d => d.Client).LoadAsync();
        foreach (var item in devis.Items)
            await _db.Entry(item).Reference(i => i.Produit).LoadAsync();
        return ToDto(devis);
    }

    public async Task<DevisDto?> UpdateStatusAsync(int id, string status)
    {
        var d = await WithIncludes().FirstOrDefaultAsync(x => x.Id == id);
        if (d is null) return null;
        d.Status = Enum.Parse<DevisStatus>(status);
        await _db.SaveChangesAsync();
        return ToDto(d);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var d = await _db.Devis.FindAsync(id);
        if (d is null) return false;
        _db.Devis.Remove(d);
        await _db.SaveChangesAsync();
        return true;
    }
}

// ════════════════════════════════════════════════════════════════
//  RETURN SERVICE
// ════════════════════════════════════════════════════════════════
public interface IReturnService
{
    Task<List<ReturnItemDto>> GetAllAsync();
    Task<ReturnItemDto?>      GetByIdAsync(int id);
    Task<ReturnItemDto>       CreateAsync(CreateReturnRequest req);
    Task<ReturnItemDto?>      UpdateStatusAsync(int id, UpdateReturnStatusRequest req);
    Task<bool>                DeleteAsync(int id);
}

public class ReturnService : IReturnService
{
    private readonly AppDbContext _db;
    public ReturnService(AppDbContext db) => _db = db;

    private IQueryable<ReturnItem> WithIncludes() =>
        _db.ReturnItems.Include(r => r.Client).Include(r => r.Produit).Include(r => r.Vente);

    private static ReturnItemDto ToDto(ReturnItem r) => new(
        r.Id, r.Reference, r.VenteId, r.ProduitId, r.ClientId,
        r.Client is null ? "" : $"{r.Client.Prenom} {r.Client.Nom}",
        r.Produit?.Name ?? "",
        r.Quantity, r.Reason, r.Amount, r.DateRetour.ToString("o"),
        r.Status.ToString(), r.Note
    );

    public async Task<List<ReturnItemDto>> GetAllAsync() =>
        (await WithIncludes().ToListAsync()).Select(ToDto).ToList();

    public async Task<ReturnItemDto?> GetByIdAsync(int id)
    {
        var r = await WithIncludes().FirstOrDefaultAsync(x => x.Id == id);
        return r is null ? null : ToDto(r);
    }

    public async Task<ReturnItemDto> CreateAsync(CreateReturnRequest req)
    {
        var count = await _db.ReturnItems.CountAsync() + 1;
        var ret = new ReturnItem
        {
            Reference = $"RET-{count:D5}",
            VenteId   = req.VenteId,
            ProduitId = req.ProduitId,
            ClientId  = req.ClientId,
            Quantity  = req.Quantity,
            Reason    = req.Reason,
            Amount    = req.Amount,
            Note      = req.Note
        };
        _db.ReturnItems.Add(ret);
        await _db.SaveChangesAsync();
        await _db.Entry(ret).Reference(r => r.Client).LoadAsync();
        await _db.Entry(ret).Reference(r => r.Produit).LoadAsync();
        return ToDto(ret);
    }

    public async Task<ReturnItemDto?> UpdateStatusAsync(int id, UpdateReturnStatusRequest req)
    {
        var ret = await WithIncludes().FirstOrDefaultAsync(r => r.Id == id);
        if (ret is null) return null;
        ret.Status = Enum.Parse<ReturnStatus>(req.Status);
        ret.Note   = req.Note ?? ret.Note;

        // If approved, restore stock
        if (ret.Status == ReturnStatus.APPROVED)
        {
            var product = await _db.Products.FindAsync(ret.ProduitId);
            if (product is not null)
            {
                product.Quantity += ret.Quantity;
                product.Status = product.Quantity == 0 ? ProductStatus.OUT_OF_STOCK
                               : product.Quantity < 5  ? ProductStatus.LOW_STOCK
                               : ProductStatus.ACTIVE;
            }
        }

        await _db.SaveChangesAsync();
        return ToDto(ret);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var r = await _db.ReturnItems.FindAsync(id);
        if (r is null) return false;
        _db.ReturnItems.Remove(r);
        await _db.SaveChangesAsync();
        return true;
    }
}
