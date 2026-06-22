using Microsoft.EntityFrameworkCore;
using SelloraAPI.Data;
using SelloraAPI.DTOs;
using SelloraAPI.Models;
using System.Security.Cryptography;
using System.Text;

namespace SelloraAPI.Services;

// CLIENT SERVICE
public interface IClientService
{
    Task<List<ClientDto>> GetAllAsync();
    Task<ClientDto?>      GetByIdAsync(int id);
    Task<ClientDto>       CreateAsync(CreateClientRequest req);
    Task<ClientDto?>      UpdateAsync(int id, UpdateClientRequest req);
    Task<bool>            DeleteAsync(int id);
}

public class ClientService : IClientService
{
    private readonly AppDbContext _db;
    public ClientService(AppDbContext db) => _db = db;

    public async Task<List<ClientDto>> GetAllAsync() =>
        await _db.Clients.Select(c => ToDto(c)).ToListAsync();

    public async Task<ClientDto?> GetByIdAsync(int id)
    {
        var c = await _db.Clients.FindAsync(id);
        return c is null ? null : ToDto(c);
    }

    public async Task<ClientDto> CreateAsync(CreateClientRequest req)
    {
        var client = new Client { Nom = req.Nom, Prenom = req.Prenom, Email = req.Email, Telephone = req.Telephone, Adresse = req.Adresse, City = req.City };
        _db.Clients.Add(client);
        await _db.SaveChangesAsync();
        return ToDto(client);
    }

    public async Task<ClientDto?> UpdateAsync(int id, UpdateClientRequest req)
    {
        var client = await _db.Clients.FindAsync(id);
        if (client is null) return null;
        client.Nom = req.Nom; client.Prenom = req.Prenom; client.Email = req.Email;
        client.Telephone = req.Telephone; client.Adresse = req.Adresse; client.City = req.City;
        client.Status = Enum.Parse<ClientStatus>(req.Status);
        await _db.SaveChangesAsync();
        return ToDto(client);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var client = await _db.Clients.FindAsync(id);
        if (client is null) return false;
        _db.Clients.Remove(client);
        await _db.SaveChangesAsync();
        return true;
    }

    private static ClientDto ToDto(Client c) =>
        new(c.Id, c.Nom, c.Prenom, c.Email, c.Telephone, c.Adresse, c.City, 0m, c.Status.ToString(), c.CreatedAt.ToString("o"), c.Avatar);
}

// CATEGORY SERVICE
public interface ICategoryService
{
    Task<List<CategoryDto>> GetAllAsync();
    Task<CategoryDto?>      GetByIdAsync(int id);
    Task<CategoryDto>       CreateAsync(CreateCategoryRequest req);
    Task<CategoryDto?>      UpdateAsync(int id, UpdateCategoryRequest req);
    Task<bool>              DeleteAsync(int id);
}

public class CategoryService : ICategoryService
{
    private readonly AppDbContext _db;
    public CategoryService(AppDbContext db) => _db = db;

    public async Task<List<CategoryDto>> GetAllAsync() =>
        await _db.Categories.Select(c => new CategoryDto(c.Id, c.Name, c.Description, c.ParentId, c.CreatedAt.ToString("o"))).ToListAsync();

    public async Task<CategoryDto?> GetByIdAsync(int id)
    {
        var c = await _db.Categories.FindAsync(id);
        return c is null ? null : new CategoryDto(c.Id, c.Name, c.Description, c.ParentId, c.CreatedAt.ToString("o"));
    }

    public async Task<CategoryDto> CreateAsync(CreateCategoryRequest req)
    {
        var cat = new Category { Name = req.Name, Description = req.Description, ParentId = req.ParentId };
        _db.Categories.Add(cat);
        await _db.SaveChangesAsync();
        return new CategoryDto(cat.Id, cat.Name, cat.Description, cat.ParentId, cat.CreatedAt.ToString("o"));
    }

    public async Task<CategoryDto?> UpdateAsync(int id, UpdateCategoryRequest req)
    {
        var cat = await _db.Categories.FindAsync(id);
        if (cat is null) return null;
        cat.Name = req.Name; cat.Description = req.Description; cat.ParentId = req.ParentId;
        await _db.SaveChangesAsync();
        return new CategoryDto(cat.Id, cat.Name, cat.Description, cat.ParentId, cat.CreatedAt.ToString("o"));
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var cat = await _db.Categories.FindAsync(id);
        if (cat is null) return false;
        _db.Categories.Remove(cat);
        await _db.SaveChangesAsync();
        return true;
    }
}

