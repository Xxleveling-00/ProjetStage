using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;

namespace SelloraAPI.Models;

// ════════════════════════════════════════════════════════════════
//  USER
// ════════════════════════════════════════════════════════════════
public enum UserRole   { ADMIN, MANAGER, CAISSIER, STOCK_MANAGER }
public enum UserStatut { ACTIF, INACTIF }

public class User
{
    public int        Id         { get; set; }
    [Required] public string Nom        { get; set; } = "";
    [Required] public string Prenom     { get; set; } = "";
    [Required] public string Email      { get; set; } = "";
    [Required] public string MotDePasse { get; set; } = "";   // hashed
    public UserRole   Role       { get; set; } = UserRole.CAISSIER;
    public string     Telephone  { get; set; } = "";
    public UserStatut Statut     { get; set; } = UserStatut.ACTIF;
    public string     Avatar     { get; set; } = "";
    public DateTime   CreatedAt  { get; set; } = DateTime.UtcNow;
    public DateTime?  LastLogin  { get; set; }

    // 🔥 زيد هاد السطر هنا: الصلاحيات غاتسجل كـ Array نيت فـ PostgreSQL
  public string? Permissions { get; set; }

    // nav
    public ICollection<Vente>    Ventes   { get; set; } = new List<Vente>();
    public ICollection<Activity> Activites{ get; set; } = new List<Activity>();
}

// ════════════════════════════════════════════════════════════════
//  CATEGORY
// ════════════════════════════════════════════════════════════════
public class Category
{
    public int       Id          { get; set; }
    [Required] public string Name        { get; set; } = "";
    public string    Description { get; set; } = "";
    public int?      ParentId    { get; set; }
    public Category? Parent      { get; set; }
    public DateTime  CreatedAt   { get; set; } = DateTime.UtcNow;

    public ICollection<Product>  Products  { get; set; } = new List<Product>();
    public ICollection<Category> Children  { get; set; } = new List<Category>();
}

// ════════════════════════════════════════════════════════════════
//  SUPPLIER
// ════════════════════════════════════════════════════════════════
public enum SupplierStatus { ACTIVE, INACTIVE }

public class Supplier
{
    public int            Id          { get; set; }
    [Required] public string Company     { get; set; } = "";
    public string         ContactName { get; set; } = "";
    public string         Email       { get; set; } = "";
    public string         Phone       { get; set; } = "";
    public string         City        { get; set; } = "";
    public string         Logo        { get; set; } = "";
    public SupplierStatus Status      { get; set; } = SupplierStatus.ACTIVE;
    public DateTime       CreatedAt   { get; set; } = DateTime.UtcNow;

    public ICollection<Product> Products { get; set; } = new List<Product>();
    public ICollection<Achat>   Achats   { get; set; } = new List<Achat>();
}

// ════════════════════════════════════════════════════════════════
//  PRODUCT
// ════════════════════════════════════════════════════════════════
public enum ProductStatus { ACTIVE, LOW_STOCK, OUT_OF_STOCK }

public class Product
{
    public int           Id         { get; set; }
    [Required] public string Name       { get; set; } = "";
    public int           CategoryId { get; set; }
    public Category?     Category   { get; set; }
    public int?          SupplierId { get; set; }
    public Supplier?     Supplier   { get; set; }
    public string        Brand      { get; set; } = "";
    public string        Image      { get; set; } = "";
    public int           Quantity   { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal Price  { get; set; }
    public ProductStatus Status     { get; set; } = ProductStatus.ACTIVE;
    public DateTime      CreatedAt  { get; set; } = DateTime.UtcNow;

    public ICollection<AchatItem>  AchatItems  { get; set; } = new List<AchatItem>();
    public ICollection<VenteItem>  VenteItems  { get; set; } = new List<VenteItem>();
    public ICollection<DevisItem>  DevisItems  { get; set; } = new List<DevisItem>();
    public ICollection<ReturnItem> ReturnItems { get; set; } = new List<ReturnItem>();
}

// ════════════════════════════════════════════════════════════════
//  CLIENT
// ════════════════════════════════════════════════════════════════
public enum ClientStatus { ACTIVE, INACTIVE }

public class Client
{
    public int          Id             { get; set; }
    [Required] public string Nom            { get; set; } = "";
    [Required] public string Prenom         { get; set; } = "";
    public string       Email          { get; set; } = "";
    public string       Telephone      { get; set; } = "";
    public string       Adresse        { get; set; } = "";
    public string       City           { get; set; } = "";
    public string       Avatar         { get; set; } = "";
    public ClientStatus Status         { get; set; } = ClientStatus.ACTIVE;
    public DateTime     CreatedAt      { get; set; } = DateTime.UtcNow;

    public ICollection<Vente>      Ventes      { get; set; } = new List<Vente>();
    public ICollection<Devis>      Devis       { get; set; } = new List<Devis>();
    public ICollection<ReturnItem> ReturnItems { get; set; } = new List<ReturnItem>();
}

// ════════════════════════════════════════════════════════════════
//  ACHAT (Purchase)
// ════════════════════════════════════════════════════════════════
public enum AchatStatut { EN_ATTENTE, RECU }

public class Achat
{
    public int         Id           { get; set; }
    public string      Reference    { get; set; } = "";
    public int         FournisseurId{ get; set; }
    public Supplier?   Fournisseur  { get; set; }
    public DateTime    DateAchat    { get; set; } = DateTime.UtcNow;
    public AchatStatut Statut       { get; set; } = AchatStatut.EN_ATTENTE;
    [Column(TypeName = "decimal(18,2)")] public decimal Total { get; set; }
    public string      Image        { get; set; } = "";

