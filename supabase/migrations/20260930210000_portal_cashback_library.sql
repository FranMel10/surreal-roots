-- Cashback base 1%. Premios de feria/prueba apagados. 10 datos de biblioteca.
update cashback_rules
set rate_percent = 1.00
where name = 'Base' and active = true;

update rewards
set is_active = false
where is_active = true
  and (
    title ilike '%café gratis%'
    or title ilike '%cafe gratis%'
    or title ilike '%prueba%'
    or title ilike '%feria%'
  );

insert into surreal_facts (category, title, body, sort_order) values
  ('historia', 'La era de Acuario', 'En la New Age se dice que Acuario trae redes, intuición y comunidades. Una cafetería es eso en miniatura: extraños que coinciden alrededor de una taza.', 100),
  ('historia', 'Sincronicidad en la barra', 'Jung llamó sincronicidad a las coincidencias que significan. Pedir el mismo café que el de al lado, sin hablarse, es un pequeño milagro cotidiano.', 101),
  ('psicologia', 'El efecto Zeigarnik', 'Recordamos mejor lo incompleto. Por eso una taza a medio tomar pide volver: el cerebro odia el ritual a medias.', 102),
  ('psicologia', 'El tercer ojo no es un adorno', 'En psicología transpersonal, “ver hacia adentro” es atención. El gato de tres ojos de Surreal Roots es un recordatorio: hay un sentido extra para el sabor y para vos.', 103),
  ('arte', 'Automatismo a 90 °C', 'Los surrealistas escribían sin censura. El pour-over es lo mismo con agua: dejás que el grano hable sin forzar el dibujo.', 104),
  ('arte', 'La silla-raíz', 'Sentarse en un tocón no es mueble: es volver al árbol. El arte surreal junta lo doméstico con lo salvaje, como esta marca.', 105),
  ('arte', 'El manifiesto de 1924', 'André Breton definió el surrealismo como dictado del pensamiento sin control de la razón. Un espresso corto es casi eso: directo, sin explicación.', 106),
  ('arte', 'Cadáver exquisito', 'Varias manos dibujan sin ver el resto. Un blend de fincas es el mismo juego: Apaneca, Ahuachapán y el tostador firman juntos sin anularse.', 107),
  ('psicologia', 'El café y los sufís', 'En Yemen el café acompañó vigilias místicas. Beber despierto era una forma de rezo. La taza todavía pide presencia.', 108),
  ('psicologia', 'Ofrenda y taza', 'En varias religiones se ofrece comida a lo invisible. Servir café a alguien es una ofrenda menor: calor, tiempo y atención.', 109)
on conflict (title) do nothing;
