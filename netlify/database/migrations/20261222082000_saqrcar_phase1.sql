-- SAQRCAR Phase 1: production PostgreSQL schema and current catalogue seed.
-- Safe to apply to a new external Postgres database. When Netlify Database is
-- intentionally enabled, Netlify applies files in this directory on deploy.
-- Seed uses ON CONFLICT DO NOTHING so later Dashboard edits are not overwritten.

create extension if not exists pgcrypto;

create table if not exists cars (
  id text primary key,
  payload jsonb not null,
  status text not null default 'available' check (status in ('available', 'reserved', 'sold', 'archived')),
  is_published boolean not null default true,
  price numeric(14,2) not null check (price >= 0),
  price_per_month numeric(14,2) check (price_per_month is null or price_per_month >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists cars_public_idx on cars (is_published, status, created_at);
create index if not exists cars_payload_brand_idx on cars ((payload->>'brandEn'));

create table if not exists bookings (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  car_id text references cars(id) on delete set null,
  car_name_ar text not null,
  car_name_en text not null,
  full_name text not null,
  phone text not null,
  email text,
  start_date date,
  end_date date,
  pickup_location text not null,
  notes text,
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (end_date is null or start_date is null or end_date >= start_date)
);

create index if not exists bookings_status_created_idx on bookings (status, created_at desc);
create index if not exists bookings_phone_idx on bookings (phone);

create table if not exists service_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null unique,
  full_name text not null,
  phone text not null,
  location text not null,
  action_type text not null check (action_type in ('test-drive', 'quote', 'showroom', 'maintenance', 'financing')),
  requested_date date,
  notes text,
  status text not null default 'new' check (status in ('new', 'contacted', 'confirmed', 'completed', 'cancelled')),
  admin_notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists service_requests_status_created_idx on service_requests (status, created_at desc);
create index if not exists service_requests_phone_idx on service_requests (phone);

create table if not exists notifications (
  id uuid primary key default gen_random_uuid(),
  type text not null check (type in ('booking', 'service', 'system')),
  title text not null,
  body text not null,
  entity_type text,
  entity_id text,
  reference text,
  is_read boolean not null default false,
  external_status text not null default 'pending' check (external_status in ('pending', 'sent', 'failed', 'skipped')),
  external_error text,
  external_attempts integer not null default 0 check (external_attempts >= 0),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists notifications_unread_created_idx on notifications (is_read, created_at desc);

create table if not exists admin_sessions (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  token_hash text not null unique,
  expires_at timestamptz not null,
  revoked_at timestamptz,
  created_at timestamptz not null default now()
);

create index if not exists admin_sessions_expiry_idx on admin_sessions (expires_at);

create table if not exists audit_log (
  id uuid primary key default gen_random_uuid(),
  username text not null,
  action text not null,
  entity_type text,
  entity_id text,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists audit_log_created_idx on audit_log (created_at desc);

create table if not exists rate_limits (
  bucket_hash text primary key,
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0),
  updated_at timestamptz not null default now()
);

insert into cars (id, payload, status, is_published, price, price_per_month)
values
  ('car-1', '{"id":"car-1","nameAr":"2025 تويوتا كامري Grand SE","nameEn":"2025 Toyota Camry Grand SE","brandAr":"تويوتا","brandEn":"Toyota","model":"كامري","category":"السيدان","price":138000,"pricePerMonth":1850,"year":2025,"mileage":0,"transmission":"أوتوماتيك","fuelType":"هجين","bodyTypeAr":"سيدان","bodyTypeEn":"Sedan","engineAr":"2.5 لتر 4 اسطوانات (225 حصان)","engineEn":"2.5L 4-Cyl Hybrid (225 HP)","drivetrainAr":"دفع أمامي FWD","drivetrainEn":"Front-Wheel Drive (FWD)","locationAr":"رام الله · الفرع الرئيسي","locationEn":"Ramallah · Main Branch","conditionTagAr":"جديد - وكالة","conditionTagEn":"Brand New","seats":5,"image":"https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1553440569-bcc63803a83d?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["نظام أمان متطور Toyota Safety Sense 3.0","شاشة ملاحة وشاشة عدادات 12.3 بوصة","مقاعد جلدية مع خاصية التبريد والتدفئة","شاحن لاسلكي وسقف بانورامي","نظام صوتي JBL بـ 9 مكبرات صوت"],"featuresEn":["Toyota Safety Sense 3.0 System","Dual 12.3\" Navigation & Cluster Screens","Ventilated & Heated Leather Seats","Wireless Charger & Panoramic Sunroof","JBL Premium 9-Speaker Audio System"],"specs":[{"groupNameAr":"المحرك والأداء","groupNameEn":"Engine & Performance","items":[{"keyAr":"سعة المحرك","keyEn":"Engine Capacity","valueAr":"2.5 لتر هجين","valueEn":"2.5L Hybrid"},{"keyAr":"القوة القصوى","keyEn":"Max Power","valueAr":"225 حصان","valueEn":"225 HP"},{"keyAr":"استهلاك الوقود","keyEn":"Fuel Consumption","valueAr":"26.1 كم/لتر","valueEn":"26.1 km/L"},{"keyAr":"نوع الوقود","keyEn":"Fuel Type","valueAr":"بنزين 91 / كهرباء","valueEn":"Gasoline 91 / Hybrid"}]},{"groupNameAr":"ناقل الحركة والدفع","groupNameEn":"Transmission & Drivetrain","items":[{"keyAr":"ناقل الحركة","keyEn":"Transmission","valueAr":"أوتوماتيك E-CVT","valueEn":"E-CVT Automatic"},{"keyAr":"نظام الدفع","keyEn":"Drivetrain","valueAr":"دفع أمامي (FWD)","valueEn":"Front-Wheel Drive (FWD)"},{"keyAr":"أنماط القيادة","keyEn":"Drive Modes","valueAr":"Eco / Normal / Sport / EV","valueEn":"Eco / Normal / Sport / EV"}]}],"rating":4.9,"reviewsCount":124,"isFeatured":true,"isNew":true,"descriptionAr":"أحدث طرازات تويوتا كامري لعام 2025 مع المحرك الهجين المتطور، توفر أعلى كفاءة في استهلاك الوقود مع مقصورة فاخرة وتقنيات قيادة ذكية.","descriptionEn":"The latest 2025 Toyota Camry model featuring an advanced hybrid powertrain, offering class-leading fuel efficiency, luxury cabin, and smart driving tech."}'::jsonb, 'available', true, 138000, 1850),
  ('car-2', '{"id":"car-2","nameAr":"2024 لكسز LX 600 VIP","nameEn":"2024 Lexus LX 600 VIP","brandAr":"لكسز","brandEn":"Lexus","model":"LX 600","category":"السيارات متعددة الاستخدامات SUV","price":545000,"pricePerMonth":7200,"year":2024,"mileage":12000,"transmission":"أوتوماتيك","fuelType":"بنزين","bodyTypeAr":"SUV","bodyTypeEn":"SUV","engineAr":"3.5 لتر توين تيربو V6 (409 حصان)","engineEn":"3.5L Twin-Turbo V6 (409 HP)","drivetrainAr":"دفع رباعي مستمر 4WD","drivetrainEn":"Full-Time 4WD","locationAr":"غزة · فرع الجلاء","locationEn":"Gaza · Al-Jalaa Branch","conditionTagAr":"مستعمل معتمد","conditionTagEn":"Certified Pre-Owned","seats":4,"image":"https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1544829099-b9a0c07fad1a?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["مقاعد خلفية منفصلة VIP مساج وتبريد","نظام تعليق هيدروليكي متكيف AHC","نظام صوتي Mark Levinson بـ 25 سماعة","شاشات خلفية مزدوجة 11.6 بوصة","كاميرات 360 درجة مع رؤية أسفل الهيكل"],"featuresEn":["VIP Rear Massage & Reclining Seats","Adaptive Hydraulic Suspension (AHC)","Mark Levinson 25-Speaker Sound System","Dual 11.6\" Rear Entertainment Displays","360 Panoramic Camera with Underfloor View"],"specs":[{"groupNameAr":"المحرك والأداء","groupNameEn":"Engine & Performance","items":[{"keyAr":"سعة المحرك","keyEn":"Engine Capacity","valueAr":"3.5 لتر V6 Twin Turbo","valueEn":"3.5L V6 Twin Turbo"},{"keyAr":"القوة القصوى","keyEn":"Max Power","valueAr":"409 حصان","valueEn":"409 HP"},{"keyAr":"العزم","keyEn":"Torque","valueAr":"650 نيوتن.متر","valueEn":"650 Nm"}]}],"rating":5,"reviewsCount":88,"isFeatured":true,"isNew":false,"descriptionAr":"قمة الفخامة في فئة الدفع الرباعي. فئة VIP بـ 4 مقاعد ملكية مع أقصى درجات الهدوء والأمان والقدرة الاستثنائية.","descriptionEn":"The pinnacle of luxury 4x4 SUVs. VIP edition featuring 4 royal executive seats, ultimate cabin acoustics, and extraordinary off-road capability."}'::jsonb, 'available', true, 545000, 7200),
  ('car-3', '{"id":"car-3","nameAr":"2024 نيسان باترول V8 Titanium","nameEn":"2024 Nissan Patrol V8 Titanium","brandAr":"نيسان","brandEn":"Nissan","model":"باترول","category":"السيارات متعددة الاستخدامات SUV","price":289000,"pricePerMonth":3800,"year":2024,"mileage":0,"transmission":"أوتوماتيك","fuelType":"بنزين","bodyTypeAr":"SUV","bodyTypeEn":"SUV","engineAr":"5.6 لتر V8 (400 حصان)","engineEn":"5.6L V8 (400 HP)","drivetrainAr":"دفع رباعي ذكي All-Mode 4WD","drivetrainEn":"All-Mode 4WD","locationAr":"نابلس · فرع رفيديا","locationEn":"Nablus · Rafidia Branch","conditionTagAr":"جديد - وكالة","conditionTagEn":"Brand New","seats":8,"image":"https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1533473359331-0135ef1b58bf?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1590362891991-f776e747a588?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["محرك V8 الجبار بسعة 5.6 لتر","نظام التحكم الهيدروليكي بحركة الهيكل HBMC","شاشة عرض قياس 12.3 بوصة مع Apple CarPlay","ثلاجة تبريد مركزية تفتح باتجاهين","نظام صوتي Bose بـ 13 سماعة"],"featuresEn":["Powerful 5.6L V8 Engine","Hydraulic Body Motion Control (HBMC)","12.3\" Display with Wireless Apple CarPlay","Dual-Opening Central Cool Box","Bose 13-Speaker Premium Audio"],"specs":[{"groupNameAr":"المحرك والأداء","groupNameEn":"Engine & Performance","items":[{"keyAr":"سعة المحرك","keyEn":"Engine Capacity","valueAr":"5.6 لتر V8","valueEn":"5.6L V8"},{"keyAr":"القوة القصوى","keyEn":"Max Power","valueAr":"400 حصان","valueEn":"400 HP"}]}],"rating":4.8,"reviewsCount":156,"isFeatured":true,"isNew":true,"descriptionAr":"بطل الكثبان والرحلات العائلية. نيسان باترول بمحرك V8 قوي وراحة فائقة على الطرق السريعة وفي الصحراء.","descriptionEn":"The Hero of All Terrains. Nissan Patrol with a mighty V8 engine offering ultimate comfort on highways and dunes alike."}'::jsonb, 'available', true, 289000, 3800),
  ('car-4', '{"id":"car-4","nameAr":"2024 تويوتا لاندكروزر VXR 3.5T","nameEn":"2024 Toyota Land Cruiser VXR 3.5T","brandAr":"تويوتا","brandEn":"Toyota","model":"لاندكروزر","category":"السيارات متعددة الاستخدامات SUV","price":365000,"pricePerMonth":4800,"year":2024,"mileage":8500,"transmission":"أوتوماتيك","fuelType":"بنزين","bodyTypeAr":"SUV","bodyTypeEn":"SUV","engineAr":"3.5 لتر توين تيربو V6 (409 حصان)","engineEn":"3.5L Twin-Turbo V6 (409 HP)","drivetrainAr":"دفع رباعي مستمر","drivetrainEn":"Full-Time 4WD","locationAr":"الخليل · فرع الحاووز","locationEn":"Hebron · Al-Hawooz Branch","conditionTagAr":"سعر ممتاز","conditionTagEn":"Great Price","seats":7,"image":"https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1621007947382-bb3c3994e3fb?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1555215695-3004980ad54e?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["نظام التعليق الديناميكي التكيفي E-KDSS","شاشات خلفية مستقلة وشاحن لاسلكي","نظام الرؤية البانورامية Multi-Terrain Monitor","مقاعد جلد فاخر مع تهوية كاملة"],"featuresEn":["Adaptive Dynamic Suspension E-KDSS","Rear Seat Entertainment & Wireless Charging","Multi-Terrain Panoramic View Monitor","Ventilated Premium Leather Seats"],"specs":[{"groupNameAr":"المحرك والأداء","groupNameEn":"Engine & Performance","items":[{"keyAr":"سعة المحرك","keyEn":"Engine Capacity","valueAr":"3.5 لتر V6 Twin Turbo","valueEn":"3.5L V6 Twin Turbo"}]}],"rating":5,"reviewsCount":210,"isFeatured":false,"isNew":false,"descriptionAr":"المركبة الاعتمادية الأولى في الخليج. لاندكروزر VXR بأعلى المواصفات والتقنيات مع ممشى قليل جداً.","descriptionEn":"The #1 legendary 4x4. Land Cruiser VXR packed with top specs, premium tech, and ultra-low mileage."}'::jsonb, 'available', true, 365000, 4800),
  ('car-5', '{"id":"car-5","nameAr":"2024 مرسيدس بنز S 450 4MATIC","nameEn":"2024 Mercedes-Benz S 450 4MATIC","brandAr":"مرسيدس","brandEn":"Mercedes-Benz","model":"S-Class","category":"العائلية والفخمة","price":585000,"pricePerMonth":7800,"year":2024,"mileage":0,"transmission":"أوتوماتيك","fuelType":"هجين","bodyTypeAr":"سيدان فاخرة","bodyTypeEn":"Luxury Sedan","engineAr":"3.0 لتر 6 اسطوانات مع Mild-Hybrid (367 حصان)","engineEn":"3.0L Inline-6 Turbo EQ Boost (367 HP)","drivetrainAr":"دفع رباعي 4MATIC","drivetrainEn":"4MATIC All-Wheel Drive","locationAr":"رام الله · فرع الماصيون","locationEn":"Ramallah · Al-Masyoun Branch","conditionTagAr":"جديد - وكالة","conditionTagEn":"Brand New","seats":5,"image":"https://images.unsplash.com/photo-1618843479313-7fdeffaf294a?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1618843479313-7fdeffaf294a?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["شاشة OLED مركزي 12.8 بوصة مع MBUX الجيل الثاني","إضاءة محيطية تفاعلية بـ 64 لون","نظام الصوت المحيطي Burmester 3D","توجيه المحور الخلفي (توجيه العجلات الخلفية)"],"featuresEn":["12.8\" OLED Central Display with 2nd Gen MBUX","Active Ambient Lighting with 64 Colors","Burmester 3D Surround Sound System","Rear Axle Steering"],"specs":[{"groupNameAr":"المحرك والأداء","groupNameEn":"Engine & Performance","items":[{"keyAr":"سعة المحرك","keyEn":"Engine Capacity","valueAr":"3.0 لتر 6 اسطوانات EQ Boost","valueEn":"3.0L I6 EQ Boost"}]}],"rating":5,"reviewsCount":92,"isFeatured":true,"isNew":true,"descriptionAr":"سيدة السيارات الفاخرة. مرسيدس S-Class الجديدة كلياً تعيد تعريف الرفاهية والتقنية والقيادة السلسة.","descriptionEn":"The flagship luxury sedan. All-new Mercedes-Benz S-Class redefining sophistication, automotive technology, and effortless drive."}'::jsonb, 'available', true, 585000, 7800),
  ('car-6', '{"id":"car-6","nameAr":"2024 بورشه كاين Coupe GTS","nameEn":"2024 Porsche Cayenne Coupe GTS","brandAr":"بورشه","brandEn":"Porsche","model":"كاين","category":"الهجينة HEV","price":495000,"pricePerMonth":6500,"year":2024,"mileage":18000,"transmission":"أوتوماتيك","fuelType":"بنزين","bodyTypeAr":"SUV كوبيه","bodyTypeEn":"SUV Coupe","engineAr":"4.0 لتر V8 Twin Turbo (500 حصان)","engineEn":"4.0L V8 Twin Turbo (500 HP)","drivetrainAr":"دفع رباعي PTM","drivetrainEn":"PTM All-Wheel Drive","locationAr":"غزة · فرع الميناء","locationEn":"Gaza · Port Branch","conditionTagAr":"ضمان ممتد","conditionTagEn":"Extended Warranty","seats":5,"image":"https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["حزمة Sport Chrono مع مفتاح تغيير وضعيات القيادة","نظام عادم رياضي بصوت مميز GTS","مقاعد رياضية بـ 18 اتجاه مع ذاكرة"],"featuresEn":["Sport Chrono Package with Mode Switch","GTS Sports Exhaust System","18-Way Adaptive Sports Seats"],"specs":[{"groupNameAr":"المحرك والأداء","groupNameEn":"Engine & Performance","items":[{"keyAr":"سعة المحرك","keyEn":"Engine Capacity","valueAr":"4.0 لتر V8 توين تيربو","valueEn":"4.0L V8 Twin Turbo"}]}],"rating":4.9,"reviewsCount":64,"isFeatured":false,"isNew":false,"descriptionAr":"الأداء الرياضي الأصيل لسيارات بورشه في هيكل SUV كوبيه متعدد الاستخدامات. قوة هائلة وثبات استثنائي.","descriptionEn":"Pure Porsche sports performance in a versatile SUV coupe body. Immense power and exceptional cornering dynamics."}'::jsonb, 'available', true, 495000, 6500),
  ('car-7', '{"id":"car-7","nameAr":"2024 بي إم دبليو X7 xDrive40i M Sport","nameEn":"2024 BMW X7 xDrive40i M Sport","brandAr":"بي إم دبليو","brandEn":"BMW","model":"X7","category":"العائلية والفخمة","price":430000,"pricePerMonth":5700,"year":2024,"mileage":0,"transmission":"أوتوماتيك","fuelType":"هجين","bodyTypeAr":"SUV عائلية فاخرة","bodyTypeEn":"Luxury Family SUV","engineAr":"3.0 لتر 6 اسطوانات تيربو (380 حصان)","engineEn":"3.0L Inline-6 Turbo (380 HP)","drivetrainAr":"دفع رباعي xDrive","drivetrainEn":"xDrive All-Wheel Drive","locationAr":"بيت لحم · فرع المهد","locationEn":"Bethlehem · Nativity Branch","conditionTagAr":"جديد - وكالة","conditionTagEn":"Brand New","seats":7,"image":"https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1519641471654-76ce0107ad1b?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["شاشة BMW المنحنية Curved Display مع iDrive 8.5","حزمة M Sport الرياضية بالكامل","سقف زجاجي بانورامي Sky Lounge"],"featuresEn":["BMW Curved Display with iDrive 8.5","Full M Sport Aerodynamics Package","Sky Lounge Panoramic Glass Roof"],"specs":[{"groupNameAr":"المحرك والأداء","groupNameEn":"Engine & Performance","items":[{"keyAr":"سعة المحرك","keyEn":"Engine Capacity","valueAr":"3.0 لتر TwinPower Turbo","valueEn":"3.0L TwinPower Turbo"}]}],"rating":4.8,"reviewsCount":110,"isFeatured":false,"isNew":true,"descriptionAr":"أكبر سيارة SUV من بي إم دبليو بـ 3 صفوف مقاعد مريحة ومقصورة تضاهي الطائرات الخاصة.","descriptionEn":"The largest BMW SUV with 3 spacious seating rows and a private-jet-inspired luxury interior."}'::jsonb, 'available', true, 430000, 5700),
  ('car-8', '{"id":"car-8","nameAr":"2024 أودي Q8 e-tron 55 Quattro","nameEn":"2024 Audi Q8 e-tron 55 Quattro","brandAr":"أودي","brandEn":"Audi","model":"Q8 e-tron","category":"الهجينة HEV","price":395000,"pricePerMonth":5200,"year":2024,"mileage":5000,"transmission":"أوتوماتيك","fuelType":"كهرباء","bodyTypeAr":"SUV كهربائية","bodyTypeEn":"Electric SUV","engineAr":"محركان كهربائيان (408 حصان)","engineEn":"Dual Electric Motors (408 HP)","drivetrainAr":"دفع رباعي كهربائي Quattro","drivetrainEn":"Quattro Electric AWD","locationAr":"رام الله · فرع المانجا","locationEn":"Ramallah · Manta Branch","conditionTagAr":"سعر ممتاز","conditionTagEn":"Great Price","seats":5,"image":"https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop","gallery":["https://images.unsplash.com/photo-1503376780353-7e6692767b70?q=80&w=1200&auto=format&fit=crop","https://images.unsplash.com/photo-1563720223185-11003d516935?q=80&w=1200&auto=format&fit=crop"],"featuresAr":["بطارية سعة 114 كيلوواط/ساعة بمدى يصل إلى 582 كم","مرايا جانبية افتراضية مع كاميرات وشاشات OLED","مصابيح Matrix LED الرقمية الذكية"],"featuresEn":["114 kWh Battery with up to 582 km Range","Virtual Side Mirrors with OLED Screens","Digital Matrix LED Smart Headlights"],"specs":[{"groupNameAr":"الأداء والبطارية","groupNameEn":"Performance & Battery","items":[{"keyAr":"نوع المحرك","keyEn":"Motor Type","valueAr":"كهربائي بالكامل 100%","valueEn":"100% Electric EV"}]}],"rating":4.9,"reviewsCount":48,"isFeatured":false,"isNew":false,"descriptionAr":"مستقبل التنقل الفاخر من أودي. سيارة SUV كهربائية بالكامل بتصميم رياضي ومدى قيادة ممتاز وشحن سريع.","descriptionEn":"The future of electric luxury from Audi. Fully electricSUV with sporty styling, long range, and rapid DC charging."}'::jsonb, 'available', true, 395000, 5200)
on conflict (id) do nothing;