    public ICollection<AchatItem> Items { get; set; } = new List<AchatItem>();
}

public class AchatItem
{
    public int      Id          { get; set; }
    public int      AchatId     { get; set; }
    public Achat?   Achat       { get; set; }
    public int      ProduitId   { get; set; }
    public Product? Produit     { get; set; }
    public int      Quantite    { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal PrixAchat  { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal SousTotal  { get; set; }
}

// ════════════════════════════════════════════════════════════════
//  VENTE (Sale)
// ════════════════════════════════════════════════════════════════
public enum VenteStatut { COMPLETED, PENDING, CANCELLED }

public class Vente
{
    public int         Id        { get; set; }
    public int         ClientId  { get; set; }
    public Client?     Client    { get; set; }
    public int         UserId    { get; set; }
    public User?       User      { get; set; }
    public DateTime    DateVente { get; set; } = DateTime.UtcNow;
    [Column(TypeName = "decimal(18,2)")] public decimal Total   { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal Res     { get; set; }
    public VenteStatut Statut    { get; set; } = VenteStatut.PENDING;

    public ICollection<VenteItem>  Items    { get; set; } = new List<VenteItem>();
    public ICollection<Invoice>    Invoices { get; set; } = new List<Invoice>();
}

public class VenteItem
{
    public int      Id           { get; set; }
    public int      VenteId      { get; set; }
    public Vente?   Vente        { get; set; }
    public int      ProduitId    { get; set; }
    public Product? Produit      { get; set; }
    public int      Quantite     { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal PrixUnitaire { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal SousTotal    { get; set; }
}

// ════════════════════════════════════════════════════════════════
//  INVOICE
// ════════════════════════════════════════════════════════════════
public enum InvoiceStatus { PAID, PENDING, CANCELLED }

public class Invoice
{
    public int           Id       { get; set; }
    public int           VenteId  { get; set; }
    public Vente?        Vente    { get; set; }
    public string        Reference{ get; set; } = "";
    public InvoiceStatus Status   { get; set; } = InvoiceStatus.PENDING;
    public DateTime      Date     { get; set; } = DateTime.UtcNow;
    [Column(TypeName = "decimal(18,2)")] public decimal Total { get; set; }
}

// ════════════════════════════════════════════════════════════════
//  DEVIS (Quote)
// ════════════════════════════════════════════════════════════════
public enum DevisStatus { PENDING, APPROVED, REJECTED }

public class Devis
{
    public int        Id        { get; set; }
    public string     Reference { get; set; } = "";
    public int        ClientId  { get; set; }
    public Client?    Client    { get; set; }
    public int        UserId    { get; set; }
    public User?      User      { get; set; }
    public DateTime   DateDevis { get; set; } = DateTime.UtcNow;
    [Column(TypeName = "decimal(18,2)")] public decimal Total { get; set; }
    public DevisStatus Status   { get; set; } = DevisStatus.PENDING;

    public ICollection<DevisItem> Items { get; set; } = new List<DevisItem>();
}

public class DevisItem
{
    public int      Id           { get; set; }
    public int      DevisId      { get; set; }
    public Devis?   Devis        { get; set; }
    public int      ProduitId    { get; set; }
    public Product? Produit      { get; set; }
    public int      Quantite     { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal PrixUnitaire { get; set; }
    [Column(TypeName = "decimal(18,2)")] public decimal SousTotal    { get; set; }
}

// ════════════════════════════════════════════════════════════════
//  RETURN
// ════════════════════════════════════════════════════════════════
public enum ReturnStatus { PENDING, APPROVED, REFUSED }

public class ReturnItem
{
    public int          Id         { get; set; }
    public string       Reference  { get; set; } = "";
    public int          VenteId    { get; set; }
    public Vente?       Vente      { get; set; }
    public int          ProduitId  { get; set; }
    public Product?     Produit    { get; set; }
    public int          ClientId   { get; set; }
    public Client?      Client     { get; set; }
    public int          Quantity   { get; set; }
    public string       Reason     { get; set; } = "";
    [Column(TypeName = "decimal(18,2)")] public decimal Amount { get; set; }
    public DateTime     DateRetour { get; set; } = DateTime.UtcNow;
    public ReturnStatus Status     { get; set; } = ReturnStatus.PENDING;
    public string?      Note       { get; set; }
}

// ════════════════════════════════════════════════════════════════
//  ACTIVITY LOG
// ════════════════════════════════════════════════════════════════
public class Activity
{
    public int      Id          { get; set; }
    public int      UserId      { get; set; }
    public User?    User        { get; set; }
    public string   Action      { get; set; } = "";   // e.g. "Créé une vente"
    public string   EntityType  { get; set; } = "";   // e.g. "Vente"
    public int?     EntityId    { get; set; }
    public DateTime CreatedAt   { get; set; } = DateTime.UtcNow;
}