// SUPPLIER SERVICE
public interface ISupplierService
{
    Task<List<SupplierDto>> GetAllAsync();
    Task<SupplierDto?>      GetByIdAsync(int id);
    Task<SupplierDto>       CreateAsync(CreateSupplierRequest req);
    Task<SupplierDto?>      UpdateAsync(int id, UpdateSupplierRequest req);
    Task<bool>              DeleteAsync(int id);
}

public class SupplierService : ISupplierService
{
    private readonly AppDbContext _db;
    public SupplierService(AppDbContext db) => _db = db;

    public async Task<List<SupplierDto>> GetAllAsync() =>
        await _db.Suppliers.Include(s => s.Products).Include(s => s.Achats)
            .Select(s => new SupplierDto(s.Id, s.Company, s.ContactName, s.Email, s.Phone, s.City, s.Products.Count, s.Achats.Sum(a => a.Total), s.Status.ToString(), s.CreatedAt.ToString("o"), s.Logo))
            .ToListAsync();

    public async Task<SupplierDto?> GetByIdAsync(int id)
    {
        var s = await _db.Suppliers.Include(x => x.Products).Include(x => x.Achats).FirstOrDefaultAsync(x => x.Id == id);
        if (s is null) return null;
        return new SupplierDto(s.Id, s.Company, s.ContactName, s.Email, s.Phone, s.City, s.Products.Count, s.Achats.Sum(a => a.Total), s.Status.ToString(), s.CreatedAt.ToString("o"), s.Logo);
    }

    public async Task<SupplierDto> CreateAsync(CreateSupplierRequest req)
    {
        var s = new Supplier { Company = req.Company, ContactName = req.ContactName, Email = req.Email, Phone = req.Phone, City = req.City };
        _db.Suppliers.Add(s);
        await _db.SaveChangesAsync();
        return new SupplierDto(s.Id, s.Company, s.ContactName, s.Email, s.Phone, s.City, 0, 0, s.Status.ToString(), s.CreatedAt.ToString("o"), s.Logo);
    }

    public async Task<SupplierDto?> UpdateAsync(int id, UpdateSupplierRequest req)
    {
        var s = await _db.Suppliers.FindAsync(id);
        if (s is null) return null;
        s.Company = req.Company; s.ContactName = req.ContactName; s.Email = req.Email;
        s.Phone = req.Phone; s.City = req.City; s.Status = Enum.Parse<SupplierStatus>(req.Status);
        await _db.SaveChangesAsync();
        return new SupplierDto(s.Id, s.Company, s.ContactName, s.Email, s.Phone, s.City, 0, 0, s.Status.ToString(), s.CreatedAt.ToString("o"), s.Logo);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var s = await _db.Suppliers.FindAsync(id);
        if (s is null) return false;
        _db.Suppliers.Remove(s);
        await _db.SaveChangesAsync();
        return true;
    }
}

// PRODUCT SERVICE
public interface IProductService
{
    Task<List<ProductDto>> GetAllAsync();
    Task<ProductDto?>      GetByIdAsync(int id);
    Task<ProductDto>       CreateAsync(CreateProductRequest req);
    Task<ProductDto?>      UpdateAsync(int id, UpdateProductRequest req);
    Task<bool>             DeleteAsync(int id);
}

public class ProductService : IProductService
{
    private readonly AppDbContext _db;
    public ProductService(AppDbContext db) => _db = db;

    private IQueryable<Product> WithIncludes() =>
        _db.Products.Include(p => p.Category).Include(p => p.Supplier);

    private static ProductDto ToDto(Product p) => new(
        p.Id, p.Name, p.Category?.Name ?? "", p.Brand, p.Image,
        p.Quantity, p.Price, p.Supplier?.Company ?? "", p.Status.ToString(), p.CreatedAt.ToString("o")
    );

    public async Task<List<ProductDto>> GetAllAsync() =>
        await WithIncludes().Select(p => ToDto(p)).ToListAsync();

    public async Task<ProductDto?> GetByIdAsync(int id)
    {
        var p = await WithIncludes().FirstOrDefaultAsync(x => x.Id == id);
        return p is null ? null : ToDto(p);
    }

    public async Task<ProductDto> CreateAsync(CreateProductRequest req)
    {
        var status = req.Quantity == 0 ? ProductStatus.OUT_OF_STOCK : req.Quantity < 5 ? ProductStatus.LOW_STOCK : ProductStatus.ACTIVE;
        var p = new Product { Name = req.Name, CategoryId = req.CategoryId, SupplierId = req.SupplierId, Brand = req.Brand, Image = req.Image, Quantity = req.Quantity, Price = req.Price, Status = status };
        _db.Products.Add(p);
        await _db.SaveChangesAsync();
        await _db.Entry(p).Reference(x => x.Category).LoadAsync();
        await _db.Entry(p).Reference(x => x.Supplier).LoadAsync();
        return ToDto(p);
    }

