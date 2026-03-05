-- Gemidos 2.0: Directorio Avanzado

-- 1. Categorías
CREATE TABLE IF NOT EXISTS categories (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    description TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 2. Localizaciones (Ciudades/Comunas)
CREATE TABLE IF NOT EXISTS locations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    slug TEXT UNIQUE NOT NULL,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- 3. Extender Masseurs (Anunciantes)
ALTER TABLE masseurs ADD COLUMN IF NOT EXISTS city_id UUID REFERENCES locations(id);
ALTER TABLE masseurs ADD COLUMN IF NOT EXISTS price_per_hour INTEGER;
ALTER TABLE masseurs ADD COLUMN IF NOT EXISTS verification_status TEXT CHECK (verification_status IN ('unverified', 'pending', 'verified')) DEFAULT 'unverified';
ALTER TABLE masseurs ADD COLUMN IF NOT EXISTS telegram_id TEXT; -- ID numérico para el bot
ALTER TABLE masseurs ADD COLUMN IF NOT EXISTS featured_until TIMESTAMPTZ; -- Para monetización (destacados)
ALTER TABLE masseurs ADD COLUMN IF NOT EXISTS views_count INTEGER DEFAULT 0;

-- 4. Relación Muchos a Muchos: Anunciantes <-> Categorías
CREATE TABLE IF NOT EXISTS masseur_categories (
    masseur_id UUID REFERENCES masseurs(id) ON DELETE CASCADE,
    category_id UUID REFERENCES categories(id) ON DELETE CASCADE,
    PRIMARY KEY (masseur_id, category_id)
);

-- 5. Solicitudes de Verificación
CREATE TABLE IF NOT EXISTS verification_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    masseur_id UUID REFERENCES masseurs(id) ON DELETE CASCADE,
    gesture_photo_url TEXT NOT NULL,
    status TEXT CHECK (status IN ('pending', 'approved', 'rejected')) DEFAULT 'pending',
    notes TEXT,
    created_at TIMESTAMPTZ DEFAULT now()
);

-- Habilitar RLS para las nuevas tablas
ALTER TABLE categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;
ALTER TABLE masseur_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE verification_requests ENABLE ROW LEVEL SECURITY;

-- Políticas básicas (Lectura pública para directorio)
CREATE POLICY "Public Read Categories" ON categories FOR SELECT USING (true);
CREATE POLICY "Public Read Locations" ON locations FOR SELECT USING (true);
CREATE POLICY "Public Read Masseur Categories" ON masseur_categories FOR SELECT USING (true);

-- Verificación: Solo el anunciante puede ver su solicitud
CREATE POLICY "Advertiser can view own verification" ON verification_requests 
    FOR SELECT USING (masseur_id IN (SELECT id FROM masseurs WHERE profile_id = auth.uid()));

-- Insertar Datos Semilla Básicos
INSERT INTO locations (name, slug) VALUES 
('Santiago', 'santiago'),
('Viña del Mar', 'vina-del-mar'),
('Concepción', 'concepcion'),
('Antofagasta', 'antofagasta')
ON CONFLICT (slug) DO NOTHING;

INSERT INTO categories (name, slug, description) VALUES 
('Masajes Relajantes', 'masajes-relajantes', 'Sesiones de relajación profunda'),
('Masajes VIP', 'masajes-vip', 'Experiencias de alto nivel'),
('Independientes', 'independientes', 'Anunciantes que trabajan por cuenta propia'),
('Agencias', 'agencias', 'Grupos y estudios de masajes')
ON CONFLICT (slug) DO NOTHING;
