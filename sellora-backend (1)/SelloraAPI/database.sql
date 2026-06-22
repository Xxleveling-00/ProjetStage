-- ============================================================
--  StockSaaS — Script PostgreSQL complet
--  Copie-colle ça dans pgAdmin → Query Tool → F5
-- ============================================================

-- Supprimer si existe déjà (pour re-run propre)
DROP TABLE IF EXISTS st_mv        CASCADE;
DROP TABLE IF EXISTS defauts      CASCADE;
DROP TABLE IF EXISTS retours      CASCADE;
DROP TABLE IF EXISTS devis_items  CASCADE;
DROP TABLE IF EXISTS devis        CASCADE;
DROP TABLE IF EXISTS achat_items  CASCADE;
DROP TABLE IF EXISTS achats       CASCADE;
DROP TABLE IF EXISTS paiements    CASCADE;
DROP TABLE IF EXISTS vente_items  CASCADE;
DROP TABLE IF EXISTS ventes       CASCADE;
DROP TABLE IF EXISTS produits     CASCADE;
DROP TABLE IF EXISTS categories   CASCADE;
DROP TABLE IF EXISTS clients      CASCADE;
DROP TABLE IF EXISTS fournisseurs CASCADE;
DROP TABLE IF EXISTS users        CASCADE;

-- ─── USERS ───────────────────────────────────────────────────
CREATE TABLE users (
    id           SERIAL PRIMARY KEY,
    nom          VARCHAR(100) NOT NULL,
    prenom       VARCHAR(100) NOT NULL,
    email        VARCHAR(200) NOT NULL UNIQUE,
    mot_de_passe VARCHAR(255) NOT NULL,
    role         VARCHAR(50)  NOT NULL DEFAULT 'vendeur',
    telephone    VARCHAR(20),
    created_at   TIMESTAMP    NOT NULL DEFAULT NOW(),
    statut       VARCHAR(20)  NOT NULL DEFAULT 'actif',
    last_login   VARCHAR(50)
);

-- ─── CATEGORIES ───────────────────────────────────────────────
CREATE TABLE categories (
    id          SERIAL PRIMARY KEY,
    nom         VARCHAR(150) NOT NULL,
    description TEXT,
    parent_id   INT REFERENCES categories(id) ON DELETE RESTRICT
);

-- ─── FOURNISSEURS ─────────────────────────────────────────────
CREATE TABLE fournisseurs (
    id        SERIAL PRIMARY KEY,
    nom       VARCHAR(150) NOT NULL,
    telephone VARCHAR(20),
    email     VARCHAR(200),
    adresse   TEXT
);

-- ─── CLIENTS ──────────────────────────────────────────────────
CREATE TABLE clients (
    id        SERIAL PRIMARY KEY,
    nom       VARCHAR(100) NOT NULL,
    prenom    VARCHAR(100),
    telephone VARCHAR(20),
    email     VARCHAR(200),
    adresse   TEXT
);

-- ─── PRODUITS ─────────────────────────────────────────────────
CREATE TABLE produits (
    id              SERIAL PRIMARY KEY,
    categorie_id    INT REFERENCES categories(id)   ON DELETE SET NULL,
    fournisseur_id  INT REFERENCES fournisseurs(id) ON DELETE SET NULL,
    nom             VARCHAR(200) NOT NULL,
    description     TEXT,
    prix_achat      NUMERIC(18,2) NOT NULL DEFAULT 0,
    prix_vente      NUMERIC(18,2) NOT NULL DEFAULT 0,
    quantite_stock  INT          NOT NULL DEFAULT 0,
    code_barre      VARCHAR(100),
    created_at      TIMESTAMP    NOT NULL DEFAULT NOW()
);

CREATE INDEX idx_produits_categorie   ON produits(categorie_id);
CREATE INDEX idx_produits_fournisseur ON produits(fournisseur_id);
CREATE INDEX idx_produits_code_barre  ON produits(code_barre);

