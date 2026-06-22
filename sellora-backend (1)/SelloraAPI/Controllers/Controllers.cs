using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using SelloraAPI.DTOs;
using SelloraAPI.Services;
using System.Security.Claims;

namespace SelloraAPI.Controllers;

// ════════════════════════════════════════════════════════════════
//  AUTH CONTROLLER
// ════════════════════════════════════════════════════════════════
[ApiController]
[Route("api/auth")]
public class AuthController : ControllerBase
{
    private readonly IAuthService _auth;
    public AuthController(IAuthService auth) => _auth = auth;

    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        var result = await _auth.LoginAsync(req);
        if (result is null) return Unauthorized(new { message = "Email ou mot de passe incorrect" });
        return Ok(result);
    }

    [HttpPost("forgot-password")]
    public async Task<IActionResult> ForgotPassword([FromBody] ForgotPasswordRequest req)
    {
        var ok = await _auth.ForgotPasswordAsync(req.Email);
        return Ok(new { success = ok, message = ok ? "Code envoyé" : "Email introuvable" });
    }

    [HttpPost("verify-code")]
    public async Task<IActionResult> VerifyCode([FromBody] VerifyCodeRequest req)
    {
        var ok = await _auth.VerifyCodeAsync(req.Email, req.Code);
        return Ok(new { success = ok });
    }

    [HttpPost("reset-password")]
    public async Task<IActionResult> ResetPassword([FromBody] ResetPasswordRequest req)
    {
        var ok = await _auth.ResetPasswordAsync(req.Email, req.Code, req.NewPassword);
        return ok ? Ok(new { message = "Mot de passe modifié" }) : BadRequest(new { message = "Code invalide" });
    }

    [Authorize]
    [HttpGet("me")]
    public IActionResult Me()
    {
        var id    = User.FindFirstValue(ClaimTypes.NameIdentifier);
        var email = User.FindFirstValue(ClaimTypes.Email);
        var name  = User.FindFirstValue(ClaimTypes.Name);
        var role  = User.FindFirstValue(ClaimTypes.Role);
        return Ok(new { id, email, name, role });
    }
}


// ── CLIENT CONTROLLER ───────────────────────────────────────────
[Authorize]
[ApiController]
[Route("api/clients")]
public class ClientController : ControllerBase
{
    private readonly IClientService   _svc;
    private readonly IActivityService _activity;
    public ClientController(IClientService svc, IActivityService activity)
    { _svc = svc; _activity = activity; }

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]            public async Task<IActionResult> GetAll()          => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]    public async Task<IActionResult> GetById(int id)   { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }

  
   [HttpPost]
public async Task<IActionResult> Create([FromBody] CreateClientRequest req)
{
    var r = await _svc.CreateAsync(req);
    try { await _activity.LogAsync(UserId, $"Client ajouté: {r.Prenom} {r.Nom}", "Client", r.Id); } catch { }
    return Ok(r);
}

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateClientRequest req)
    {
        var r = await _svc.UpdateAsync(id, req);
        if (r is null) return NotFound();
        try { await _activity.LogAsync(UserId, $"Client modifié: {r.Prenom} {r.Nom}", "Client", r.Id); } catch { }
        return Ok(r);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await _svc.DeleteAsync(id);
        if (!ok) return NotFound();
        try { await _activity.LogAsync(UserId, $"Client supprimé #{id}", "Client", id); } catch { }
        return Ok();
    }
}
// ── CATEGORY CONTROLLER ─────────────────────────────────────────
[Authorize]
[ApiController]
[Route("api/categories")]
public class CategoryController : ControllerBase
{
    private readonly ICategoryService _svc;
    private readonly IActivityService _activity;
    public CategoryController(ICategoryService svc, IActivityService activity)
    { _svc = svc; _activity = activity; }

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]            public async Task<IActionResult> GetAll()          => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]    public async Task<IActionResult> GetById(int id)   { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateCategoryRequest req)
    {
        var r = await _svc.CreateAsync(req);
        try { await _activity.LogAsync(UserId, $"Catégorie ajoutée: {r.Name}", "Category", r.Id); } catch { }
        return Ok(r);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateCategoryRequest req)
    {
        var r = await _svc.UpdateAsync(id, req);
        if (r is null) return NotFound();
        try { await _activity.LogAsync(UserId, $"Catégorie modifiée: {r.Name}", "Category", r.Id); } catch { }
        return Ok(r);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await _svc.DeleteAsync(id);
        if (!ok) return NotFound();
        try { await _activity.LogAsync(UserId, $"Catégorie supprimée #{id}", "Category", id); } catch { }
        return Ok();
    }
}

