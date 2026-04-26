-- ============================================
-- Nusantara Dish Manager - Supabase SQL Schema
-- Run this in the Supabase SQL Editor
-- ============================================

-- 1. Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. Create enum for dish categories (Indonesian food categories from CSV)
CREATE TYPE dish_category AS ENUM (
  'ayam',    -- Chicken
  'ikan',    -- Fish
  'kambing', -- Goat
  'sapi',    -- Beef
  'tahu',    -- Tofu
  'telur',   -- Egg
  'tempe',   -- Tempeh
  'udang'    -- Shrimp
);

-- 3. Create the dishes table
CREATE TABLE dishes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  dish_id TEXT NOT NULL,
  title TEXT NOT NULL,
  title_cleaned TEXT,
  category dish_category NOT NULL DEFAULT 'ayam',
  ingredients TEXT NOT NULL,
  ingredients_cleaned TEXT,
  total_ingredients INTEGER DEFAULT 0,
  steps TEXT NOT NULL,
  total_steps INTEGER DEFAULT 0,
  loves INTEGER DEFAULT 0,
  source_url TEXT,
  photo_url TEXT DEFAULT '',
  price NUMERIC(10,2) DEFAULT 0,
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER set_updated_at
  BEFORE UPDATE ON dishes
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- 5. Enable Row Level Security
ALTER TABLE dishes ENABLE ROW LEVEL SECURITY;

-- 6. RLS Policies: users can only see/manage their own dishes
CREATE POLICY "Users can view their own dishes"
  ON dishes FOR SELECT
  USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own dishes"
  ON dishes FOR INSERT
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own dishes"
  ON dishes FOR UPDATE
  USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own dishes"
  ON dishes FOR DELETE
  USING (auth.uid() = user_id);

-- 7. Create index for faster queries
CREATE INDEX idx_dishes_user_id ON dishes(user_id);
CREATE INDEX idx_dishes_category ON dishes(category);
CREATE INDEX idx_dishes_created_at ON dishes(created_at DESC);

-- ============================================
-- SEED DATA from Indonesian_Food_Recipes.csv
-- Run this AFTER the schema above
-- ============================================

-- NOTE: The full CSV has ~1300+ recipes. Below is a representative seed
-- with the first batch. To import ALL data, use the Supabase CSV import
-- feature or run the supabase-seed-data.sql file.