    public async Task<ProductDto?> UpdateAsync(int id, UpdateProductRequest req)
    {
        var p = await WithIncludes().FirstOrDefaultAsync(x => x.Id == id);
        if (p is null) return null;
        p.Name = req.Name; p.CategoryId = req.CategoryId; p.SupplierId = req.SupplierId;
        p.Brand = req.Brand; p.Image = req.Image; p.Quantity = req.Quantity;
        p.Price = req.Price; p.Status = Enum.Parse<ProductStatus>(req.Status);
        await _db.SaveChangesAsync();
        return ToDto(p);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var p = await _db.Products.FindAsync(id);
        if (p is null) return false;
        _db.Products.Remove(p);
        await _db.SaveChangesAsync();
        return true;
    }
}

// STOCK SERVICE
public interface IStockService
{
    Task<List<StockDto>> GetStockAsync();
    Task<bool>           AdjustAsync(AdjustStockRequest req);
}

public class StockService : IStockService
{
    private readonly AppDbContext _db;
    public StockService(AppDbContext db) => _db = db;

    public async Task<List<StockDto>> GetStockAsync() =>
        await _db.Products.Include(p => p.Category)
            .Select(p => new StockDto(p.Id, p.Name, p.Category!.Name, p.Quantity, p.Status.ToString(), p.Price))
            .ToListAsync();

    public async Task<bool> AdjustAsync(AdjustStockRequest req)
    {
        var p = await _db.Products.FindAsync(req.ProductId);
        if (p is null) return false;
        p.Quantity += req.Quantity;
        p.Status = p.Quantity == 0 ? ProductStatus.OUT_OF_STOCK : p.Quantity < 5 ? ProductStatus.LOW_STOCK : ProductStatus.ACTIVE;
        await _db.SaveChangesAsync();
        return true;
    }
}

// USER SERVICE
public interface IUserService
{
    Task<List<UserDto>> GetAllAsync();
    Task<UserDto?>      GetByIdAsync(int id);
    Task<UserDto>       CreateAsync(CreateUserRequest req);
    Task<UserDto?>      UpdateAsync(int id, UpdateUserRequest req);
    Task<bool>          DeleteAsync(int id);
    Task<bool>          ResetPasswordAsync(int id, string newPassword);
}

public class UserService : IUserService
{
    private readonly AppDbContext _db;
    public UserService(AppDbContext db) => _db = db;

    private static string Hash(string pw)
    {
        using var sha = SHA256.Create();
        return Convert.ToHexString(sha.ComputeHash(Encoding.UTF8.GetBytes(pw))).ToLower();
    }

    private static string GetPermissionsJson(UserRole role) => role switch
    {
        UserRole.ADMIN => "[\"dashboard\",\"products\",\"categories\",\"clients\",\"suppliers\",\"achats\",\"ventes\",\"invoices\",\"devis\",\"returns\",\"stock\",\"users\",\"roles\",\"reports\",\"settings\"]",
        UserRole.MANAGER => "[\"dashboard\",\"products\",\"categories\",\"clients\",\"suppliers\",\"achats\",\"stock\",\"reports\"]",
        UserRole.CAISSIER => "[\"dashboard\",\"ventes\",\"stock\"]",
        UserRole.STOCK_MANAGER => "[\"dashboard\",\"stock\",\"products\",\"achats\"]",
        _ => "[]"
    };

    private static UserDto ToDto(User u) => new(
        u.Id, u.Nom, u.Prenom, u.Email, u.Role.ToString(), u.Telephone,
        u.Statut.ToString(), u.Avatar, u.CreatedAt.ToString("o"), u.LastLogin?.ToString("o") ?? "", u.Permissions
    );

    public async Task<List<UserDto>> GetAllAsync() => await _db.Users.Select(u => ToDto(u)).ToListAsync();

    public async Task<UserDto?> GetByIdAsync(int id)
    {
        var u = await _db.Users.FindAsync(id);
        return u is null ? null : ToDto(u);
    }

    public async Task<UserDto> CreateAsync(CreateUserRequest req)
    {
        var u = new User { Nom = req.Nom, Prenom = req.Prenom, Email = req.Email, MotDePasse = Hash(req.MotDePasse), Role = Enum.Parse<UserRole>(req.Role), Telephone = req.Telephone, Permissions = GetPermissionsJson(Enum.Parse<UserRole>(req.Role)) };
        _db.Users.Add(u);
        await _db.SaveChangesAsync();
        return ToDto(u);
    }

