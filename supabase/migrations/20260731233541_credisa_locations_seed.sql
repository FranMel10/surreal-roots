-- Nuevas sucursales de pickup: alianzas con Credisa.
insert into locations (name, address) values
  ('Súper Tienda Credisa', 'Av Coatepeque y pje Jiboa, Col. Ciudad Credisa, Soyapango');

-- Feria itinerante: no tiene dirección fija (varía cada vez), así que no
-- tiene sentido ofrecer delivery desde acá — solo pickup en la zona.
insert into locations (name, address, supports_delivery) values
  ('Feria Credisa Emprende', 'Colonia Ciudad Credisa, Soyapango', false);
