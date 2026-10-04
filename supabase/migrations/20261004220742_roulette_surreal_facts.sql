-- 30 datos nuevos para la ruleta. Los anteriores salen del sorteo
-- (siguen en la tabla por si alguien ya los descubrió).

do $$
declare
  cname text;
begin
  select con.conname into cname
  from pg_constraint con
  join pg_class rel on rel.oid = con.conrelid
  where rel.relname = 'surreal_facts'
    and con.contype = 'c'
    and pg_get_constraintdef(con.oid) ilike '%category%';

  if cname is not null then
    execute format('alter table surreal_facts drop constraint %I', cname);
  end if;
end $$;

alter table surreal_facts
  add constraint surreal_facts_category_check
  check (category in (
    'cafe', 'arte', 'psicologia', 'musica', 'historia', 'cine',
    'salvador', 'misterio', 'tecnologia', 'mente', 'universo', 'viajes', 'emprendimiento'
  ));

update surreal_facts
set sort_order = -1000 - sort_order
where sort_order >= 0
  and sort_order < 200;

insert into surreal_facts (category, title, body, sort_order) values
  ('cafe', 'El Pacamara tardó 34 años', $f$El Pacamara empezó en El Salvador en 1958, cuando el Instituto Salvadoreño para Investigaciones del Café cruzó Pacas con Maragogipe Rojo. Se liberó en 1980, pero el lanzamiento que pegó fue en 1992.

Del laboratorio a la taza pasaron unos 34 años.

¿Ya conocías la historia detrás del Pacamara?$f$, 201),
  ('cafe', 'El café fue el 80% de lo que salía del país', $f$Para 1890 el café llegó a ser hasta el 80% de las exportaciones de El Salvador. Entre 1870 y 1914, además, generó más de la mitad de los ingresos del gobierno.

No fue solo una bebida: movió la economía y la forma de vivir del país.

¿Te imaginabas que el café llegó a pesar tanto?$f$, 202),
  ('cafe', 'El grano no es un grano', $f$Lo que llamamos grano es la semilla que está dentro del fruto del cafeto. La cereza roja guarda esas semillas. Después del proceso y el tueste, terminan en la taza.

Tu café empieza como una fruta.

¿Lo habías pensado así?$f$, 203),
  ('musica', 'La nota La no siempre fue 440', $f$Hoy muchos afinan con La4 = 440 Hz. No siempre fue así. Francia fijó por ley 435 Hz en 1859, y el estándar internacional de 440 Hz se acordó en una conferencia de 1939.

Hasta la afinación tuvo política.

¿Sabías que la nota de referencia también se negoció?$f$, 204),
  ('musica', 'La primera grabación fue una canción de cuna', $f$Cuando Thomas Edison probó el fonógrafo en 1877, dijo “Mary Had a Little Lamb” y la máquina le devolvió la voz.

Ese registro es uno de los hitos de la grabación sonora.

¿Qué habrías grabado vos si fueras Edison?$f$, 205),
  ('musica', 'Una canción puede quedarse pegada de verdad', $f$Le dicen earworm: un pedazo de música que se reproduce solo en la cabeza. Suelen ser fragmentos cortos, familiares y repetitivos.

El cerebro insiste aunque vos ya pasaste a otra cosa.

¿Qué canción tenés pegada últimamente?$f$, 206),
  ('arte', 'Cuphead tiene más de 50,000 cuadros a mano', $f$Para verse como una caricatura de los años 30, Cuphead se dibujó y se entintó a mano. El estudio dice que el juego tiene más de 50,000 cuadros hechos sobre papel.

Un videojuego, dibujado cuadro por cuadro.

¿Cuántos dibujos creías que hacían falta?$f$, 207),
  ('arte', 'Los brazos de manguera también ahorraban trabajo', $f$En las caricaturas viejas, brazos y piernas parecían mangueras porque se doblaban sin articulaciones. No era solo estilo: el dibujo simple dejaba animar más rápido, cuando había pocos animadores y cada cuadro costaba.

La estética también era una forma de llegar.

¿Habías pensado que ese estilo servía para producir?$f$, 208),
  ('arte', 'Cuphead no “parece viejo”: está hecho como antes', $f$Los creadores no le pusieron un filtro antiguo. Dibujaron en papel, entintaron a mano, pintaron fondos en acuarela y animaron a 24 cuadros por segundo, como los estudios de los años 30.

Es una técnica vieja, repetida a propósito.

¿Te gustaría ver más cosas de Surreal con esa estética?$f$, 209),
  ('salvador', 'Joya de Cerén quedó bajo metros de ceniza', $f$Cuando el volcán Loma Caldera hizo erupción alrededor del año 600, Joya de Cerén quedó enterrada bajo unos 5 a 7 metros de ceniza.

El pueblo se congeló en el momento en que la gente se fue.

¿Has visitado Joya de Cerén?$f$, 210),
  ('salvador', 'Joya de Cerén apareció por accidente', $f$El sitio se descubrió en 1976. Una excavadora, armando silos para grano, dejó al aire una estructura de tierra.

No empezó un arqueólogo buscando una ciudad. Empezó una máquina cavando.

¿Te imaginás descubrir algo así sin buscarlo?$f$, 211),
  ('salvador', 'La ceniza guardó lo que el trópico suele borrar', $f$La ceniza conservó materiales que en este clima se pierden: herramientas, ollas con frijoles, esteras, restos de plantas, campos cultivados y objetos de culto.

Un día común, guardado por un volcán.

¿Qué objeto de ahora te gustaría que durara 1,500 años?$f$, 212),
  ('misterio', 'El Mary Celeste tenía comida para seis meses', $f$En 1872 encontraron el Mary Celeste navegando sin tripulación, cerca de las Azores. El barco estaba casi intacto y llevaba comida y agua para unos seis meses. El bote salvavidas no estaba. Las diez personas no aparecieron.

¿Abandonarías un barco que todavía parece aguantar?$f$, 213),
  ('misterio', 'Iban 1,701 barriles de alcohol', $f$El Mary Celeste llevaba 1,701 barriles de alcohol industrial. Nueve estaban vacíos. Después se pensó que el cargamento, el clima y el barco pudieron hacer que el capitán ordenara bajar.

Nadie pudo demostrar qué pasó.

¿Cuál creés que fue la razón?$f$, 214),
  ('misterio', 'Sherlock Holmes también se metió', $f$El caso se hizo tan famoso que Arthur Conan Doyle escribió en 1884 un relato inventado sobre el barco abandonado.

Esa ficción volvió la historia todavía más rara de lo que ya era.

¿Cuánto creés que las historias inventadas cambian lo que recordamos de un caso real?$f$, 215),
  ('tecnologia', 'El bug fue, literalmente, un insecto', $f$En 1947, en la computadora Harvard Mark II, encontraron una polilla atrapada en un relé. La pegaron en el cuaderno y anotaron que era el primer caso real de un bug encontrado.

La palabra ya existía para las fallas. El insecto le dio una escena.

¿Ya conocías la historia detrás de “debug”?$f$, 216),
  ('tecnologia', 'El primer disco duro pesaba más de una tonelada', $f$El IBM 350 RAMAC, de 1956, usaba 50 discos de 24 pulgadas. Guardaba unos 3.75 MB. La máquina medía más o menos 1.5 por 1.8 metros y pesaba más de una tonelada.

Hoy una memoria chiquita guarda miles de veces más.

¿Cuánto almacenamiento tenés en el teléfono?$f$, 217),
  ('tecnologia', 'Photoshop no se llamaba Photoshop', $f$En 1987 Thomas Knoll armó un programa llamado Display para trabajar imágenes. Adobe lo compró y en 1990 salió al público con otro nombre: Photoshop.

El programa nació antes que la marca.

¿Qué nombre le habrías puesto vos?$f$, 218),
  ('mente', 'El cerebro sigue oyendo mientras dormís', $f$Una canción puede seguir apareciendo sola después de apagarla. Hay estudios que relacionan esos earworms de antes de dormir con peor calidad de sueño.

Te acostás y la melodía no se baja.

¿Te ha pasado dormirte con una canción dando vueltas?$f$, 219),
  ('mente', 'El cerebro fabrica patrones', $f$Estamos hechos para encontrar formas rápido: caras, objetos, situaciones. Esa misma maña nos hace ver un rostro en una pared, una nube o una sombra.

No siempre hay alguien. A veces solo hay manchas.

¿En qué cosa rara has visto una cara?$f$, 220),
  ('mente', 'Una melodía puede entrar sin que la llames', $f$Una canción puede aparecer en la conciencia sin que decidas recordarla. No es solo “acordarte”: es una imagen musical que llega sola.

El recuerdo te busca a vos.

¿Qué canción te lleva de una a un momento?$f$, 221),
  ('universo', 'En Venus un día dura más que un año', $f$Venus tarda unos 243 días terrestres en dar una vuelta sobre sí, y unos 225 en darle la vuelta al Sol.

Un día venusiano dura más que un año venusiano.

¿Te gustaría vivir un día así?$f$, 222),
  ('universo', 'En Venus el Sol sale por el oeste', $f$Venus gira al revés de la Tierra y de casi todos los planetas. Si pudieras ver un amanecer desde el suelo, el Sol saldría por el oeste y se pondría por el este.

El cielo, del otro lado.

¿Te imaginás ese amanecer?$f$, 223),
  ('universo', 'Dicen que el espacio huele', $f$En el vacío no hay aire para oler. Aun así, astronautas describen un olor que queda en el traje después de una caminata: metal, ozono, pólvora, metal caliente.

El espacio no se huele allá. Se huele al volver.

¿A qué creías que olía?$f$, 224),
  ('viajes', 'La Antártida es un desierto', $f$Está cubierta de hielo y, aun así, llueve y nieva tan poco que se clasifica como desierto. Es el lugar más frío, seco y ventoso del planeta.

Desierto no siempre quiere decir arena.

¿La imaginabas así?$f$, 225),
  ('viajes', 'Hay seis meses sin sol directo', $f$Por la inclinación de la Tierra, en el invierno austral hay regiones de la Antártida que pasan cerca de seis meses sin luz solar directa. En verano pasa lo contrario: el día no se acaba.

Medio año de noche. Medio año de día.

¿Podrías vivir con ese reloj?$f$, 226),
  ('viajes', 'El hielo puede pasar de 4.8 kilómetros', $f$En algunas zonas la capa de hielo antártica llega a unos 4.8 kilómetros de espesor. Debajo hay un continente entero: montañas, valles y lagos que no vemos.

Un mundo tapado.

¿Qué creés que aparecería si se quitara todo ese hielo?$f$, 227),
  ('emprendimiento', 'La primera cámara digital salió de Kodak', $f$En 1975 el ingeniero Stephen Sasson armó en Kodak un prototipo de cámara digital con un sensor CCD. Era enorme al lado de las de ahora, y fue uno de los primeros pasos de la foto digital.

La inventó la misma casa que vivía del rollo.

¿Quién creías que la había inventado?$f$, 228),
  ('emprendimiento', 'Ese disco duro guardaba menos que una foto', $f$El primer disco duro comercial de IBM cabía en unos pocos megabytes. Una foto de teléfono, hoy, puede ocupar más que toda esa máquina de más de una tonelada.

Lo que antes era un cuarto, ahora entra en el bolsillo.

¿Cuánto pesa tu teléfono y cuánto guarda?$f$, 229),
  ('emprendimiento', 'Photoshop empezó por curiosidad', $f$Thomas Knoll hacía un programa de imágenes mientras estudiaba el doctorado. Su hermano John, que trabajaba en efectos visuales, le vio futuro y ayudó a llevarlo más lejos.

Ese proyecto personal terminó siendo Photoshop.

¿Cuántas cosas grandes empiezan porque alguien estaba probando?$f$, 230)
on conflict (title) do update
set category = excluded.category,
    body = excluded.body,
    sort_order = excluded.sort_order;