// ── SUPPLIER CONTROLLER ─────────────────────────────────────────
[Authorize]
[ApiController]
[Route("api/suppliers")]
public class SupplierController : ControllerBase
{
    private readonly ISupplierService _svc;
    private readonly IActivityService _activity;
    public SupplierController(ISupplierService svc, IActivityService activity)
    { _svc = svc; _activity = activity; }

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]            public async Task<IActionResult> GetAll()          => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]    public async Task<IActionResult> GetById(int id)   { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateSupplierRequest req)
    {
        var r = await _svc.CreateAsync(req);
        try { await _activity.LogAsync(UserId, $"Fournisseur ajouté: {r.Company}", "Supplier", r.Id); } catch { }
        return Ok(r);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateSupplierRequest req)
    {
        var r = await _svc.UpdateAsync(id, req);
        if (r is null) return NotFound();
        try { await _activity.LogAsync(UserId, $"Fournisseur modifié: {r.Company}", "Supplier", r.Id); } catch { }
        return Ok(r);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await _svc.DeleteAsync(id);
        if (!ok) return NotFound();
        try { await _activity.LogAsync(UserId, $"Fournisseur supprimé #{id}", "Supplier", id); } catch { }
        return Ok();
    }
}
// ── PRODUCT CONTROLLER ──────────────────────────────────────────
[Authorize]
[ApiController]
[Route("api/products")]
public class ProductController : ControllerBase
{
    private readonly IProductService  _svc;
    private readonly IActivityService _activity;
    public ProductController(IProductService svc, IActivityService activity)
    { _svc = svc; _activity = activity; }

    private int UserId => int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);

    [HttpGet]            public async Task<IActionResult> GetAll()           => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]    public async Task<IActionResult> GetById(int id)    { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }

    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateProductRequest req)
    {
        var r = await _svc.CreateAsync(req);
        try { await _activity.LogAsync(UserId, $"Produit ajouté: {r.Name}", "Product", r.Id); } catch { }
        return Ok(r);
    }

    [HttpPut("{id}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateProductRequest req)
    {
        var r = await _svc.UpdateAsync(id, req);
        if (r is null) return NotFound();
        try { await _activity.LogAsync(UserId, $"Produit modifié: {r.Name}", "Product", r.Id); } catch { }
        return Ok(r);
    }

    [HttpDelete("{id}")]
    public async Task<IActionResult> Delete(int id)
    {
        var ok = await _svc.DeleteAsync(id);
        if (!ok) return NotFound();
        try { await _activity.LogAsync(UserId, $"Produit supprimé #{id}", "Product", id); } catch { }
        return Ok();
    }
}

// ════════════════════════════════════════════════════════════════
//  ACHAT CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/achats")]
public class AchatController : ControllerBase
{
    private readonly IAchatService _svc;
    public AchatController(IAchatService svc) => _svc = svc;

    [HttpGet]                          public async Task<IActionResult> GetAll()           => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]                  public async Task<IActionResult> GetById(int id)    { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }
    [HttpPost]                         public async Task<IActionResult> Create([FromBody] CreateAchatRequest req) => Ok(await _svc.CreateAsync(req));
    [HttpPatch("{id}/statut")]         public async Task<IActionResult> UpdateStatut(int id, [FromBody] UpdateAchatStatutRequest req) { var r = await _svc.UpdateStatutAsync(id, req.Statut); return r is null ? NotFound() : Ok(r); }
    [HttpDelete("{id}")]               public async Task<IActionResult> Delete(int id)    { var r = await _svc.DeleteAsync(id); return r ? Ok() : NotFound(); }
}

// ════════════════════════════════════════════════════════════════
//  VENTE CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/ventes")]
public class VenteController : ControllerBase
{
    private readonly IVenteService _svc;
    public VenteController(IVenteService svc) => _svc = svc;

    [HttpGet]                public async Task<IActionResult> GetAll()           => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]        public async Task<IActionResult> GetById(int id)    { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }
    [HttpPost]               public async Task<IActionResult> Create([FromBody] CreateVenteRequest req)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        return Ok(await _svc.CreateAsync(userId, req));
    }
    [HttpPatch("{id}/statut")]  public async Task<IActionResult> UpdateStatut(int id, [FromBody] UpdateVenteStatutRequest req) { var r = await _svc.UpdateStatutAsync(id, req.Statut); return r is null ? NotFound() : Ok(r); }
    [HttpDelete("{id}")]        public async Task<IActionResult> Delete(int id) { var r = await _svc.DeleteAsync(id); return r ? Ok() : NotFound(); }
}

// ════════════════════════════════════════════════════════════════
//  INVOICE CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/invoices")]
public class InvoiceController : ControllerBase
{
    private readonly IInvoiceService _svc;
    public InvoiceController(IInvoiceService svc) => _svc = svc;

    [HttpGet]                    public async Task<IActionResult> GetAll()           => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]            public async Task<IActionResult> GetById(int id)    { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }
    [HttpPatch("{id}/status")]   public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateInvoiceStatusRequest req) { var r = await _svc.UpdateStatusAsync(id, req.Status); return r is null ? NotFound() : Ok(r); }
}

// ════════════════════════════════════════════════════════════════
//  DEVIS CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/devis")]
public class DevisController : ControllerBase
{
    private readonly IDevisService _svc;
    public DevisController(IDevisService svc) => _svc = svc;