INSERT INTO dishes (dish_id, title, title_cleaned, category, ingredients, ingredients_cleaned, total_ingredients, steps, total_steps, loves, source_url, price) VALUES
('R001', 'Ayam Woku Manado', 'ayam woku manado', 'ayam', '1 Ekor Ayam Kampung (potong 12)--2 Buah Jeruk Nipis--2 Sdm Garam--3 Ruas Kunyit--7 Bawang Merah--7 Bawang Putih--10 Cabe Merah--10 Cabe Rawit Merah (sesuai selera)--3 Butir Kemiri--2 Batang Sereh--2 Lembar Daun Salam--2 Ikat Daun Kemangi--Penyedap Rasa--1 1/2 Gelas Air', 'ayam kampung potong, jeruk nipis, garam, kunyit, bawang merah, bawang putih, cabe merah, cabe rawit merah, kemiri, serai, daun salam, daun kemangi, penyedap, air', 14, '1) Cuci bersih ayam dan tiriskan. Lalu peras jeruk nipis dan beri garam. Aduk hingga merata dan diamkan selama 5 menit. 2) Goreng ayam tersebut setengah matang, lalu tiriskan. 3) Haluskan bumbu menggunakan blender. 4) Setelah bumbu dihaluskan barulah ditumis. 5) Masukan ayam yang sudah digoreng setengah matang ke dalam bumbu. 6) Setelah masakan mendidih, masukan daun kemangi. Masak lagi sekitar 10 menit.', 7, 1, 'https://cookpad.com/id/resep/4473027-ayam-woku-manado', 45000),
('R002', 'Ayam Goreng Tulang Lunak', 'ayam goreng tulang lunak', 'ayam', '1 kg ayam (dipotong sesuai selera)--2 batang serai (memarkan)--4 lembar daun jeruk--7 butir bawang putih (haluskan)--1 sdm ketumbar (haluskan)--3 ruas jari Laos (haluskan)--3 ruas jari kunyit (haluskan)--2 butir kemiri (haluskan)--secukupnya Garam--Secukupnya Air (tuk ukep ayam)--Secukupnya Minyak goreng', 'ayam dipotong, serai, daun jeruk, bawang putih haluskan, biji ketumbar, laos haluskan, kunyit, kemiri, garam, air tuk ukep ayam, minyak goreng', 11, '1) Haluskan bumbu2nya hingga halus, sisihkan. 2) Campurkan bumbu halus dengan ayam yang sudah dicuci bersih. 3) Tambahkan air hingga ayam tenggelam semua. Masukkan serai dan daun jeruk. Rebus sampai kurleb 45 menit. 4) Setelah proses ukep presto selesai, goreng ayam sampai kecoklatan. 5) Sajikan ayam selagi hangat bersama nasi putih.', 5, 1, 'https://cookpad.com/id/resep/4471956-ayam-goreng-tulang-lunak', 40000),
('R003', 'Ayam Cabai Kawin', 'ayam cabai kawin', 'ayam', '1/4 kg ayam--3 buah cabai hijau besar--7 buah cabai merah rawit--3 siung bawang putih--2 siung bawang merah--secukupnya Gula--secukupnya Garam--1/4 buah tomat merah--secukupnya Air--secukupnya Minyak goreng', 'ayam, cabai hijau, cabai merah rawit, bawang putih, bawang merah, gula, garam, tomat merah, air, minyak goreng', 10, '1) Goreng ayam yang sudah dipotong dadu hingga matang. 2) Haluskan bawang putih, bawang merah, cabai hijau dan merah, tomat. 3) Tumis bumbu halus, masukkan ayam. Tambahkan air, gula dan garam.', 3, 2, 'https://cookpad.com/id/resep/4473057-ayam-cabai-kawin', 35000),
('R004', 'Ayam Geprek', 'ayam geprek', 'ayam', '250 gr daging ayam (fillet)--Secukupnya gula dan garam--50-100 gr tepung ayam serbaguna--Secukupnya lalapan (kemangi,kol,timun)--Secukupnya minyak panas--Secukupnya cabe rawit merah dan bwg putih', 'daging ayam fillet, gula garam, tepung ayam, daun kemangi, kol, timun, minyak panas, cabe rawit merah bawang putih', 7, '1) Goreng ayam seperti ayam krispi. 2) Ulek semua bahan sambal kemudian campur dengan minyak panas. 3) Geprek ayam kemudian campur dengan sambal, sajikan dengan lalapan.', 3, 10, 'https://cookpad.com/id/resep/4473023-ayam-geprek', 25000),
('R005', 'Minyak Ayam', 'minyak ayam', 'ayam', '400 gr kulit ayam & lemaknya--8 siung bawang putih kating, cincang kasar--1 ruas jahe, geprek--350 ml minyak goreng--1 sdm ketumbar bubuk', 'kulit ayam & lemaknya, bawang putih, cincang kasar, jahe, geprek, minyak goreng, biji ketumbar', 5, '1) Cuci bersih kulit ayam. 2) Tumis jahe hingga harum. 3) Masukkan kulit ayam, ketumbar dan bawang. 4) Tambahkan sisa minyak goreng. Masak hingga kulit ayam mengering. 5) Saring dan simpan dalam wadah kering.', 6, 4, 'https://cookpad.com/id/resep/4427438-minyak-ayam', 30000),
('R006', 'Nasi Bakar Ayam', 'nasi bakar ayam', 'ayam', '1 piring nasi--1/4 fillet ayam, potong kotak--Daun pisang--1 lbr daun salam--3 cm serai, memarkan--1 ikat daun kemangi--1 cabe merah besar--1 sdt kecap manis--Minyak untuk menumis--100 ml air--Bumbu Halus: 1 cabe merah--3 cabe kecil--2 siung bawang merah--1 siung bawang putih--1 kemiri--1 cm kunyit--1/2 ruas jahe--1/4 tomat--1 sdt gula--1 blok kaldu ayam--Merica', 'nasi, fillet ayam, daun pisang, daun salam, serai, daun kemangi, cabe merah, kecap manis, minyak, air, bumbu halus', 7, '1) Tumis bumbu halus, masukkan daun salam, serai. 2) Masukkan potongan ayam, kecap dan air. 3) Masukkan irisan cabe dan daun kemangi. 4) Tata nasi di atas daun pisang, beri isian ayam. 5) Bakar nasi bungkus hingga harum.', 5, 5, 'https://cookpad.com/id/resep/4427438-nasi-bakar-ayam', 35000),
('R007', 'Ikan Bakar Kecap Manis', 'ikan bakar kecap manis', 'ikan', '1 ekor ikan kembung--3 sdm kecap manis--2 sdm margarin--1 sdm air jeruk nipis--1 siung bawang putih, haluskan--5 buah cabai merah, haluskan--Garam secukupnya', 'ikan kembung, kecap manis, margarin, air jeruk nipis, bawang putih, cabai merah, garam', 7, '1) Bersihkan ikan, lumuri dengan garam dan air jeruk nipis. 2) Campurkan kecap manis, margarin, bawang putih halus, dan cabai merah halus. 3) Oleskan bumbu ke ikan. 4) Bakar ikan sambil dioles bumbu hingga matang.', 4, 3, 'https://cookpad.com/id/resep/ikan-bakar-kecap', 40000),
('R008', 'Ikan Asam Manis', 'ikan asam manis', 'ikan', '500 gr ikan gurami--2 sdm tepung sagu--Minyak goreng--Bumbu: 3 siung bawang putih--5 butir bawang merah--2 cm jahe--2 buah tomat--4 sdm saus tiram--3 sdm kecap manis--2 sdm cuka--2 sdm gula--Garam secukupnya--Air secukupnya', 'ikan gurami, tepung sagu, minyak goreng, bawang putih, bawang merah, jahe, tomat, saus tiram, kecap manis, cuka, gula, garam, air', 10, '1) Goreng ikan yang telah dilumuri tepung sagu hingga kering. 2) Tumis bawang putih, bawang merah, dan jahe hingga harum. 3) Masukkan saus tiram, kecap manis, cuka, gula, dan air. 4) Masukkan tomat, masak hingga mendidih. 5) Siram saus ke atas ikan goreng.', 5, 5, 'https://cookpad.com/id/resep/ikan-asam-manis', 50000),
('R009', 'Rendang Sapi', 'rendang sapi', 'sapi', '500 gr daging sapi--400 ml santan kental--2 batang serai, memarkan--3 lembar daun jeruk--2 cm lengkuas, memarkan--Bumbu halus: 8 butir bawang merah--5 siung bawang putih--5 buah cabai merah keriting--3 cm jahe--3 cm kunyit--2 butir kemiri--Garam secukupnya--Gula merah secukupnya', 'daging sapi, santan kental, serai, daun jeruk, lengkuas, bawang merah, bawang putih, cabai merah keriting, jahe, kunyit, kemiri, garam, gula merah', 8, '1) Tumis bumbu halus hingga harum. 2) Masukkan serai, daun jeruk, dan lengkuas. 3) Masukkan daging sapi, aduk hingga berubah warna. 4) Tuang santan, masak dengan api kecil. 5) Aduk sesekali hingga santan mengering dan daging empuk. 6) Masak hingga berminyak dan berwarna gelap.', 6, 15, 'https://cookpad.com/id/resep/rendang-sapi', 65000),
('R010', 'Sate Sapi', 'sate sapi', 'sapi', '500 gr daging sapi has dalam--3 sdm kecap manis--2 sdm minyak goreng--Bumbu halus: 3 butir bawang merah--2 siung bawang putih--1 sdt ketumbar--1 cm kunyit--Garam secukupnya--Bahan sambal kacang: 100 gr kacang tanah goreng--5 buah cabai rawit--2 siung bawang putih--2 sdm kecap manis--Garam secukupnya--Air secukupnya', 'daging sapi has dalam, kecap manis, minyak goreng, bawang merah, bawang putih, ketumbar, kunyit, garam, kacang tanah, cabai rawit, air', 10, '1) Potong daging sapi dadu. 2) Campurkan bumbu halus, kecap manis, dan minyak. 3) Marinasi daging selama 30 menit. 4) Tusuk daging dengan tusuk sate. 5) Bakar sate sambil dioles bumbu perendam. 6) Sajikan dengan sambal kacang.', 6, 8, 'https://cookpad.com/id/resep/sate-sapi', 55000),
('R011', 'Tahu Goreng Sambal Kecap', 'tahu goreng sambal kecap', 'tahu', '5 buah tahu putih--Minyak goreng--Bahan sambal: 5 butir bawang merah--3 siung bawang putih--7 buah cabai rawit--3 sdm kecap manis--1 sdm air jeruk nipis--Garam secukupnya', 'tahu putih, minyak goreng, bawang merah, bawang putih, cabai rawit, kecap manis, air jeruk nipis, garam', 8, '1) Goreng tahu hingga kecoklatan, tiriskan. 2) Haluskan bawang merah, bawang putih, dan cabai rawit. 3) Campur bumbu halus dengan kecap manis, air jeruk nipis, dan garam. 4) Siram sambal kecap ke atas tahu goreng.', 4, 6, 'https://cookpad.com/id/resep/tahu-goreng-sambal-kecap', 15000),
('R012', 'Tahu Crispy', 'tahu crispy', 'tahu', '10 buah tahu pong--100 gr tepung terigu--50 gr tepung tapioka--1 sdt garam--1/2 sdt ketumbar bubuk--1/2 sdt bawang putih bubuk--Air secukupnya--Minyak goreng', 'tahu pong, tepung terigu, tepung tapioka, garam, ketumbar bubuk, bawang putih bubuk, air, minyak goreng', 8, '1) Potong tahu menjadi bagian kecil. 2) Campurkan tepung terigu, tapioka, garam, ketumbar, dan bawang putih. 3) Tambahkan air sedikit demi sedikit hingga adonan kental. 4) Celupkan tahu ke adonan. 5) Goreng hingga kuning kecoklatan.', 5, 7, 'https://cookpad.com/id/resep/tahu-crispy', 12000),
('R013', 'Telur Balado', 'telur balado', 'telur', '6 butir telur rebus--Minyak goreng--Bumbu halus: 7 butir bawang merah--5 siung bawang putih--7 buah cabai merah keriting--5 buah cabai rawit--2 butir kemiri--1 cm jahe--Garam secukupnya--Gula secukupnya--1 buah tomat, potong-potong', 'telur rebus, minyak goreng, bawang merah, bawang putih, cabai merah keriting, cabai rawit, kemiri, jahe, garam, gula, tomat', 10, '1) Rebus telur hingga matang, kupas. 2) Goreng telur sebentar hingga kulit sedikit berkerut. 3) Tumis bumbu halus hingga harum. 4) Masukkan tomat, masak hingga layu. 5) Masukkan telur, aduk rata dengan bumbu. 6) Masak hingga bumbu meresap.', 6, 5, 'https://cookpad.com/id/resep/telur-balado', 18000),
('R014', 'Telur Dadar Jagung', 'telur dadar jagung', 'telur', '3 butir telur--1 buah jagung manis--2 batang daun bawang--1 buah cabai merah, iris--Garam secukupnya--Merica secukupnya--Minyak goreng', 'telur, jagung manis, daun bawang, cabai merah, garam, merica, minyak goreng', 7, '1) Serut jagung manis. 2) Kocok telur, masukkan jagung, daun bawang, cabai, garam, dan merica. 3) Panaskan minyak. 4) Tuang adonan telur, masak hingga matang kedua sisi.', 4, 3, 'https://cookpad.com/id/resep/telur-dadar-jagung', 15000),
('R015', 'Tempe Mendoan', 'tempe mendoan', 'tempe', '500 gr tempe, iris tipis--150 gr tepung terigu--50 gr tepung tapioka--1 sdt ketumbar bubuk--1 sdt garam--2 siung bawang putih, haluskan--1 batang daun bawang, iris--Air secukupnya--Minyak goreng', 'tempe, tepung terigu, tepung tapioka, ketumbar bubuk, garam, bawang putih, daun bawang, air, minyak goreng', 9, '1) Campurkan tepung terigu, tapioka, ketumbar, garam, dan bawang putih. 2) Tambahkan air hingga adonan kental. 3) Masukkan daun bawang. 4) Celupkan tempe ke adonan. 5) Goreng dengan minyak banyak hingga tepung matang tapi masih lembek.', 5, 8, 'https://cookpad.com/id/resep/tempe-mendoan', 10000),
('R016', 'Tempe Orek', 'tempe orek', 'tempe', '300 gr tempe, potong korek api--3 sdm kecap manis--2 sdm saus tiram--5 butir bawang merah--3 siung bawang putih--5 buah cabai merah keriting--7 buah cabai rawit--Garam secukupnya--Gula secukupnya--Minyak goreng', 'tempe, kecap manis, saus tiram, bawang merah, bawang putih, cabai merah keriting, cabai rawit, garam, gula, minyak goreng', 10, '1) Goreng tempe hingga kering, tiriskan. 2) Tumis bawang merah dan bawang putih hingga harum. 3) Masukkan cabai, tumis sebentar. 4) Masukkan tempe goreng. 5) Tambahkan kecap manis, saus tiram, garam, dan gula. 6) Aduk rata hingga bumbu meresap.', 6, 6, 'https://cookpad.com/id/resep/tempe-orek', 12000),
('R017', 'Udang Goreng Mentega', 'udang goreng mentega', 'udang', '500 gr udang--3 sdm mentega--4 siung bawang putih, cincang--1 buah bawang bombay, iris--2 sdm saus tiram--1 sdm kecap manis--1 sdt garam--1/2 sdt merica--1 sdm air jeruk nipis', 'udang, mentega, bawang putih, bawang bombay, saus tiram, kecap manis, garam, merica, air jeruk nipis', 9, '1) Bersihkan udang, kupas kulitnya. 2) Panaskan mentega, tumis bawang putih hingga harum. 3) Masukkan bawang bombay, tumis hingga layu. 4) Masukkan udang, masak hingga berubah warna. 5) Tambahkan saus tiram, kecap manis, garam, dan merica. 6) Masak hingga bumbu meresap, tambahkan air jeruk nipis.', 6, 7, 'https://cookpad.com/id/resep/udang-goreng-mentega', 55000),
('R018', 'Udang Saus Padang', 'udang saus padang', 'udang', '500 gr udang--3 sdm saus cabai--2 sdm saus tomat--2 sdm saus tiram--1 sdm kecap manis--5 butir bawang merah--3 siung bawang putih--5 buah cabai merah keriting--1 cm jahe--1 buah tomat--Garam secukupnya--Gula secukupnya--Minyak goreng--Air secukupnya', 'udang, saus cabai, saus tomat, saus tiram, kecap manis, bawang merah, bawang putih, cabai merah keriting, jahe, tomat, garam, gula, minyak goreng, air', 12, '1) Tumis bawang merah, bawang putih, dan jahe hingga harum. 2) Masukkan cabai merah, tumis sebentar. 3) Masukkan saus cabai, saus tomat, saus tiram, dan kecap manis. 4) Tambahkan air, garam, dan gula. 5) Masukkan udang, masak hingga matang. 6) Masak hingga saus mengental.', 6, 9, 'https://cookpad.com/id/resep/udang-saus-padang', 60000),
('R019', 'Kambing Guling', 'kambing guling', 'kambing', '1 kg daging kambing--Bumbu halus: 10 butir bawang merah--7 siung bawang putih--5 cm kunyit--3 cm jahe--5 cm lengkuas--2 sdm ketumbar--1 sdt merica--Garam secukupnya--500 ml air', 'daging kambing, bawang merah, bawang putih, kunyit, jahe, lengkuas, ketumbar, merica, garam, air', 8, '1) Bersihkan daging kambing. 2) Lumuri daging dengan bumbu halus. 3) Diamkan selama 2 jam. 4) Rebus daging dengan sisa bumbu hingga empuk. 5) Panggang daging di atas arang hingga kecoklatan.', 5, 4, 'https://cookpad.com/id/resep/kambing-guling', 80000),
('R020', 'Sate Kambing', 'sate kambing', 'kambing', '500 gr daging kambing--Bumbu perendam: 3 sdm kecap manis--2 siung bawang putih, haluskan--1 sdm minyak goreng--Garam secukupnya--Bahan sambal: 10 buah cabai rawit--5 butir bawang merah--2 sdm kecap manis--Garam secukupnya', 'daging kambing, kecap manis, bawang putih, minyak goreng, garam, cabai rawit, bawang merah', 7, '1) Potong daging kambing dadu. 2) Campurkan bumbu perendam. 3) Marinasi daging 30 menit. 4) Tusuk daging dengan tusuk sate. 5) Bakar sate sambil dioles bumbu. 6) Sajikan dengan sambal kecap.', 6, 6, 'https://cookpad.com/id/resep/sate-kambing', 70000);

-- ============================================
-- TO IMPORT ALL DATA FROM CSV:
-- Option 1: Use Supabase Dashboard > Table Editor > Import CSV
--   - Upload Indonesian_Food_Recipes.csv
--   - Map columns: Title -> title, Ingredients -> ingredients, Steps -> steps,
--     Loves -> loves, URL -> source_url, Category -> category,
--     "Title Cleaned" -> title_cleaned, "Total Ingredients" -> total_ingredients,
--     "Ingredients Cleaned" -> ingredients_cleaned, "Total Steps" -> total_steps
--   - Set dish_id to auto-generate or add a column mapping
--
-- Option 2: Use the supabase-seed-all.py script to generate INSERT statements
--   from the full CSV file
-- ============================================
