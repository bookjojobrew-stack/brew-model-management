
INSERT INTO public.models (slug, name, categories, location, bio, cover_image, height, bust, waist, hips, shoe, hair, eyes, dress_size, age, availability, featured, new_face, published, sort_order) VALUES
('aya','AYA','{Women,Editorial}','Accra','Aya joined Brew in Accra and has quickly become one of the board''s most requested editorial faces.','/models/aya.jpg','178 cm','82 cm','61 cm','89 cm','40','Black','Brown','34','21','available',true,false,true,1),
('kwesi','KWESI','{Men,Editorial}','Cape Town','Kwesi works between Cape Town and Accra across tailoring campaigns and runway.','/models/kwesi.jpg','188 cm','96 cm','76 cm',NULL,'44','Black','Brown',NULL,'24','available',true,false,true,2),
('naledi','NALEDI','{Women,"New Faces"}','Cape Town','Newly scouted in Cape Town. Naledi is developing across digitals and commercial work.','/models/naledi.jpg','176 cm','80 cm','60 cm','88 cm','39','Black','Dark Brown','32','19','available',true,true,true,3),
('zuri','ZURI','{Women,Editorial,Commercial}','Accra','Zuri balances editorial bookings with beauty and commercial campaigns.','/models/zuri.jpg','177 cm','81 cm','62 cm','90 cm','40','Black','Brown','34','22','limited',true,false,true,4),
('tebogo','TEBOGO','{Men,"New Faces"}','Cape Town','A new face on the men''s board with a strong runway walk.','/models/tebogo.jpg','190 cm','98 cm','78 cm',NULL,'45','Black','Brown',NULL,'20','available',false,true,true,5),
('esi','ESI','{Women,Commercial}','Accra','Esi is a commercial specialist working across lifestyle, beauty and film.','/models/esi.jpg','174 cm','84 cm','64 cm','91 cm','39','Black','Hazel','36','23','available',true,false,true,6);

INSERT INTO public.model_images (model_id, url, alt, kind, sort_order)
SELECT m.id, m.cover_image, m.name || ' — editorial portrait for Brew Model Management', 'portrait', 0 FROM public.models m;
INSERT INTO public.model_images (model_id, url, alt, kind, sort_order)
SELECT m.id, '/models/about.jpg', m.name || ' — editorial campaign image', 'editorial', 1 FROM public.models m;