-- ─── VENTES ───────────────────────────────────────────────────
CREATE TABLE ventes (
    id          SERIAL PRIMARY KEY,
    client_id   INT REFERENCES clients(id) ON DELETE SET NULL,
    user_id     INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    date_vente  TIMESTAMP    NOT NULL DEFAULT NOW(),
    total       NUMERIC(18,2) NOT NULL DEFAULT 0,
    statut      VARCHAR(30)  NOT NULL DEFAULT 'en_attente',
    res         NUMERIC(18,2) NOT NULL DEFAULT 0
);

CREATE INDEX idx_ventes_client ON ventes(client_id);
CREATE INDEX idx_ventes_date   ON ventes(date_vente);
CREATE INDEX idx_ventes_statut ON ventes(statut);

-- ─── VENTE_ITEMS ──────────────────────────────────────────────
CREATE TABLE vente_items (
    id            SERIAL PRIMARY KEY,
    vente_id      INT NOT NULL REFERENCES ventes(id)   ON DELETE CASCADE,
    produit_id    INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite      INT           NOT NULL,
    prix_unitaire NUMERIC(18,2) NOT NULL,
    sous_total    NUMERIC(18,2) NOT NULL
);

-- ─── PAIEMENTS ────────────────────────────────────────────────
CREATE TABLE paiements (
    id             SERIAL PRIMARY KEY,
    vente_id       INT NOT NULL REFERENCES ventes(id) ON DELETE CASCADE,
    montant        NUMERIC(18,2) NOT NULL,
    methode        VARCHAR(50)  NOT NULL DEFAULT 'especes',
    date_paiement  TIMESTAMP    NOT NULL DEFAULT NOW()
);

-- ─── ACHATS ───────────────────────────────────────────────────
CREATE TABLE achats (
    id             SERIAL PRIMARY KEY,
    fournisseur_id INT NOT NULL REFERENCES fournisseurs(id) ON DELETE RESTRICT,
    user_id        INT NOT NULL REFERENCES users(id)        ON DELETE RESTRICT,
    date_achat     TIMESTAMP    NOT NULL DEFAULT NOW(),
    total          NUMERIC(18,2) NOT NULL DEFAULT 0,
    statut         VARCHAR(30)  NOT NULL DEFAULT 'recu'
);

CREATE INDEX idx_achats_fournisseur ON achats(fournisseur_id);
CREATE INDEX idx_achats_date        ON achats(date_achat);

-- ─── ACHAT_ITEMS ──────────────────────────────────────────────
CREATE TABLE achat_items (
    id         SERIAL PRIMARY KEY,
    achat_id   INT NOT NULL REFERENCES achats(id)   ON DELETE CASCADE,
    produit_id INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite   INT           NOT NULL,
    prix_achat NUMERIC(18,2) NOT NULL,
    sous_total NUMERIC(18,2) NOT NULL
);

-- ─── DEVIS ────────────────────────────────────────────────────
CREATE TABLE devis (
    id          SERIAL PRIMARY KEY,
    client_id   INT REFERENCES clients(id) ON DELETE SET NULL,
    user_id     INT NOT NULL REFERENCES users(id) ON DELETE RESTRICT,
    date_devis  TIMESTAMP    NOT NULL DEFAULT NOW(),
    total       NUMERIC(18,2) NOT NULL DEFAULT 0,
    statut      VARCHAR(30)  NOT NULL DEFAULT 'brouillon'
);

-- ─── DEVIS_ITEMS ──────────────────────────────────────────────
CREATE TABLE devis_items (
    id            SERIAL PRIMARY KEY,
    devis_id      INT NOT NULL REFERENCES devis(id)    ON DELETE CASCADE,
    produit_id    INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    quantite      INT           NOT NULL,
    prix_unitaire NUMERIC(18,2) NOT NULL,
    sous_total    NUMERIC(18,2) NOT NULL
);