    [HttpGet]                   public async Task<IActionResult> GetAll()           => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]           public async Task<IActionResult> GetById(int id)    { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }
    [HttpPost]                  public async Task<IActionResult> Create([FromBody] CreateDevisRequest req)
    {
        var userId = int.Parse(User.FindFirstValue(ClaimTypes.NameIdentifier)!);
        return Ok(await _svc.CreateAsync(userId, req));
    }
    [HttpPatch("{id}/status")]  public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateDevisStatusRequest req) { var r = await _svc.UpdateStatusAsync(id, req.Status); return r is null ? NotFound() : Ok(r); }
    [HttpDelete("{id}")]        public async Task<IActionResult> Delete(int id)    { var r = await _svc.DeleteAsync(id); return r ? Ok() : NotFound(); }
}

// ════════════════════════════════════════════════════════════════
//  RETURN CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/returns")]
public class ReturnController : ControllerBase
{
    private readonly IReturnService _svc;
    public ReturnController(IReturnService svc) => _svc = svc;

    [HttpGet]                   public async Task<IActionResult> GetAll()           => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]           public async Task<IActionResult> GetById(int id)    { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }
    [HttpPost]                  public async Task<IActionResult> Create([FromBody] CreateReturnRequest req) => Ok(await _svc.CreateAsync(req));
    [HttpPatch("{id}/status")]  public async Task<IActionResult> UpdateStatus(int id, [FromBody] UpdateReturnStatusRequest req) { var r = await _svc.UpdateStatusAsync(id, req); return r is null ? NotFound() : Ok(r); }
    [HttpDelete("{id}")]        public async Task<IActionResult> Delete(int id)    { var r = await _svc.DeleteAsync(id); return r ? Ok() : NotFound(); }
}

// ════════════════════════════════════════════════════════════════
//  STOCK CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/stock")]
public class StockController : ControllerBase
{
    private readonly IStockService _svc;
    public StockController(IStockService svc) => _svc = svc;

    [HttpGet]         public async Task<IActionResult> GetStock()                               => Ok(await _svc.GetStockAsync());
    [HttpPost("adjust")] public async Task<IActionResult> Adjust([FromBody] AdjustStockRequest req) { var r = await _svc.AdjustAsync(req); return r ? Ok() : NotFound(); }
}

// ════════════════════════════════════════════════════════════════
//  USER CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize(Roles = "ADMIN")]
[ApiController]
[Route("api/users")]
public class UserController : ControllerBase
{
    private readonly IUserService _svc;
    public UserController(IUserService svc) => _svc = svc;

    [HttpGet]            public async Task<IActionResult> GetAll()             => Ok(await _svc.GetAllAsync());
    [HttpGet("{id}")]    public async Task<IActionResult> GetById(int id)      { var r = await _svc.GetByIdAsync(id); return r is null ? NotFound() : Ok(r); }
    [HttpPost]           public async Task<IActionResult> Create([FromBody] CreateUserRequest req)          => Ok(await _svc.CreateAsync(req));
    [HttpPut("{id}")]    public async Task<IActionResult> Update(int id, [FromBody] UpdateUserRequest req)  { var r = await _svc.UpdateAsync(id, req); return r is null ? NotFound() : Ok(r); }
    [HttpDelete("{id}")] public async Task<IActionResult> Delete(int id)      { var r = await _svc.DeleteAsync(id); return r ? Ok() : NotFound(); }

    [HttpPut("{id}/reset-password")]
    public async Task<IActionResult> ResetPassword(int id, [FromBody] AdminResetPasswordRequest req)
    {
        var ok = await _svc.ResetPasswordAsync(id, req.NewPassword);
        return ok ? Ok(new { message = "Mot de passe réinitialisé" }) : NotFound(new { message = "Utilisateur introuvable" });
    }
}

// ════════════════════════════════════════════════════════════════
//  REPORT CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/reports")]
public class ReportController : ControllerBase
{
    private readonly IReportService _svc;
    public ReportController(IReportService svc) => _svc = svc;

    [HttpGet("sales")]
    public async Task<IActionResult> GetSales([FromQuery] int year = 0)
    {
        if (year == 0) year = DateTime.UtcNow.Year;
        return Ok(await _svc.GetSalesReportAsync(year));
    }

    [HttpGet("dashboard")]
    public async Task<IActionResult> GetDashboard() =>
        Ok(await _svc.GetDashboardStatsAsync());
}

// ════════════════════════════════════════════════════════════════
//  ACTIVITY CONTROLLER
// ════════════════════════════════════════════════════════════════
[Authorize]
[ApiController]
[Route("api/activity")]
public class ActivityController : ControllerBase
{
    private readonly IActivityService _svc;
    public ActivityController(IActivityService svc) => _svc = svc;

    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] int? userId = null) =>
        Ok(await _svc.GetAllAsync(userId));
}
