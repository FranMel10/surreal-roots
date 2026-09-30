-- Ya no hay pickup en la feria itinerante: solo Fernando's Cakes y Súper Tienda Credisa.
update locations
set is_active = false
where name ilike '%Feria Credisa Emprende%';