-- ─── RETOURS ──────────────────────────────────────────────────
CREATE TABLE retours (
    id          SERIAL PRIMARY KEY,
    vente_id    INT NOT NULL REFERENCES ventes(id)   ON DELETE RESTRICT,
    produit_id  INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    client_id   INT REFERENCES clients(id)           ON DELETE SET NULL,
    quantite    INT  NOT NULL,
    raison      TEXT,
    date_retour TIMESTAMP NOT NULL DEFAULT NOW()
);

-- ─── DEFAUTS ──────────────────────────────────────────────────
CREATE TABLE defauts (
    id          SERIAL PRIMARY KEY,
    retour_id   INT NOT NULL REFERENCES retours(id)  ON DELETE CASCADE,
    produit_id  INT NOT NULL REFERENCES produits(id) ON DELETE RESTRICT,
    description TEXT,
    quantite    INT         NOT NULL,
    statut      VARCHAR(30) NOT NULL DEFAULT 'en_attente',
    date_defaut TIMESTAMP   NOT NULL DEFAULT NOW()
);

-- ─── ST_MV (Mouvements de stock) ──────────────────────────────
CREATE TABLE st_mv (
    id             SERIAL PRIMARY KEY,
    produit_id     INT NOT NULL REFERENCES produits(id) ON DELETE CASCADE,
    type_mouvement VARCHAR(30) NOT NULL,
    quantite       INT         NOT NULL,
    date_mouvement TIMESTAMP   NOT NULL DEFAULT NOW(),
    remarque       TEXT
);

CREATE INDEX idx_stmv_produit ON st_mv(produit_id);
CREATE INDEX idx_stmv_date    ON st_mv(date_mouvement);

-- ============================================================
--  SEED DATA — Données de test
-- ============================================================

-- ─── Users ─────────────────────────────────────────────────────
-- Mots de passe : Admin@1234 / Manager@1234 / Vendeur@1234
INSERT INTO users (nom, prenom, email, mot_de_passe, role, telephone, statut) VALUES
('Administe',  'Super',   'admin@stocksaas.ma',    '$2a$11$rBHg5Y6yWV/KuTm7cXkwMOLGhKLBbB9X7n7a.sNRdmCKkHTbEBJxO', 'admin',   '0600000001', 'actif'),
('Benjelloun', 'Karim',   'karim@stocksaas.ma',    '$2a$11$dKMthC5e5XQKQ2lV5oKbreRxIhOIXPvLRJbMbVdG8dHLCRGlWn9cu', 'manager', '0600000002', 'actif'),
('Alami',      'Fatima',  'fatima@stocksaas.ma',   '$2a$11$w2z3PYbmUi7r8K1M6nJH7uEAfL5cDV7IiE3Ux4r0Xm6Ly7bNW6Pui', 'vendeur', '0600000003', 'actif'),
('Tazi',       'Youssef', 'youssef@stocksaas.ma',  '$2a$11$w2z3PYbmUi7r8K1M6nJH7uEAfL5cDV7IiE3Ux4r0Xm6Ly7bNW6Pui', 'caissier','0600000004', 'actif');

-- ─── Categories ────────────────────────────────────────────────
INSERT INTO categories (nom, description, parent_id) VALUES
('Électronique',      'Appareils électroniques',        NULL),
('Téléphones',        'Smartphones et accessoires',     1),
('Informatique',      'PC, laptops, périphériques',     1),
('Alimentation',      'Produits alimentaires',          NULL),
('Boissons',          'Eaux, jus, sodas',               4),
('Épicerie',          'Produits épicerie sèche',        4),
('Vêtements',         'Habillement et mode',            NULL),
('Fournitures',       'Fournitures bureau et scolaire', NULL);

-- ─── Fournisseurs ──────────────────────────────────────────────
INSERT INTO fournisseurs (nom, telephone, email, adresse) VALUES
('Tech Maroc SARL',     '0522-111111', 'contact@techmaroc.ma',   'Casablanca, Maarif'),
('Global Food Import',  '0522-222222', 'info@globalfood.ma',     'Casablanca, Sidi Bernoussi'),
('Vêt Pro Distribution','0535-333333', 'ventes@vetpro.ma',       'Fès, Zone Industrielle'),
('ElecZone',            '0537-444444', 'eleczone@gmail.com',     'Rabat, Agdal'),
('Papeterie Centrale',  '0524-555555', 'centrale@pap.ma',        'Marrakech, Guéliz');

