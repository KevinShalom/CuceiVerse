export type PlatformGuide = {
  id: string;
  title: string;
  content: string;
  path?: string;
  aliases: string[];
};

/** Guias escritas a partir de las pantallas reales de la plataforma. */
export const PLATFORM_GUIDES: PlatformGuide[] = [
  {
    id: 'que-es',
    title: 'Qué es CuceiVerse',
    content:
      'CuceiVerse es una plataforma estudiantil para CUCEI, creada por estudiantes de CUCEI como su Proyecto Modular. Reúne en un solo lugar el mapa interactivo del campus con rutas, la oferta académica, el horario, la guía de trámites, el Perfil RPG con el avance de carrera y un avatar estilo Habbo. Se puede usar desde el menú superior, que lleva a Mapa, Oferta Académica, Horario, Trámites, Perfil RPG y Habbo Avatar.',
    aliases: [
      'para que sirve',
      'que puedo hacer aqui',
      'que modulos tiene',
      'de que trata la plataforma',
      'quien hizo cuceiverse',
      'quien lo creo',
    ],
  },
  {
    id: 'asistente',
    title: 'Qué puede hacer el asistente',
    content:
      'El asistente de CuceiVerse traza rutas en el mapa, consulta el horario, el promedio, los créditos y las materias del alumno, busca en la oferta académica por materia, profesor o edificio, y explica trámites con su costo, tiempo, lugar y requisitos. También responde dudas sobre cómo usar la plataforma. No puede hacer trámites, pagar, inscribir materias ni cambiar datos en SIIAU.',
    aliases: ['en que me ayudas', 'que sabes hacer', 'eres una ia', 'ayuda'],
  },
  {
    id: 'iniciar-sesion',
    title: 'Iniciar sesión',
    content:
      'Para entrar a CuceiVerse se usan el código de estudiante y el NIP de SIIAU en la pantalla de inicio de sesión. No hay que crear una cuenta aparte. Si el NIP no funciona, hay que verificar primero que funcione en SIIAU, porque CuceiVerse valida los datos ahí. CuceiVerse no puede recuperar ni cambiar el NIP.',
    aliases: [
      'no puedo entrar',
      'olvide mi nip',
      'contraseña',
      'registrarme crear cuenta',
      'login',
    ],
  },
  {
    id: 'cerrar-sesion',
    title: 'Cerrar sesión',
    content:
      'Para cerrar sesión hay que tocar el avatar en la esquina superior derecha, elegir "Cerrar sesión" en el menú que se abre y confirmar.',
    aliases: [
      'como cierro sesion',
      'salir de mi cuenta',
      'desconectarme',
      'logout',
    ],
  },
  {
    id: 'privacidad',
    title: 'Privacidad y datos del alumno',
    content:
      'CuceiVerse usa el código y el NIP para consultar SIIAU. El NIP no se guarda en texto plano, solo un hash (una huella que permite validar el acceso). Lo que se guarda es una copia de la información académica: perfil, promedio, créditos, materias y horario. El asistente trabaja de forma local con esos datos y no los envía a ningún proveedor externo de inteligencia artificial.',
    aliases: [
      'mis datos estan seguros',
      'guardan mi nip',
      'seguridad',
      'quien ve mi informacion',
    ],
  },
  {
    id: 'mapa',
    title: 'Usar el mapa y trazar rutas',
    content:
      'En la sección Mapa se elige un origen y un destino y se presiona "Trazar ruta". El mapa muestra el camino y la distancia aproximada, y el botón "Detener" termina la ruta. En "Vista del mapa" se pueden mostrar u ocultar edificios y módulos, servicios, vías y vegetación. También se le puede pedir la ruta al asistente, por ejemplo "llévame a Control Escolar".',
    path: '/home',
    aliases: [
      'donde hay una cafeteria',
      'donde hay baños',
      'como uso el mapa',
      'como trazo una ruta',
      'quitar la ruta',
      'ocultar arboles del mapa',
    ],
  },
  {
    id: 'oferta',
    title: 'Buscar en la Oferta Académica',
    content:
      'En Oferta Académica se busca por materia, profesor, NRC o modalidad (virtual o presencial). Cada resultado muestra la clave, los días, el horario, el edificio, el aula y el profesor. Arriba se ve de qué calendario es la oferta y hay un botón para volver a descargar la más reciente de SIIAU. Desde ahí solo se consulta: la inscripción de materias se hace en SIIAU.',
    path: '/subjects',
    aliases: [
      'como busco una materia',
      'actualizar oferta',
      'inscribir registrar materias',
      'cupos',
    ],
  },
  {
    id: 'horario',
    title: 'Ver el horario',
    content:
      'La sección Horario muestra las clases inscritas del alumno según SIIAU. El horario se arma con los datos de la Oferta Académica. Si sale vacío, hay que esperar unos segundos a que termine la sincronización con SIIAU. Si sigue sin aparecer, hay que cerrar sesión y volver a entrar.',
    path: '/schedule',
    aliases: [
      'por que no carga mi horario',
      'mi horario sale vacio',
      'no aparecen mis clases',
    ],
  },
  {
    id: 'perfil-rpg',
    title: 'Perfil RPG',
    content:
      'El Perfil RPG es un panel gamificado del progreso académico: muestra el avance de carrera, los créditos adquiridos y faltantes, y las materias como habilidades por nivel. La información sale del kardex de SIIAU. Si los datos no están al día, se usa el botón "Sincronizar ahora" de esa misma pantalla.',
    path: '/profile-hud',
    aliases: [
      'que significa el xp',
      'que es el perfil rpg',
      'xp niveles habilidades',
      'actualizar mis datos',
      'mi promedio esta mal',
    ],
  },
  {
    id: 'avatar',
    title: 'Personalizar el avatar',
    content:
      'En la sección Habbo Avatar se elige el género, las piezas y los colores, y se presiona "Guardar Avatar". El avatar guardado aparece en el menú de usuario de la esquina superior derecha.',
    path: '/avatars',
    aliases: [
      'cambiar mi avatar',
      'cambiar ropa pelo del monito',
      'foto de perfil',
    ],
  },
  {
    id: 'tramites',
    title: 'Usar la guía de Trámites',
    content:
      'La sección Trámites es un buscador de trámites escolares con su costo, tiempo de respuesta, lugar y requisitos. Es una guía informativa: los trámites se hacen en SIATSE, en SIIAU o en la ventanilla correspondiente. No es necesario presentar el pago físico.',
    path: '/tramites',
    aliases: [
      'que es siatse',
      'como me titulo',
      'tramite de titulacion',
      'donde veo los tramites',
      'puedo pagar aqui',
      'que tramites hay',
    ],
  },
  {
    id: 'no-disponible',
    title: 'Funciones que no existen en CuceiVerse',
    content:
      'CuceiVerse es una página web y no tiene aplicación para Android ni iPhone. Tampoco tiene lista de amigos, chat entre alumnos, grupos de estudio, notificaciones, pagos en línea, tareas ni inscripción de materias.',
    aliases: [
      'tienen app para android o iphone',
      'agregar un amigo',
      'mandar mensaje a otro alumno',
      'subir tareas',
      'grupos de estudio',
    ],
  },
  {
    id: 'sin-informacion',
    title: 'Temas sobre los que CuceiVerse no tiene información',
    content:
      'CuceiVerse no tiene información sobre la credencial de estudiante, convocatorias de becas, servicio social ni prácticas profesionales. Para esos temas hay que consultar los canales oficiales de CUCEI o preguntar en Control Escolar.',
    aliases: [
      'perdi mi credencial',
      'reponer credencial',
      'convocatoria de beca',
      'servicio social',
      'practicas profesionales',
    ],
  },
];
