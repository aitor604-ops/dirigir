import type { PartyLevel, TrapRecord, TrapState, TrapTier } from '../types';

export const TIERS: TrapTier[] = ['setback', 'dangerous', 'deadly'];
export const TIER_CD = [11, 14, 18];
export const TIER_ATK = [4, 7, 10];
export const DICE: Record<PartyLevel, [string, string, string]> = {
  '1-4': ['1d10', '2d10', '4d10'],
  '5-10': ['2d10', '4d10', '10d10'],
  '11-16': ['4d10', '10d10', '18d10'],
  '17-20': ['10d10', '18d10', '24d10'],
};
export const DEFAULT_T = 'Salvación de Destreza CD {S}. Fallo: {D} de daño; éxito: la mitad.';

export interface TrapPreset {
  k: string;
  n: string;
  tier?: TrapTier;
  trigger?: string;
  effect?: string;
  dmgT?: string;
  detect?: string;
  avoid?: string;
  tell?: string;
}

export const PRESETS: TrapPreset[] = [
  { k: 'custom', n: 'Personalizada (vacía)' },
  {
    k: 'dardos',
    n: 'Dardos envenenados',
    tier: 'dangerous',
    trigger: 'Pisar una losa de presión oculta en el suelo, o tirar de un hilo.',
    effect:
      'Pequeños orificios en la pared disparan una ráfaga de dardos contra la criatura que pisa la casilla y las contiguas. El veneno de los dardos causa daño extra y puede dejarla envenenada.',
    dmgT:
      'Ataque a distancia +{A} contra cada criatura afectada. Impacto: 1d4 perforante + {D} de veneno. Salvación de Constitución CD {S}: mitad del veneno; si falla, además queda envenenada 1 hora.',
    detect:
      'Percepción: ver los orificios diminutos en la pared o el polvo distinto sobre la losa. Investigación: notar que la losa se hunde un poco al apoyar peso.',
    avoid:
      'Saltar o rodear la losa. Tapar los orificios con tela, cera o láminas de metal. Herramientas de ladrón para trabar la losa. Lanzar un objeto pesado desde lejos para gastar los dardos.',
    tell: 'Una losa algo más clara que el resto del suelo y, en la pared, agujeros del tamaño de un dedo.',
  },
  {
    k: 'foso',
    n: 'Foso oculto con púas',
    tier: 'dangerous',
    trigger: 'Pisar la cubierta falsa que tapa el foso.',
    effect:
      'La cubierta cede y la criatura cae al foso de 10 a 20 pies de profundidad. Si tiene púas en el fondo, el daño aumenta.',
    dmgT:
      'Salvación de Destreza CD {S} para agarrarse al borde y no caer. Caída: 1d6 contundente por cada 10 pies. Con púas: además {D} perforante.',
    detect:
      'Percepción: junturas del suelo, polvo distinto o sonido hueco al golpear. Investigación: notar que las losas no encajan bien.',
    avoid:
      'Sondear el suelo con una pértiga de 10 pies. Saltar el tramo (Atletismo). Cruzar con tablas, cuerda y clavos. Si ya cayó, trepar con Atletismo o ayuda de cuerda.',
    tell: 'Piedras ligeramente más oscuras en un tramo del pasillo y un eco hueco al caminar.',
  },
  {
    k: 'bola',
    n: 'Bola de piedra rodante',
    tier: 'dangerous',
    trigger: 'Pisar una losa de presión o romper un hilo tenso en el pasillo.',
    effect:
      'Una esfera de piedra de 10 pies de diámetro rueda por el pasillo hacia el grupo a unos 60 pies por asalto, y aplasta a quien se cruce en su camino.',
    dmgT:
      'Salvación de Destreza CD {S}. Fallo: {D} contundente y derribado. Éxito: mitad del daño y no cae.',
    detect:
      'Percepción: surcos en el suelo y el techo, o un hilo muy tenso. Investigación: una pared del fondo con forma de nicho.',
    avoid:
      'Esconderse en un hueco lateral o nicho. Saltar sobre ella (Acrobacias o Atletismo, CD alta). Cortar el hilo con Herramientas de ladrón. Bloquear el pasillo con una cuña o una puerta.',
    tell: 'Un pasillo en ligera pendiente con muescas en las paredes y una bóveda de roca al fondo.',
  },
  {
    k: 'aguja',
    n: 'Aguja envenenada en cerradura',
    tier: 'setback',
    trigger: 'Abrir el cofre o la puerta sin usar la llave correcta.',
    effect:
      'Un muelle saca una aguja envenenada de la cerradura que pincha la mano de quien la fuerza.',
    dmgT:
      'Salvación de Constitución CD {S}. Fallo: 1d4 perforante + {D} de veneno y envenenado 1 hora. Éxito: solo el pinchazo.',
    detect:
      'Percepción o Investigación examinando la cerradura: un orificio diminuto, un residuo oscuro o un rasguño reciente.',
    avoid:
      'Herramientas de ladrón para desarmar el mecanismo antes de forzar la cerradura. Usar la llave. Abrir con guantes gruesos o con una herramienta a distancia.',
    tell: 'La cerradura tiene un rasguño y una mancha oscura junto a la ranura.',
  },
  {
    k: 'gas',
    n: 'Gas venenoso',
    tier: 'dangerous',
    trigger: 'Abrir la puerta o el cofre, o cruzar el umbral de la sala.',
    effect:
      'La estancia se llena de gas. Las puertas pueden cerrarse y obligar a forzarlas para salir.',
    dmgT:
      'Salvación de Constitución CD {S} al comenzar cada turno dentro del gas. Fallo: {D} de veneno y envenenado. Éxito: mitad.',
    detect:
      'Percepción: olor dulce o amargo, rejillas en el techo. Medicina o Naturaleza: identificar el gas.',
    avoid:
      'Contener la respiración (1 minuto + modificador de Constitución, mínimo 30 segundos). Abrir una salida de ventilación. Salir de la sala cuanto antes. Neutralizar con conjuros adecuados.',
    tell: 'Un olor suave y raro en el aire y rejillas en lo alto de la pared.',
  },
  {
    k: 'runa',
    n: 'Runa explosiva',
    tier: 'dangerous',
    trigger: 'Pisar, tocar o leer una runa mágica grabada.',
    effect:
      'La runa estalla en energía (fuego, frío, relámpago o ácido) en un radio de 20 pies, unas 4 casillas.',
    dmgT: 'Salvación de Destreza CD {S}. Fallo: {D} de daño elemental. Éxito: mitad.',
    detect:
      'Arcano o Percepción: notar la runa tenue. Detectar magia: muestra un aura de abjuración sobre ella.',
    avoid:
      'Disipar magia. Borrar o cubrir la runa sin tocarla. Arcano para desactivarla. Saltarla o usar una pértiga larga para evitar pisarla.',
    tell: 'Un símbolo grabado en el suelo que parpadea apenas cuando le da la luz.',
  },
  {
    k: 'red',
    n: 'Red cazadora',
    tier: 'setback',
    trigger: 'Romper un hilo casi invisible a la altura del tobillo.',
    effect:
      'Una red cae del techo sobre una zona de 10 por 10 pies (2 por 2 casillas) y deja apresadas a las criaturas. Suele anunciar una emboscada.',
    dmgT:
      'Salvación de Destreza CD {S} para esquivarla. Fallo: apresado. Para liberarse: Fuerza (Atletismo) CD {S} o cortar la red (CA 10, 5 de daño cortante). No causa daño directo.',
    detect: 'Percepción: hilos finos a ras de suelo o bultos de red en el techo.',
    avoid:
      'Cortar el hilo sin tirar de él. Agacharse y pasar por debajo con Acrobacias. Lanzar un objeto para activarla desde lejos.',
    tell: 'Hilos casi invisibles tendidos a la altura del tobillo.',
  },
  {
    k: 'cuchillas',
    n: 'Cuchillas oscilantes',
    tier: 'dangerous',
    trigger: 'Pisar una losa en mitad del pasillo.',
    effect:
      'Hojas giratorias barren una o dos casillas a la altura del cuello o de la cintura, de forma repetida.',
    dmgT: 'Ataque a distancia +{A}. Impacto: {D} cortante.',
    detect:
      'Percepción: ranuras largas en el techo o el suelo. Investigación: patrón de desgaste en las losas.',
    avoid:
      'Esperar el intervalo y cruzar con Acrobacias. Agacharse. Atascar el mecanismo con una cuña. Herramientas de ladrón en el panel lateral.',
    tell: 'Ranuras largas y estrechas en el techo y marcas de arañazos en las losas.',
  },
  {
    k: 'derrumbe',
    n: 'Derrumbe del techo',
    tier: 'dangerous',
    trigger: 'Tocar un pilar concreto o abrir una puerta marcada.',
    effect:
      'Parte del techo se desploma en un área de 10 por 10 pies (2 por 2 casillas) y el suelo queda como terreno difícil.',
    dmgT:
      'Salvación de Destreza CD {S}. Fallo: {D} contundente y sepultado (apresado). Éxito: mitad. Para salir: Fuerza (Atletismo) CD {S}.',
    detect:
      'Percepción: grietas y polvo que cae. Investigación: soportes débiles o vigas combadas.',
    avoid:
      'No tocar el punto de activación. Apuntalar el techo con herramientas. Pasar de uno en uno y rápido.',
    tell: 'Polvo que cae del techo cuando alguien hace ruido y vigas curvadas.',
  },
  {
    k: 'alarma',
    n: 'Alarma silenciosa',
    tier: 'setback',
    trigger: 'Tocar un hilo con campanillas o abrir una puerta marcada.',
    effect:
      'Suena una campana o un cuerno. Los guardianes cercanos se ponen en alerta o llegan refuerzos. No causa daño.',
    dmgT: 'Sin daño. Consecuencia: los enemigos cercanos se ponen en alerta y pueden obtener sorpresa.',
    detect: 'Percepción: un hilo con campanillas o una cuerda tensa.',
    avoid: 'Cortar la cuerda. Envolver la campana con tela. Sigilo para cruzar sin tocar el hilo.',
    tell: 'Una cuerda con cascabeles pequeños y desgastados.',
  },
  {
    k: 'llamarada',
    n: 'Llamarada de dragón',
    tier: 'dangerous',
    trigger: 'Pisar las baldosas frente a una estatua o abrir un cofre conectado a fuelles ocultos.',
    effect:
      'La boca de piedra expulsa un cono abrasador de fuego alquímico de 20 pies que envuelve el pasillo y prende materiales inflamables.',
    dmgT: 'Salvación de Destreza CD {S}. Fallo: {D} de fuego y prendas en llamas (1d6 al inicio de su turno). Éxito: mitad y no arde.',
    detect:
      'Percepción: hollín negro en la pared y olor a aceite lampante. Investigación: conductos metálicos tras la estatua.',
    avoid:
      'Herramientas de ladrón para taponar la boquilla o vaciar el depósito. Cubrirse detrás de un escudo o columna. Pasar pegado a la pared ciega.',
    tell: 'Marcas de quemaduras en el suelo en forma de abanico y un ligero olor a aceite.',
  },
  {
    k: 'rayo_arco',
    n: 'Arco voltaico',
    tier: 'deadly',
    trigger: 'Pisar una rejilla metálica con armadura o cerrar el circuito entre dos pilares de cobre.',
    effect:
      'Los pilares descargan un relámpago en cadena que salta entre hasta 3 criaturas situadas a 15 pies entre sí.',
    dmgT: 'Salvación de Destreza CD {S} (desventaja si lleva armadura metálica). Fallo: {D} de relámpago y sin reacciones hasta su próximo turno. Éxito: mitad.',
    detect:
      'Percepción: chispazos azules, ozono en el aire y vetas de cobre en el suelo. Arcano: bobinas cargadas de energía elemental.',
    avoid:
      'Cruzar con botas o tablas aislantes. Descargar los pilares lanzando un objeto metálico atado a una cuerda. Disipar magia o romper el cristal conductor.',
    tell: 'El vello de los brazos se eriza al acercarse y el aire huele a tormenta.',
  },
  {
    k: 'escarcha',
    n: 'Aliento glacial',
    tier: 'dangerous',
    trigger: 'Romper el sello de un umbral helado o girar una válvula congelada.',
    effect:
      'Una ráfaga criogénica cubre un área de 15 pies de radio, congela el suelo en hielo resbaladizo (terreno difícil) y entumece los músculos.',
    dmgT: 'Salvación de Constitución CD {S}. Fallo: {D} de frío y velocidad reducida a la mitad 1 asalto. Éxito: mitad y velocidad normal.',
    detect:
      'Percepción: escarcha en las esquinas y vaho al respirar. Investigación: runas azules bajo una fina capa de hielo.',
    avoid:
      'Calentar previamente el umbral con antorchas o fuego. Saltar el tramo helado. Herramientas de ladrón o Arcano para sellar la válvula.',
    tell: 'Un frío repentino corta la cara y pequeñas agujas de hielo brillan en las juntas de la piedra.',
  },
  {
    k: 'acido',
    n: 'Lluvia corrosiva',
    tier: 'deadly',
    trigger: 'Pisar un suelo de rejilla o tirar de una cadena falsa de desagüe.',
    effect:
      'Boquillas en la bóveda pulverizan ácido verde alquímico sobre una zona de 15 por 15 pies, corroyendo carne, madera y metal ligero.',
    dmgT: 'Salvación de Destreza CD {S}. Fallo: {D} de ácido inmediato y {D} reducido a la mitad al inicio de su próximo turno si no se limpia. Éxito: mitad y sin daño posterior.',
    detect:
      'Percepción: picaduras verdosas en la piedra y olor picante a vinagre metálico. Investigación: depósitos de vidrio presurizados en el techo.',
    avoid:
      'Neutralizar con agua o base alquímica. Atascar los desagües del techo con cera. Esquivar cubriéndose con capas impermeables o madera.',
    tell: 'Charcos verdosos diminutos que burbujean apenas y losas comidas por la corrosión.',
  },
  {
    k: 'esporas',
    n: 'Esporas somníferas',
    tier: 'setback',
    trigger: 'Pisar o rozar un racimo de hongos violáceos o vibrar fuerte junto a ellos.',
    effect:
      'Los bulbos estallan en una nube de 15 pies de diámetro de esporas narcóticas que inducen sueño y alucinaciones leves.',
    dmgT: 'Salvación de Constitución CD {S}. Fallo: {D} de veneno y queda aturdido o dormido 1 minuto (puede repetir salvación al final de cada turno). Éxito: mitad y sin efecto.',
    detect:
      'Naturaleza o Percepción: hongos hinchados con branquias luminosas y polvo morado alrededor.',
    avoid:
      'Cubrirse boca y nariz con paños húmedos. Quemar las esporas a distancia antes de avanzar. Pasar sin hacer vibraciones (Sigilo).',
    tell: 'Un polvillo violeta flota perezoso bajo unos hongos abultados que parecen respirar.',
  },
  {
    k: 'teletransporte',
    n: 'Vórtice dimensional',
    tier: 'dangerous',
    trigger: 'Entrar en un círculo grabado de plata o tocar un pedestal sin contraseña.',
    effect:
      'El sello rasga el espacio y absorbe a las criaturas en 10 pies, arrojándolas a una celda, sala aleatoria o de vuelta al inicio de la mazmorra.',
    dmgT: 'Salvación de Carisma CD {S}. Fallo: teletransportado a la zona designada por el Máster y {D} de fuerza por el tirón planar. Éxito: mitad de daño y no se mueve.',
    detect:
      'Arcano o Percepción: distorsión leve del aire sobre el sello y reflejos dobles en el suelo. Detectar magia: aura intensa de conjuración.',
    avoid:
      'Disipar magia. Rayar con tiza o metal una de las líneas del círculo antes de entrar. Rodea el sello pegado a los muros.',
    tell: 'Las antorchas parecen parpadear en dos sitios a la vez sobre unas líneas plateadas.',
  },
  {
    k: 'gravedad',
    n: 'Inversión gravitatoria',
    tier: 'deadly',
    trigger: 'Cruzar la galería central cuando se apagan las runas azules.',
    effect:
      'La gravedad se invierte en un tramo de 20 pies durante 1 asalto: todo lo suelto cae hacia el techo de 20 o 30 pies y vuelve a desplomarse al cesar el pulso.',
    dmgT: 'Salvación de Destreza CD {S} para aferrarse a un saliente. Fallo: sube y cae sufriendo 2d6 contundente por el techo + {D} contundente al caer al suelo y queda derribado.',
    detect:
      'Percepción o Arcano: polvo que flota suspendido en mitad del pasillo y arañazos profundos en el techo.',
    avoid:
      'Atarse con cuerda a compañeros fuera del tramo. Clavar pitones de escalada en la pared. Disipar magia o esperar entre pulsos de 6 segundos.',
    tell: 'Motas de polvo flotan quietas en el aire y hay botas o monedas clavadas en el techo.',
  },
  {
    k: 'cepo',
    n: 'Cepo de acero dentado',
    tier: 'setback',
    trigger: 'Pisar entre la maleza, ceniza o alfombra donde se esconde el resorte.',
    effect:
      'Dos mandíbulas dentadas conectadas a una cadena anclada se cierran de golpe sobre la pierna de la víctima e impiden que se aleje.',
    dmgT: 'Salvación de Destreza CD {S}. Fallo: {D} perforante y velocidad 0 hasta liberarse (Fuerza CD {S} o Herramientas de ladrón CD {S}, sufrir 1d4 si falla al forzarlo).',
    detect:
      'Percepción: bulto extraño bajo el polvo o cadena tensa sujeta a una estaca.',
    avoid:
      'Activar el resorte con una rama larga o piedra. Desarmar el trinquete con Herramientas de ladrón. Rodear la zona sospechosa.',
    tell: 'Una arruga rígida en la alfombra o eslabones oxidados que asoman entre las hojas.',
  },
  {
    k: 'mimico',
    n: 'Tentáculos sombríos',
    tier: 'dangerous',
    trigger: 'Aproximarse a una grieta oscura o tocar un falso ídolo en el altar.',
    effect:
      'Látigos de sombra sólida brotan de las paredes y azotan un radio de 15 pies, drenando vitalidad y arrastrando hacia la oscuridad.',
    dmgT: 'Ataque cuerpo a cuerpo +{A} contra cada criatura en el área. Impacto: {D} necrótico y queda apresada (escapar CD {S} con Atletismo o Acrobacias).',
    detect:
      'Percepción o Religión: sombras que se mueven a contracorriente de la luz y aire helado.',
    avoid:
      'Iluminar la zona con luz brillante o magia radiante para debilitarlos. Cortar los zarcillos o mantenerse a más de 15 pies.',
    tell: 'Las sombras de la pared se estiran hacia los pies aunque las antorchas no se muevan.',
  },
  {
    k: 'luz_cegadora',
    n: 'Destello solar cegador',
    tier: 'setback',
    trigger: 'Interrumpir un haz de luz entre cristales o abrir un relicario sin cubrirlo.',
    effect:
      'Un prisma sagrado concentra energía radiante y estalla en un fogonazo ensordecedor de 20 pies de radio que ciega a quien mire hacia él.',
    dmgT: 'Salvación de Constitución CD {S}. Fallo: {D} radiante y cegado 1 minuto (salvación al final de cada turno). Éxito: mitad y sin ceguera.',
    detect:
      'Percepción o Investigación: lentes talladas en las paredes y un brillo dorado en el techo.',
    avoid:
      'Cubrir los prismas con tela gruesa. Avanzar mirando al suelo o con los ojos vendados. Desalinear un espejo con Herramientas de ladrón.',
    tell: 'Un reflejo dorado intenso tiembla entre dos cristales pulidos en los muros opuestos.',
  },
];

export const STATE_TXT: Record<TrapState, string> = {
  armed: 'Armada',
  disarmed: 'Desarmada',
  sprung: 'Activada',
};

export const trapColor = (st: TrapState) =>
  st === 'disarmed' ? '#3fb97a' : st === 'sprung' ? '#8a8d98' : '#ee5a4f';

export function fillTrapTemplate(tpl: string, tierIdx: number, lvl: PartyLevel): string {
  const dice = DICE[lvl]?.[tierIdx] || DICE['1-4'][tierIdx];
  return tpl
    .replace(/\{S\}/g, String(TIER_CD[tierIdx]))
    .replace(/\{D\}/g, dice)
    .replace(/\{A\}/g, String(TIER_ATK[tierIdx]));
}

export function suggestTrapValues(t: TrapRecord): TrapRecord {
  const idx = Math.max(0, TIERS.indexOf(t.tier));
  return {
    ...t,
    detectCD: TIER_CD[idx],
    avoidCD: TIER_CD[idx],
    dmg: fillTrapTemplate(t.dmgT || DEFAULT_T, idx, t.lvl),
  };
}