-- ─── Clients ───────────────────────────────────────────────────
INSERT INTO clients (nom, prenom, telephone, email, adresse) VALUES
('Idrissi',    'Mohammed', '0661-001001', 'mohammed.idrissi@gmail.com', 'Casablanca, Hay Hassani'),
('Benali',     'Samira',   '0662-002002', 'samira.benali@gmail.com',    'Casablanca, Aïn Sebaa'),
('Cherkaoui',  'Omar',     '0663-003003', NULL,                         'Rabat, Hassan'),
('El Fassi',   'Nadia',    '0664-004004', 'nadia.elfassi@hotmail.com',  'Fès, Médina'),
('Bouazza',    'Rachid',   '0665-005005', NULL,                         'Marrakech, M''Hamid'),
('Hajji',      'Aicha',    '0666-006006', 'aicha.hajji@yahoo.fr',       'Tanger, Malabata'),
('Lamrani',    'Hamid',    '0667-007007', NULL,                         'Agadir, Talborjt'),
('Ziani',      'Loubna',   '0668-008008', 'loubna.ziani@gmail.com',     'Meknès, Hamria');

-- ─── Produits ──────────────────────────────────────────────────
INSERT INTO produits (categorie_id, fournisseur_id, nom, description, prix_achat, prix_vente, quantite_stock, code_barre) VALUES
-- Téléphones
(2, 1, 'Samsung Galaxy A54',    '6.4", 128Go, 5G',           2800.00, 3499.00, 15, '8806094816952'),
(2, 1, 'iPhone 13 128Go',       'Apple iPhone 13, Midnight', 7200.00, 8999.00,  8, '0194252425152'),
(2, 4, 'Xiaomi Redmi Note 12',  '6.67", 64Go',               1400.00, 1899.00, 22, '6934177779312'),
(2, 1, 'Huawei Nova 11',        '6.7", 256Go',               2200.00, 2899.00, 10, '6942103103832'),
(2, 1, 'Chargeur USB-C 65W',    'Charge rapide universelle',    85.00,  149.00, 50, '6935370380041'),
(2, 1, 'Coque Samsung A54',     'Silicone anti-choc',           18.00,   45.00,100, '7350049617342'),
-- Informatique
(3, 1, 'Laptop HP 15s',         'i5, 8Go RAM, 512Go SSD',    4800.00, 6299.00,  5, '0197497397652'),
(3, 1, 'Clavier sans fil Logitech','MK270, AZERTY',            180.00,  299.00, 30, '5099206066625'),
(3, 4, 'Souris optique USB',    'Basique, 800 DPI',             25.00,   59.00, 60, '0731252023521'),
(3, 4, 'Câble HDMI 2m',         'Full HD 1080p',               22.00,   49.00, 45, '0731252028571'),
(3, 1, 'Clé USB 64Go SanDisk',  'USB 3.0',                     55.00,   99.00, 40, '0619659168988'),
-- Alimentation
(5, 2, 'Eau Sidi Ali 1.5L x6', 'Pack 6 bouteilles',           12.00,   18.00,200, '6111250030029'),
(5, 2, 'Jus d''orange Rania 1L','100% naturel',               10.50,   16.00,150, '6111030018671'),
(6, 2, 'Huile de table 2L',     'Huile végétale',             28.00,   38.00, 80, '6111080024011'),
(6, 2, 'Sucre 1kg',             'Sucre blanc raffiné',          6.50,   10.00,120, '6111235001014'),
(6, 2, 'Riz Basmati 1kg',       'Qualité premium',             14.00,   22.00, 90, '6111020056821'),
(6, 2, 'Farine 1kg',            'Farine de blé T55',            7.00,   11.00, 95, '6111032001259'),
-- Vêtements
(7, 3, 'T-shirt coton homme L', 'Blanc, 100% coton',           35.00,   75.00, 40, '3700123456781'),
(7, 3, 'Jean slim femme 38',    'Bleu délavé',                 85.00,  180.00, 20, '3700123456782'),
(7, 3, 'Veste légère M',        'Printemps-été',              120.00,  250.00, 15, '3700123456783'),
-- Fournitures
(8, 5, 'Cahier 200 pages',      'Grands carreaux, A4',          8.00,   15.00, 80, '6111060010016'),
(8, 5, 'Stylo bille bleu x10',  'Bic Cristal pack 10',          9.00,   18.00, 60, '3086123157813'),
(8, 5, 'Ramette papier A4',     '80g/m², 500 feuilles',        32.00,   55.00, 35, '3660040108019');

