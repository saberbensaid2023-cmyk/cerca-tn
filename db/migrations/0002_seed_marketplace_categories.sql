-- Seed Cerca's current top-level marketplace taxonomy.
-- Safe to apply after 0001_marketplace_core.sql. No user or listing data is modified.
BEGIN;

INSERT INTO public.categories (slug, parent_slug, kind, name_ar, name_fr, is_active, sort_order)
VALUES
  ('vehicles', NULL, 'product', 'سيارات', 'Voitures', true, 10),
  ('real-estate', NULL, 'product', 'عقارات', 'Immobilier', true, 20),
  ('electronics', NULL, 'product', 'هواتف وإلكترونيات', 'Téléphones & high-tech', true, 30),
  ('home-furniture', NULL, 'product', 'منزل وأثاث', 'Maison & meubles', true, 40),
  ('services', NULL, 'service', 'خدمات وحرف', 'Services & artisanat', true, 50),
  ('jobs', NULL, 'job', 'وظائف', 'Emploi', true, 60),
  ('fashion', NULL, 'product', 'ملابس وإكسسوارات', 'Mode & accessoires', true, 70),
  ('agriculture', NULL, 'product', 'فلاحة ومعدات', 'Agriculture & matériel', true, 80),
  ('pets', NULL, 'product', 'حيوانات أليفة', 'Animaux', true, 90),
  ('sports-leisure', NULL, 'product', 'رياضة وترفيه', 'Sport & loisirs', true, 100),
  ('baby-kids', NULL, 'product', 'أطفال ورضّع', 'Bébés & enfants', true, 110),
  ('business-equipment', NULL, 'product', 'معدات مهنية وتجارية', 'Matériel professionnel', true, 120)
ON CONFLICT (slug) DO UPDATE SET
  parent_slug = EXCLUDED.parent_slug,
  kind = EXCLUDED.kind,
  name_ar = EXCLUDED.name_ar,
  name_fr = EXCLUDED.name_fr,
  is_active = EXCLUDED.is_active,
  sort_order = EXCLUDED.sort_order;

COMMIT;
