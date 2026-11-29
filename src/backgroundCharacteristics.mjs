const TABLES = {
  acolyte: {
    personality: ['Interpreto los hechos cotidianos como señales de algo mayor.','He memorizado plegarias y relatos para cualquier ocasión.','Ayudo antes de preguntar quién lo merece.','Me cuesta confiar en quienes no comparten mis ritos.','Encuentro calma en los hábitos y ceremonias.','Hablo con solemnidad incluso en situaciones triviales.','Tengo curiosidad por las creencias ajenas.','Oculto mis dudas detrás de una fe firme.'],
    ideals: [['Tradición','Lawful'],['Compasión','Good'],['Cambio','Chaotic'],['Poder','Evil'],['Equilibrio','Neutral'],['Servicio','Any']],
    bonds: ['Protegeré el santuario donde fui formado.','Debo mi vida a quien me acogió en la fe.','Busco recuperar una reliquia sagrada.','Mi comunidad espera que cumpla una promesa.','Un texto antiguo guarda la respuesta que necesito.','Quiero honrar la memoria de un mentor.'],
    flaws: ['Juzgo con dureza a quienes viven sin fe.','Me aferro a una interpretación aunque haya pruebas en contra.','Confío demasiado en las autoridades religiosas.','Me cuesta admitir que estoy equivocado.','Arriesgo demasiado por una causa sagrada.','Guardo un secreto que podría desacreditarme.']
  },
  guild: {
    personality: ['Siempre busco cómo mejorar un objeto o procedimiento.','Me enorgullece la calidad de mi trabajo.','Disfruto negociar y encontrar acuerdos.','Soy paciente con aprendices, pero exigente con colegas.','Reconozco el trabajo bien hecho a primera vista.','Conservo herramientas incluso cuando ya no sirven.','Prefiero soluciones prácticas a grandes discursos.','Me cuesta dejar un encargo a medias.'],
    ideals: [['Comunidad','Lawful'],['Generosidad','Good'],['Libertad','Chaotic'],['Ambición','Evil'],['Equilibrio','Neutral'],['Excelencia','Any']],
    bonds: ['Mi gremio me dio una oportunidad cuando nadie más lo hizo.','Quiero levantar un taller propio.','Una deuda amenaza el futuro de mi negocio.','Mi maestro me confió una técnica que debo preservar.','Defenderé el buen nombre de mi oficio.','Un antiguo socio me traicionó y aún busco respuestas.'],
    flaws: ['No sé cuándo dejar de trabajar.','Me obsesiono con el dinero y las cuentas.','Desprecio a quien no domina un oficio.','Acepto encargos que superan mis posibilidades.','Me cuesta reconocer el mérito de otros.','Arriesgo mi reputación por una buena ganancia.']
  },
  charlatan: {
    personality: ['Tengo una respuesta ingeniosa para casi todo.','Cambio de acento y modales según la compañía.','Me encanta descubrir qué desea oír cada persona.','Nunca revelo toda la verdad de inmediato.','Convierto los errores en parte del espectáculo.','Observo a todos buscando una oportunidad.','Disfruto más del engaño que de su recompensa.','Puedo sostener una mentira durante años.'],
    ideals: [['Justicia','Lawful'],['Caridad','Good'],['Independencia','Chaotic'],['Ganancia','Evil'],['Identidad','Neutral'],['Oportunidad','Any']],
    bonds: ['Alguien descubrió mi mayor engaño y me guarda rencor.','Debo dinero a una persona peligrosa.','Una identidad falsa se ha convertido en mi vida.','Protejo a quien me enseñó el oficio.','Quiero reparar el daño causado a una víctima.','Conservo una prueba que puede hundir a un poderoso.'],
    flaws: ['No puedo resistirme a una apuesta o desafío.','Miento incluso cuando decir la verdad sería más fácil.','Subestimo a quienes parecen ingenuos.','Me cuesta abandonar una identidad inventada.','Busco siempre sacar ventaja.','Mi orgullo me impide aceptar una derrota.']
  },
  criminal: {
    personality: ['Tengo siempre presente una posible salida.','Prefiero observar antes de intervenir.','Me siento más cómodo en compañía de gente peligrosa.','No olvido un favor ni una ofensa.','Hablo poco de mi pasado.','Me atraen los riesgos que otros evitan.','Sé detectar cuándo alguien oculta algo.','Protejo a los míos aunque no lo merezcan.'],
    ideals: [['Honor entre compañeros','Lawful'],['Redención','Good'],['Libertad','Chaotic'],['Poder','Evil'],['Supervivencia','Neutral'],['Riqueza','Any']],
    bonds: ['Una antigua banda sigue siendo mi familia.','Alguien inocente pagó por uno de mis delitos.','Guardo el botín de un golpe que salió mal.','Un contacto conoce mi verdadera identidad.','Debo saldar una deuda con el mundo criminal.','Quiero sacar a un ser querido de esa vida.'],
    flaws: ['Espero traición incluso de mis aliados.','La codicia suele imponerse a mi prudencia.','Me cuesta abandonar viejas costumbres.','Reacciono con violencia cuando me siento acorralado.','No puedo evitar apropiarme de cosas valiosas.','Creo que siempre puedo escapar de las consecuencias.']
  },
  entertainer: {
    personality: ['Disfruto ser el centro de atención.','Convierto cualquier contratiempo en una anécdota.','Practico mi arte incluso cuando nadie mira.','Me esfuerzo por levantar el ánimo de los demás.','Soy competitivo con otros artistas.','Recuerdo los rostros de quienes me aplauden.','Me atraen los escenarios y las multitudes.','Me tomo las críticas demasiado a pecho.'],
    ideals: [['Inspiración','Good'],['Belleza','Any'],['Expresión','Chaotic'],['Prestigio','Evil'],['Disciplina','Lawful'],['Autenticidad','Neutral']],
    bonds: ['Un antiguo compañero y yo compartimos una promesa.','Quiero encontrar al público que nunca pude alcanzar.','Mi instrumento o vestuario tiene un valor sentimental.','Una persona creyó en mí cuando nadie lo hacía.','Debo una actuación a una comunidad que me ayudó.','Busco a quien arruinó mi primera compañía.'],
    flaws: ['Necesito la aprobación del público.','Exagero mis logros para impresionar.','Abandono responsabilidades por una oportunidad artística.','Me cuesta aceptar que alguien destaque más que yo.','Confundo la sinceridad con la falta de tacto.','Me aferro a una vieja rivalidad.']
  },
  folkhero: {
    personality: ['Me preocupo por quienes no pueden defenderse.','Prefiero hablar con gente común que con nobles.','Me incomoda recibir elogios.','Siempre tengo una historia de mi hogar.','Confío en la ayuda mutua.','Desconfío de las promesas de los poderosos.','Me lanzo a resolver problemas sin pensarlo mucho.','Intento que nadie quede atrás.'],
    ideals: [['Respeto a la comunidad','Good'],['Destino','Any'],['Justicia','Lawful'],['Rebelión','Chaotic'],['Fuerza','Evil'],['Sencillez','Neutral']],
    bonds: ['Mi pueblo espera que regrese algún día.','Una familia me protegió y nunca lo olvidaré.','Conservo un símbolo del día en que me hice conocido.','Debo detener a quien oprime mi región.','Mi hogar necesita recursos que no puedo conseguir allí.','Un compañero arriesgó todo para ayudarme.'],
    flaws: ['Creo que puedo resolverlo todo por mi cuenta.','Me cuesta obedecer incluso órdenes razonables.','Confío demasiado rápido en la gente.','No sé cuándo una causa está perdida.','Me enorgullezco de mi fama local.','Pongo a otros en peligro por actuar impulsivamente.']
  },
  soldier: {
    personality: ['Mantengo la calma cuando otros entran en pánico.','Sigo rutinas incluso durante el descanso.','Recuerdo nombres, rangos y viejas campañas.','Me cuesta confiar en quien no cumple su palabra.','Protejo a quienes sirven a mi lado.','Busco una posición ventajosa al entrar en una sala.','Hablo con franqueza y sin adornos.','Me incomoda no tener una tarea concreta.'],
    ideals: [['Responsabilidad','Lawful'],['Compañerismo','Good'],['Independencia','Chaotic'],['Dominio','Evil'],['Paz','Neutral'],['Victoria','Any']],
    bonds: ['No abandonaré a quienes lucharon conmigo.','Una derrota pasada aún exige reparación.','Mi antiguo comandante conoce mi mayor secreto.','Llevo un recuerdo de alguien que no volvió.','Quiero proteger el lugar donde fui reclutado.','Una orden injusta marcó mi vida.'],
    flaws: ['Obedezco órdenes aunque debería cuestionarlas.','Busco pelea cuando me siento inútil.','Me cuesta adaptarme a la vida civil.','Culpo a otros por mis errores.','No sé retirarme de una situación perdida.','Confundo disciplina con rigidez.']
  },
  outlander: {
    personality: ['Me siento más seguro bajo el cielo abierto.','Aprendo las costumbres de cada lugar que visito.','Confío en mis sentidos antes que en rumores.','Recojo objetos curiosos de mis viajes.','Prefiero la compañía de animales a la de extraños.','Me cuesta permanecer mucho tiempo en un mismo sitio.','Conozco historias sobre lugares remotos.','Ayudo a viajeros aunque apenas los conozca.'],
    ideals: [['Cambio','Chaotic'],['Protección','Good'],['Naturaleza','Neutral'],['Dominio','Evil'],['Hospitalidad','Lawful'],['Libertad','Any']],
    bonds: ['Busco el camino de regreso a mi tierra.','Una persona desapareció durante un viaje conmigo.','Protejo un paraje que pocos conocen.','Una comunidad me dio refugio y debo corresponder.','Llevo un mapa incompleto que heredé.','Quiero descubrir qué ocurrió con mi familia.'],
    flaws: ['Desconfío de la vida en ciudades.','Me arriesgo para demostrar que conozco el terreno.','No entiendo bien las normas sociales.','Me cuesta pedir ayuda.','Me distraigo con cualquier lugar desconocido.','Creo que la naturaleza siempre ofrece una salida.']
  },
  hermit: {
    personality: ['Prefiero escuchar antes que hablar.','Encuentro patrones donde otros solo ven coincidencias.','Me cuesta explicar mis ideas a los demás.','Disfruto de tareas solitarias y repetitivas.','Observo a las personas con curiosidad distante.','Tengo hábitos extraños adquiridos durante mi aislamiento.','Me sorprenden los cambios del mundo.','Busco significado en los detalles pequeños.'],
    ideals: [['Conocimiento','Any'],['Retiro','Neutral'],['Compasión','Good'],['Orden','Lawful'],['Revelación','Chaotic'],['Poder','Evil']],
    bonds: ['Una revelación me obliga a volver al mundo.','Protejo el lugar donde viví en soledad.','Alguien me enseñó a sobrevivir durante mi retiro.','Debo compartir un descubrimiento peligroso.','Mi aislamiento fue causado por una pérdida.','Busco a quien pueda comprender mi hallazgo.'],
    flaws: ['Olvido que otras personas no saben lo que yo sé.','Me aferro a conclusiones difíciles de demostrar.','Evito los conflictos hasta que es demasiado tarde.','Me cuesta confiar en desconocidos.','Mi curiosidad puede poner a todos en peligro.','No sé cuándo dejar de investigar.']
  },
  noble: {
    personality: ['Conozco las formalidades y espero que se respeten.','Me esfuerzo por recordar el nombre de cada persona.','Estoy acostumbrado a que me escuchen.','Disfruto debatir sobre historia y linajes.','Me preocupa la impresión que causo.','Trato de actuar con dignidad incluso bajo presión.','Me gusta organizar reuniones y celebraciones.','Cuestiono en privado las tradiciones de mi familia.'],
    ideals: [['Deber','Lawful'],['Responsabilidad','Good'],['Cambio','Chaotic'],['Poder','Evil'],['Legado','Neutral'],['Familia','Any']],
    bonds: ['Debo proteger el nombre de mi familia.','Una persona de origen humilde me enseñó una lección decisiva.','Mi título depende de resolver una disputa.','Quiero recuperar una propiedad perdida.','Un pariente espera que cumpla un compromiso.','Mi lealtad pertenece a alguien más que a mi casa.'],
    flaws: ['Creo que las reglas no siempre se aplican a mí.','Me cuesta aceptar consejos de gente humilde.','Temo perder mi posición social.','Uso mi influencia para evitar consecuencias.','Juzgo a las personas por su linaje.','Mi orgullo convierte desacuerdos en enemistades.']
  },
  sage: {
    personality: ['Hago preguntas incluso cuando no es el momento adecuado.','Colecciono datos curiosos y anécdotas.','Prefiero una explicación precisa a una respuesta rápida.','Me entusiasma compartir lo que descubro.','Anoto ideas que quizá nunca utilice.','Puedo perder la noción del tiempo investigando.','Respeto a quienes cuestionan mis conclusiones.','Me irrita la información imprecisa.'],
    ideals: [['Conocimiento','Neutral'],['Verdad','Good'],['Progreso','Chaotic'],['Secretos','Evil'],['Método','Lawful'],['Aprendizaje','Any']],
    bonds: ['Busco resolver una pregunta que obsesionó a mi mentor.','Una biblioteca o academia me dio refugio.','Protejo un manuscrito único.','Quiero demostrar que una teoría desacreditada es cierta.','Un colega desapareció mientras investigábamos.','Mi descubrimiento puede cambiar la vida de mi comunidad.'],
    flaws: ['Revelo información sin medir sus consecuencias.','Creo que la lógica siempre debe imponerse.','Me cuesta aceptar que no sé algo.','Descuido mis necesidades por investigar.','Trato a las personas como casos de estudio.','Persigo respuestas aunque el precio sea demasiado alto.']
  },
  sailor: {
    personality: ['Me adapto con rapidez a los cambios del tiempo.','Uso expresiones marineras incluso en tierra firme.','Confío en la experiencia más que en los títulos.','Me gusta conocer puertos y sus historias.','Trabajo bien en equipo cuando hay peligro.','Desconfío de las aguas demasiado tranquilas.','Tengo buen ojo para detectar tormentas.','Me siento inquieto lejos del mar.'],
    ideals: [['Compañerismo','Good'],['Libertad','Chaotic'],['Disciplina','Lawful'],['Riqueza','Evil'],['Horizonte','Neutral'],['Exploración','Any']],
    bonds: ['Mi antigua tripulación sigue siendo mi familia.','Un barco perdido guarda algo que debo recuperar.','Un capitán me salvó y le debo la vida.','Quiero encontrar una ruta que nadie haya recorrido.','Una deuda en un puerto amenaza a alguien querido.','Conservo un objeto de una travesía inolvidable.'],
    flaws: ['Me cuesta permanecer en tierra.','Busco riesgos por aburrimiento.','Bebo o apuesto más de lo que debería.','No perdono una traición entre compañeros.','Creo que puedo leer el mar mejor que nadie.','Me meto en disputas portuarias que no me incumben.']
  },
  urchin: {
    personality: ['Conozco atajos y escondites en los lugares que visito.','Guardo comida y objetos útiles por costumbre.','Me fijo primero en las manos de la gente.','Me cuesta dormir bajo techo.','Comparto lo poco que tengo con quien lo necesita.','Aprendí a pasar desapercibido.','Desconfío de los regalos demasiado generosos.','Me entusiasman las pequeñas comodidades.'],
    ideals: [['Ayuda mutua','Good'],['Independencia','Chaotic'],['Oportunidad','Neutral'],['Control','Evil'],['Comunidad','Lawful'],['Cambio','Any']],
    bonds: ['Quiero encontrar a alguien que desapareció de las calles.','Una persona me dio mi primera oportunidad.','Protejo el refugio donde crecí.','Aún conservo algo que robé para sobrevivir.','Quiero que ningún niño pase por lo que yo pasé.','Una vieja amistad espera que vuelva.'],
    flaws: ['Tomo cosas que no me pertenecen.','Huyo cuando la situación se vuelve peligrosa.','Me cuesta aceptar ayuda sin sospechar.','Guardo rencor durante demasiado tiempo.','Me arriesgo por recompensas pequeñas.','No sé cómo comportarme en ambientes acomodados.']
  }
};