-- ─── Ventes ────────────────────────────────────────────────────
INSERT INTO ventes (client_id, user_id, date_vente, total, statut, res) VALUES
(1, 3, NOW() - INTERVAL '25 days', 3544.00, 'payee',     0),
(2, 3, NOW() - INTERVAL '20 days', 1899.00, 'payee',     0),
(3, 3, NOW() - INTERVAL '15 days',  222.00, 'payee',     0),
(4, 2, NOW() - INTERVAL '10 days', 9194.00, 'partielle', 4000),
(5, 3, NOW() - INTERVAL '7 days',   198.00, 'payee',     0),
(1, 3, NOW() - INTERVAL '5 days',  6299.00, 'en_attente',6299),
(6, 3, NOW() - INTERVAL '3 days',  3648.00, 'payee',     0),
(2, 2, NOW() - INTERVAL '2 days',   255.00, 'payee',     0),
(7, 3, NOW() - INTERVAL '1 day',    149.00, 'payee',     0),
(8, 3, NOW(),                        75.00, 'en_attente',  75),
(NULL,3, NOW() - INTERVAL '4 days',  66.00, 'payee',     0),
(3, 3, NOW() - INTERVAL '8 days',  2744.00, 'payee',     0);

-- ─── Vente Items ────────────────────────────────────────────────
INSERT INTO vente_items (vente_id, produit_id, quantite, prix_unitaire, sous_total) VALUES
-- Vente 1 : Samsung + Coque
(1, 1, 1, 3499.00, 3499.00),
(1, 6, 1,   45.00,   45.00),
-- Vente 2 : Xiaomi
(2, 3, 1, 1899.00, 1899.00),
-- Vente 3 : Clavier + Souris + Câble
(3, 8, 1,  299.00, 299.00),
(3, 9, 1,   59.00,  59.00),
(3,10, 1,   49.00,  49.00),
-- Vente 4 : iPhone + Chargeur
(4, 2, 1, 8999.00, 8999.00),
(4, 5, 1,  149.00,  149.00),
-- Vente 5 : Alimentaire
(5,12, 2,   18.00,  36.00),
(5,13, 4,   16.00,  64.00),
(5,15, 4,   10.00,  40.00),
(5,16, 3,   22.00,  66.00),
-- Vente 6 : Laptop
(6, 7, 1, 6299.00, 6299.00),
-- Vente 7 : Huawei + Coque + Chargeur
(7, 4, 1, 2899.00, 2899.00),
(7, 6, 2,   45.00,   90.00),
(7, 5, 1,  149.00,  149.00),
-- Vente 8 : Fournitures
(8,21, 3,   15.00,  45.00),
(8,22, 3,   18.00,  54.00),
-- Vente 9 : Chargeur
(9, 5, 1,  149.00, 149.00),
-- Vente 10 : T-shirt
(10,18,1,   75.00,  75.00),
-- Vente 11 : Alimentaire (client anonyme)
(11,15,3,   10.00,  30.00),
(11,17,3,   11.00,  33.00),
-- Vente 12 : Samsung
(12, 1, 1, 3499.00,3499.00),
(12, 9, 1,   59.00,  59.00),
(12,10, 1,   49.00,  49.00);

