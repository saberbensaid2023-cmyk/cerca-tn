-- Seed the category-specific fields already used by the listing form.
-- Apply after 0001-0003 and before 0005_force_owner_scoped_rls.sql.
-- Idempotent: safe to re-apply.
BEGIN;

INSERT INTO public.category_attributes
  (category_slug, attribute_key, label_ar, label_fr, input_type,
   required, filterable, searchable, options, validation, sort_order)
VALUES
  ('vehicles','make','الماركة','Marque','text',false,true,true,'[]','{}',10),
  ('vehicles','model','الطراز','Modèle','text',false,true,true,'[]','{}',20),
  ('vehicles','year','السنة','Année','number',false,true,false,'[]','{"min":1950,"max":2100}',30),
  ('vehicles','mileage_km','المسافة (كم)','Kilométrage (km)','number',false,true,false,'[]','{"min":0}',40),
  ('vehicles','fuel','الوقود','Carburant','select',false,true,false,'["petrol","diesel","hybrid","electric","lpg"]','{}',50),
  ('real-estate','area_m2','المساحة (م²)','Surface (m²)','number',false,true,false,'[]','{"min":1}',10),
  ('real-estate','rooms','عدد الغرف','Nombre de pièces','number',false,true,false,'[]','{"min":0,"max":50}',20),
  ('real-estate','transaction','نوع العملية','Transaction','select',false,true,false,'["sale","rent","holiday_rent"]','{}',30),
  ('electronics','brand','الماركة','Marque','text',false,true,true,'[]','{}',10),
  ('electronics','storage_gb','السعة (GB)','Stockage (Go)','number',false,true,false,'[]','{"min":0}',20),
  ('electronics','condition','الحالة','État','select',false,true,false,'["new","used","refurbished"]','{}',30),
  ('home-furniture','condition','الحالة','État','select',false,true,false,'["new","used"]','{}',10),
  ('services','service_area','منطقة الخدمة','Zone d’intervention','text',false,false,true,'[]','{}',10),
  ('services','remote_available','متاح عن بعد','À distance','boolean',false,true,false,'[]','{}',20),
  ('jobs','experience_years','سنوات الخبرة','Années d’expérience','number',false,true,false,'[]','{"min":0,"max":60}',10),
  ('jobs','work_schedule','نظام العمل','Rythme de travail','select',false,true,false,'["full_time","part_time","temporary","seasonal"]','{}',20),
  ('fashion','size','المقاس','Taille','text',false,true,false,'[]','{}',10),
  ('fashion','condition','الحالة','État','select',false,true,false,'["new","used"]','{}',20),
  ('agriculture','brand','الماركة','Marque','text',false,true,true,'[]','{}',10),
  ('agriculture','condition','الحالة','État','select',false,true,false,'["new","used"]','{}',20)
ON CONFLICT (category_slug, attribute_key) DO UPDATE SET
  label_ar = EXCLUDED.label_ar,
  label_fr = EXCLUDED.label_fr,
  input_type = EXCLUDED.input_type,
  required = EXCLUDED.required,
  filterable = EXCLUDED.filterable,
  searchable = EXCLUDED.searchable,
  options = EXCLUDED.options,
  validation = EXCLUDED.validation,
  sort_order = EXCLUDED.sort_order;

COMMIT;