const BACKGROUND_TABLE = {
  'Acólito':'acolyte','Artesano':'guild','Comerciante':'guild','Charlatán':'charlatan','Criminal':'criminal',
  'Animador':'entertainer','Campesino':'folkhero','Guardia':'soldier','Soldado':'soldier','Guía':'outlander',
  'Ermitaño':'hermit','Noble':'noble','Erudito':'sage','Escriba':'sage','Marinero':'sailor','Vagabundo':'urchin'
};

const ALIGNMENT_TAGS = {
  'Legal bueno':['Lawful','Good'],'Neutral bueno':['Good'],'Caótico bueno':['Chaotic','Good'],
  'Legal neutral':['Lawful'],'Neutral':['Neutral'],'Caótico neutral':['Chaotic'],
  'Legal malvado':['Lawful','Evil'],'Neutral malvado':['Evil'],'Caótico malvado':['Chaotic','Evil']
};

export function getBackgroundCharacteristics(background, alignment, random = Math.random) {
  const table = TABLES[BACKGROUND_TABLE[background]];
  if (!table) return null;
  const tags = ALIGNMENT_TAGS[alignment] || [];
  const pick = values => values[Math.min(values.length - 1, Math.floor(random() * values.length))];
  const personality = [...table.personality];
  const first = pick(personality);
  const remaining = personality.filter(value => value !== first);
  const second = pick(remaining);
  const ideals = table.ideals.filter(([, tag]) => tags.includes(tag));
  if (!ideals.length) return null;
  return {
    personality: first + '\n' + second,
    ideals: pick(ideals)[0],
    bonds: pick(table.bonds),
    flaws: pick(table.flaws)
  };
}

export { BACKGROUND_TABLE, ALIGNMENT_TAGS, TABLES };