-- ─── Paiements ─────────────────────────────────────────────────
INSERT INTO paiements (vente_id, montant, methode, date_paiement) VALUES
(1,  3544.00, 'especes',  NOW() - INTERVAL '25 days'),
(2,  1899.00, 'carte',    NOW() - INTERVAL '20 days'),
(3,   222.00, 'especes',  NOW() - INTERVAL '15 days'),
(4,  5194.00, 'virement', NOW() - INTERVAL '10 days'),
(5,   198.00, 'especes',  NOW() - INTERVAL '7 days'),
(7,  3648.00, 'carte',    NOW() - INTERVAL '3 days'),
(8,   255.00, 'especes',  NOW() - INTERVAL '2 days'),
(9,   149.00, 'mobile',   NOW() - INTERVAL '1 day'),
(11,   66.00, 'especes',  NOW() - INTERVAL '4 days'),
(12, 2744.00, 'carte',    NOW() - INTERVAL '8 days');

-- ─── Achats ────────────────────────────────────────────────────
INSERT INTO achats (fournisseur_id, user_id, date_achat, total, statut) VALUES
(1, 1, NOW() - INTERVAL '30 days', 56000.00, 'recu'),
(2, 1, NOW() - INTERVAL '20 days',  3200.00, 'recu'),
(3, 2, NOW() - INTERVAL '15 days',  8400.00, 'recu'),
(4, 1, NOW() - INTERVAL '10 days',  2100.00, 'recu'),
(5, 2, NOW() - INTERVAL '5 days',    560.00, 'recu'),
(1, 1, NOW() - INTERVAL '2 days',  14400.00, 'commande');

-- ─── Achat Items ───────────────────────────────────────────────
INSERT INTO achat_items (achat_id, produit_id, quantite, prix_achat, sous_total) VALUES
(1, 1, 10, 2800.00, 28000.00),
(1, 2,  4, 7200.00, 28800.00),
(2,12, 50,   12.00,    600.00),
(2,13, 50,   10.50,    525.00),
(2,14, 20,   28.00,    560.00),
(2,15, 50,    6.50,    325.00),
(2,16, 50,   14.00,    700.00),
(2,17, 50,    7.00,    350.00),
(3,18, 40,   35.00,   1400.00),
(3,19, 20,   85.00,   1700.00),
(3,20, 15,  120.00,   1800.00),
(4, 8, 10,  180.00,   1800.00),
(4, 9, 10,   25.00,    250.00),
(4,10,  2,   22.00,     44.00),
(5,21, 30,    8.00,    240.00),
(5,22, 30,    9.00,    270.00),
(6, 2,  2, 7200.00,  14400.00);

-- ─── Devis ─────────────────────────────────────────────────────
INSERT INTO devis (client_id, user_id, date_devis, total, statut) VALUES
(1, 3, NOW() - INTERVAL '12 days', 9148.00, 'envoye'),
(3, 2, NOW() - INTERVAL '6 days',  6358.00, 'brouillon'),
(5, 3, NOW() - INTERVAL '3 days',    337.00, 'accepte'),
(2, 3, NOW() - INTERVAL '1 day',   3544.00, 'converti');

INSERT INTO devis_items (devis_id, produit_id, quantite, prix_unitaire, sous_total) VALUES
(1, 2, 1, 8999.00, 8999.00),
(1, 5, 1,  149.00,  149.00),
(2, 7, 1, 6299.00, 6299.00),
(2, 8, 1,  299.00,  299.00),
(3,18, 3,   75.00,  225.00),
(3,21, 3,   15.00,   45.00),
(3,22, 3,   18.00,   54.00),
(4, 1, 1, 3499.00, 3499.00),
(4, 6, 1,   45.00,   45.00);