    public async Task<UserDto?> UpdateAsync(int id, UpdateUserRequest req)
    {
        var u = await _db.Users.FindAsync(id);
        if (u is null) return null;
        u.Nom = req.Nom; u.Prenom = req.Prenom; u.Email = req.Email;
        u.Role = Enum.Parse<UserRole>(req.Role); u.Telephone = req.Telephone;
        u.Statut = Enum.Parse<UserStatut>(req.Statut);
        if (!string.IsNullOrEmpty(req.MotDePasse)) u.MotDePasse = Hash(req.MotDePasse);
        u.Permissions = GetPermissionsJson(u.Role);
        await _db.SaveChangesAsync();
        return ToDto(u);
    }

    public async Task<bool> DeleteAsync(int id)
    {
        var u = await _db.Users.FindAsync(id);
        if (u is null) return false;
        _db.Users.Remove(u);
        await _db.SaveChangesAsync();
        return true;
    }

    public async Task<bool> ResetPasswordAsync(int id, string newPassword)
    {
        var u = await _db.Users.FindAsync(id);
        if (u is null) return false;
        u.MotDePasse = Hash(newPassword);
        await _db.SaveChangesAsync();
        return true;
    }
}

// ACTIVITY SERVICE
public interface IActivityService
{
    Task<List<ActivityDto>> GetAllAsync(int? userId = null);
    Task LogAsync(int userId, string action, string entityType, int? entityId = null);
}

public class ActivityService : IActivityService
{
    private readonly AppDbContext _db;
    public ActivityService(AppDbContext db) => _db = db;

    public async Task<List<ActivityDto>> GetAllAsync(int? userId = null)
    {
        var q = _db.Activities.Include(a => a.User).AsQueryable();
        if (userId.HasValue) q = q.Where(a => a.UserId == userId.Value);
        return await q.OrderByDescending(a => a.CreatedAt).Take(200)
            .Select(a => new ActivityDto(a.Id, a.UserId, $"{a.User!.Prenom} {a.User.Nom}", a.Action, a.EntityType, a.EntityId, a.CreatedAt.ToString("o")))
            .ToListAsync();
    }

    public async Task LogAsync(int userId, string action, string entityType, int? entityId = null)
    {
        _db.Activities.Add(new Activity { UserId = userId, Action = action, EntityType = entityType, EntityId = entityId });
        await _db.SaveChangesAsync();
    }
}

// REPORT SERVICE
public interface IReportService
{
    Task<List<SalesReportDto>> GetSalesReportAsync(int year);
    Task<DashboardStatsDto>    GetDashboardStatsAsync();
}

public class ReportService : IReportService
{
    private readonly AppDbContext _db;
    public ReportService(AppDbContext db) => _db = db;

    public async Task<List<SalesReportDto>> GetSalesReportAsync(int year)
    {
        var ventes  = await _db.Ventes.Where(v => v.DateVente.Year == year).ToListAsync();
        var achats  = await _db.Achats.Where(a => a.DateAchat.Year == year).ToListAsync();
        var returns = await _db.ReturnItems.Where(r => r.DateRetour.Year == year).ToListAsync();
        var clients = await _db.Clients.Where(c => c.CreatedAt.Year == year).ToListAsync();

        return Enumerable.Range(1, 12).Select(m =>
        {
            var monthName = new DateTime(year, m, 1).ToString("MMM");
            return new SalesReportDto(
                Month:    monthName,
                Revenue:  ventes.Where(v => v.DateVente.Month == m).Sum(v => v.Total),
                Orders:   ventes.Count(v => v.DateVente.Month == m),
                Expenses: achats.Where(a => a.DateAchat.Month == m).Sum(a => a.Total),
                Returns:  returns.Count(r => r.DateRetour.Month == m),
                Clients:  clients.Count(c => c.CreatedAt.Month == m)
            );
        }).ToList();
    }

    public async Task<DashboardStatsDto> GetDashboardStatsAsync()
    {
        var totalRevenue  = await _db.Ventes.SumAsync(v => v.Total);
        var totalOrders   = await _db.Ventes.CountAsync();
        var totalClients  = await _db.Clients.CountAsync();
        var totalProducts = await _db.Products.CountAsync();
        var lowStock      = await _db.Products.CountAsync(p => p.Status == ProductStatus.LOW_STOCK || p.Status == ProductStatus.OUT_OF_STOCK);
        var pendingOrders = await _db.Ventes.CountAsync(v => v.Statut == VenteStatut.PENDING);
        return new DashboardStatsDto(totalRevenue, totalOrders, totalClients, totalProducts, lowStock, pendingOrders);
    }
}
