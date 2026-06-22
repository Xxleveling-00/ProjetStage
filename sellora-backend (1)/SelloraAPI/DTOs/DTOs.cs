namespace SelloraAPI.DTOs;

// ════════════════════════════════════════════════════════════════
//  AUTH
// ════════════════════════════════════════════════════════════════
public record LoginRequest(string Email, string Password);

public record LoginResponse(
    string Token,
    int    Id,
    string Name,
    string Email,
    string Role,
    string Avatar
);

public record ForgotPasswordRequest(string Email);
public record VerifyCodeRequest(string Email, string Code);
public record ResetPasswordRequest(string Email, string Code, string NewPassword);

// ════════════════════════════════════════════════════════════════
//  USER
// ════════════════════════════════════════════════════════════════
public record UserDto(
    int    Id,
    string Nom,
    string Prenom,
    string Email,
    string Role,
    string Telephone,
    string Statut,
    string Avatar,
    string CreatedAt,
    string LastLogin,
    string? Permissions
);

public record CreateUserRequest(
    string Nom,
    string Prenom,
    string Email,
    string MotDePasse,
    string Role,
    string Telephone
);

public record UpdateUserRequest(
    string Nom,
    string Prenom,
    string Email,
    string? MotDePasse,
    string Role,
    string Telephone,
    string Statut
);

public record AdminResetPasswordRequest(string NewPassword);

// ════════════════════════════════════════════════════════════════
//  CLIENT
// ════════════════════════════════════════════════════════════════
public record ClientDto(
    int    Id,
    string Nom,
    string Prenom,
    string Email,
    string Telephone,
    string Adresse,
    string City,
    decimal TotalPurchases,
    string Status,
    string CreatedAt,
    string Avatar
);

public record CreateClientRequest(
    string Nom,
    string Prenom,
    string Email,
    string Telephone,
    string Adresse,
    string City
);

public record UpdateClientRequest(
    string Nom,
    string Prenom,
    string Email,
    string Telephone,
    string Adresse,
    string City,
    string Status
);

// ════════════════════════════════════════════════════════════════
//  CATEGORY
// ════════════════════════════════════════════════════════════════
public record CategoryDto(
    int    Id,
    string Name,
    string Description,
    int?   ParentId,
    string CreatedAt
);

public record CreateCategoryRequest(string Name, string Description, int? ParentId);
public record UpdateCategoryRequest(string Name, string Description, int? ParentId);

// ════════════════════════════════════════════════════════════════
//  SUPPLIER
// ════════════════════════════════════════════════════════════════
public record SupplierDto(
    int     Id,
    string  Company,
    string  ContactName,
    string  Email,
    string  Phone,
    string  City,
    int     Products,
    decimal TotalAmount,
    string  Status,
    string  CreatedAt,
    string  Logo
);

public record CreateSupplierRequest(
    string Company,
    string ContactName,
    string Email,
    string Phone,
    string City
);

public record UpdateSupplierRequest(
    string Company,
    string ContactName,
    string Email,
    string Phone,
    string City,
    string Status
);

// ════════════════════════════════════════════════════════════════
//  PRODUCT
// ════════════════════════════════════════════════════════════════
public record ProductDto(
    int     Id,
    string  Name,
    string  Category,
    string  Brand,
    string  Image,
    int     Quantity,
    decimal Price,
    string  Supplier,
    string  Status,
    string  CreatedAt
);

public record CreateProductRequest(
    string  Name,
    int     CategoryId,
    int?    SupplierId,
    string  Brand,
    string  Image,
    int     Quantity,
    decimal Price
);

public record UpdateProductRequest(
    string  Name,
    int     CategoryId,
    int?    SupplierId,
    string  Brand,
    string  Image,
    int     Quantity,
    decimal Price,
    string  Status
);

// ════════════════════════════════════════════════════════════════
//  ACHAT
// ════════════════════════════════════════════════════════════════
public record AchatItemDto(int Id, int ProduitId, string ProduitName, int Quantite, decimal PrixAchat, decimal SousTotal);
public record AchatDto(int Id, string Reference, int FournisseurId, string FournisseurName, string DateAchat, string Statut, decimal Total, string Image, List<AchatItemDto> Items);

public record CreateAchatItemRequest(int ProduitId, int Quantite, decimal PrixAchat);
public record CreateAchatRequest(int FournisseurId, List<CreateAchatItemRequest> Items);
public record UpdateAchatStatutRequest(string Statut);

// ════════════════════════════════════════════════════════════════
//  VENTE
// ════════════════════════════════════════════════════════════════
public record VenteItemDto(int Id, int VenteId, int ProduitId, string ProduitName, int Quantite, decimal PrixUnitaire, decimal SousTotal);
public record VenteDto(int Id, int ClientId, string ClientName, int UserId, string DateVente, decimal Total, string Statut, decimal Res, List<VenteItemDto> Items);

public record CreateVenteItemRequest(int ProduitId, int Quantite, decimal PrixUnitaire);
public record CreateVenteRequest(int ClientId, decimal Res, List<CreateVenteItemRequest> Items);
public record UpdateVenteStatutRequest(string Statut);

// ════════════════════════════════════════════════════════════════
//  INVOICE
// ════════════════════════════════════════════════════════════════
public record InvoiceDto(int Id, string Client, decimal Total, string Date, string Status, int Products);
public record UpdateInvoiceStatusRequest(string Status);

// ════════════════════════════════════════════════════════════════
//  DEVIS
// ════════════════════════════════════════════════════════════════
public record DevisItemDto(int Id, int DevisId, int ProduitId, string ProduitName, int Quantite, decimal PrixUnitaire, decimal SousTotal);
public record DevisDto(int Id, string Reference, int ClientId, string Client, int UserId, string DateDevis, decimal Total, int Products, string Status, string Date, List<DevisItemDto> Items);

public record CreateDevisItemRequest(int ProduitId, int Quantite, decimal PrixUnitaire);
public record CreateDevisRequest(int ClientId, List<CreateDevisItemRequest> Items);
public record UpdateDevisStatusRequest(string Status);

// ════════════════════════════════════════════════════════════════
//  RETURN
// ════════════════════════════════════════════════════════════════
public record ReturnItemDto(int Id, string Reference, int VenteId, int ProduitId, int ClientId, string Client, string Product, int Quantity, string Reason, decimal Amount, string DateRetour, string Status, string? Note);
public record CreateReturnRequest(int VenteId, int ProduitId, int ClientId, int Quantity, string Reason, decimal Amount, string? Note);
public record UpdateReturnStatusRequest(string Status, string? Note);

// ════════════════════════════════════════════════════════════════
//  STOCK
// ════════════════════════════════════════════════════════════════
public record StockDto(int ProductId, string Name, string Category, int Quantity, string Status, decimal Price);
public record AdjustStockRequest(int ProductId, int Quantity, string Reason);

// ════════════════════════════════════════════════════════════════
//  ACTIVITY
// ════════════════════════════════════════════════════════════════
public record ActivityDto(int Id, int UserId, string UserName, string Action, string EntityType, int? EntityId, string CreatedAt);

// ════════════════════════════════════════════════════════════════
//  REPORTS
// ════════════════════════════════════════════════════════════════
public record SalesReportDto(string Month, decimal Revenue, int Orders, decimal Expenses, int Returns, int Clients);
public record DashboardStatsDto(decimal TotalRevenue, int TotalOrders, int TotalClients, int TotalProducts, int LowStockProducts, int PendingOrders);