-- ─── Retours ───────────────────────────────────────────────────
INSERT INTO retours (vente_id, produit_id, client_id, quantite, raison, date_retour) VALUES
(2, 3, 2, 1, 'Produit défectueux — écran fissuré',     NOW() - INTERVAL '18 days'),
(3, 8, 3, 1, 'Mauvaise référence commandée',           NOW() - INTERVAL '13 days');

-- ─── Defauts ───────────────────────────────────────────────────
INSERT INTO defauts (retour_id, produit_id, description, quantite, statut, date_defaut) VALUES
(1, 3, 'Écran fissuré côté gauche, LCD endommagé', 1, 'en_attente', NOW() - INTERVAL '18 days');

-- ─── Mouvements de stock (st_mv) ───────────────────────────────
INSERT INTO st_mv (produit_id, type_mouvement, quantite, date_mouvement, remarque) VALUES
-- Entrées achat
( 1, 'entree',     10, NOW() - INTERVAL '30 days', 'Achat #1'),
( 2, 'entree',      4, NOW() - INTERVAL '30 days', 'Achat #1'),
(12, 'entree',     50, NOW() - INTERVAL '20 days', 'Achat #2'),
(13, 'entree',     50, NOW() - INTERVAL '20 days', 'Achat #2'),
(14, 'entree',     20, NOW() - INTERVAL '20 days', 'Achat #2'),
(18, 'entree',     40, NOW() - INTERVAL '15 days', 'Achat #3'),
( 8, 'entree',     10, NOW() - INTERVAL '10 days', 'Achat #4'),
-- Sorties ventes
( 1, 'sortie',      1, NOW() - INTERVAL '25 days', 'Vente #1'),
( 6, 'sortie',      1, NOW() - INTERVAL '25 days', 'Vente #1'),
( 3, 'sortie',      1, NOW() - INTERVAL '20 days', 'Vente #2'),
( 8, 'sortie',      1, NOW() - INTERVAL '15 days', 'Vente #3'),
( 9, 'sortie',      1, NOW() - INTERVAL '15 days', 'Vente #3'),
(10, 'sortie',      1, NOW() - INTERVAL '15 days', 'Vente #3'),
( 2, 'sortie',      1, NOW() - INTERVAL '10 days', 'Vente #4'),
( 5, 'sortie',      1, NOW() - INTERVAL '10 days', 'Vente #4'),
( 7, 'sortie',      1, NOW() - INTERVAL '5 days',  'Vente #6'),
-- Retour stock
( 3, 'retour',      1, NOW() - INTERVAL '18 days', 'Retour vente #2'),
( 8, 'retour',      1, NOW() - INTERVAL '13 days', 'Retour vente #3'),
-- Ajustement manuel
(11, 'ajustement',  5, NOW() - INTERVAL '9 days',  'Inventaire physique — correction'),
(15, 'ajustement', -3, NOW() - INTERVAL '6 days',  'Casse transport');

-- ============================================================
--  VÉRIFICATION RAPIDE
-- ============================================================
SELECT 'users'        AS table_name, COUNT(*) AS nb FROM users
UNION ALL SELECT 'categories',   COUNT(*) FROM categories
UNION ALL SELECT 'fournisseurs', COUNT(*) FROM fournisseurs
UNION ALL SELECT 'clients',      COUNT(*) FROM clients
UNION ALL SELECT 'produits',     COUNT(*) FROM produits
UNION ALL SELECT 'ventes',       COUNT(*) FROM ventes
UNION ALL SELECT 'vente_items',  COUNT(*) FROM vente_items
UNION ALL SELECT 'paiements',    COUNT(*) FROM paiements
UNION ALL SELECT 'achats',       COUNT(*) FROM achats
UNION ALL SELECT 'achat_items',  COUNT(*) FROM achat_items
UNION ALL SELECT 'devis',        COUNT(*) FROM devis
UNION ALL SELECT 'retours',      COUNT(*) FROM retours
UNION ALL SELECT 'defauts',      COUNT(*) FROM defauts
UNION ALL SELECT 'st_mv',        COUNT(*) FROM st_mv
ORDER BY table_name;
