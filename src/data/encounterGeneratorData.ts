// Auto-extracted & typed from Generador de Encuentros · Las Cenizas
export interface MonsterFeature {
  n: string;
  d: string;
}

export interface BestiaryMonster {
  name: string;
  cr: number;
  xp: number;
  type: string;
  ca: number;
  pg: number;
  size: string;
  entornos: string[];
  role: string;
  tipo_str: string;
  alineacion: string;
  vel: string;
  sentidos: string;
  fue: number;
  des: number;
  con: number;
  int: number;
  sab: number;
  car: number;
  tps: string;
  habilidades: string;
  inmunidades: string;
  rasgos: MonsterFeature[];
  acciones: MonsterFeature[];
  reacciones?: MonsterFeature[];
  nota?: string;
  isBoss?: boolean;
  nivelMin?: number;
  nivelMax?: number;
  descripcionBoss?: string;
  porQueEsReto?: string;
}

export interface NarrativeRole {
  name: string;
  count: [number, number];
  rol: string;
}

export interface NarrativeGroup {
  id: string;
  nombre: string;
  minCR: number;
  maxCR: number;
  entornos: string[];
  roles: NarrativeRole[];
  narrativa: string;
  tacticas: string;
}

export type EncounterDifficulty = "facil" | "medio" | "dificil" | "mortal";
export type EncounterDifficultyReal = EncounterDifficulty | "trivial";

export interface GeneratedCreature extends BestiaryMonster {
  cantidad: number;
  rolNarrativo: string;
}

export interface GeneratedEncounter {
  id: number;
  nombre: string;
  grupo: {
    nombre: string;
    narrativa: string;
    tacticas: string;
  };
  criaturas: GeneratedCreature[];
  xpBruto: number;
  xpAjustado: number;
  diffReal: EncounterDifficultyReal;
  nivel: number;
  numPJ: number;
  esEnemigoUnico?: boolean;
  esJefazo?: boolean;
  timestamp: string;
}

export const ENTORNO_OPTIONS = [
  { value: "cualquiera", label: "Cualquiera" },
  { value: "bosque", label: "Bosque" },
  { value: "exterior", label: "Exterior / Salvaje" },
  { value: "ciudad", label: "Ciudad / Interior" },
  { value: "mazmorra", label: "Mazmorra / Cueva" },
  { value: "pantano", label: "Pantano / Agua" },
  { value: "infernal", label: "Plano Infernal" },
] as const;

export const TIPO_OPTIONS = [
  { value: "cualquiera", label: "Cualquiera" },
  { value: "monstruo", label: "Monstruosidades" },
  { value: "muerto", label: "No-muertos" },
  { value: "infernal", label: "Infernales" },
  { value: "gigante", label: "Gigantes" },
  { value: "dragon", label: "Dragones" },
  { value: "humanoide", label: "Humanoides" },
  { value: "pnj", label: "PNJs / Humanos" },
  { value: "bestia", label: "Bestias" },
  { value: "dinosaurio", label: "Dinosaurios" },
  { value: "aberracion", label: "Aberraciones" },
  { value: "constructo", label: "Constructos" },
  { value: "elemental", label: "Elementales" },
] as const;

export const XP_TH: Record<number, Record<EncounterDifficulty, number>> = {
  3: { facil: 75, medio: 150, dificil: 225, mortal: 400 },
  4: { facil: 275, medio: 550, dificil: 825, mortal: 1100 },
  5: { facil: 500, medio: 1000, dificil: 1500, mortal: 2300 },
  6: { facil: 600, medio: 1200, dificil: 1800, mortal: 2800 },
  7: { facil: 750, medio: 1500, dificil: 2250, mortal: 3700 },
  8: { facil: 1000, medio: 2000, dificil: 3000, mortal: 4500 },
  9: { facil: 1300, medio: 2600, dificil: 3900, mortal: 5900 },
  10: { facil: 1600, medio: 3200, dificil: 4800, mortal: 7200 },
};

export const NIVEL_LABELS: Record<number, string> = {
  3: "Nivel 3",
  4: "Nivel 4",
  5: "Nivel 5",
  6: "Nivel 6",
  7: "Nivel 7",
  8: "Nivel 8",
  9: "Nivel 9",
  10: "Nivel 10",
};

export const DIFF_LABELS: Record<EncounterDifficultyReal, string> = {
  facil: "Fácil",
  medio: "Moderado",
  dificil: "Difícil",
  mortal: "Mortal",
  trivial: "Trivial",
};

export function xpMul(n: number): number {
  return n === 1 ? 1 : n === 2 ? 1.5 : n <= 6 ? 2 : n <= 10 ? 2.5 : 3;
}

export function modStr(v: number): string {
  const m = Math.floor((v - 10) / 2);
  return (m >= 0 ? "+" : "") + m;
}

export function crLabel(cr: number): string {
  return cr === 0.125 ? "1/8" : cr === 0.25 ? "1/4" : cr === 0.5 ? "1/2" : String(cr);
}

export function normalizeMonsterKey(s: string): string {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

export const BESTIARY: BestiaryMonster[] = [
  {
    "name": "Basilisco",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 15,
    "pg": 52,
    "size": "M",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "20 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 9",
    "fue": 16,
    "des": 8,
    "con": 15,
    "int": 2,
    "sab": 8,
    "car": 7,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Mirada Petrificante",
        "d": "Criatura que empiece turno a 30 pies viendo los ojos: TS CON CD 12 o restringida. Fallo 2°: petrificada. Tres éxitos seguidos: libre."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 10 (2d6+3) perforante + 7 (2d6) veneno."
      }
    ]
  },
  {
    "name": "Sabueso del Infierno",
    "cr": 3,
    "xp": 700,
    "type": "infernal",
    "ca": 15,
    "pg": 45,
    "size": "M",
    "entornos": [
      "infernal",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Celestial (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "50 pies",
    "sentidos": "Visión oscuridad 60 pies, olfato agudo, PP 15",
    "fue": 17,
    "des": 12,
    "con": 14,
    "int": 6,
    "sab": 13,
    "car": 6,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "Fuego",
    "rasgos": [
      {
        "n": "Tácticas de manada",
        "d": "Ventaja en ataques si aliado no incapacitado adyacente al objetivo."
      },
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción basada en olfato."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 7 (1d8+3) perforante + 7 (2d6) fuego."
      },
      {
        "n": "Aliento de fuego (Rec. 5-6)",
        "d": "Cono 15 pies. TS DES CD 12: 21 (6d6) fuego, mitad si supera."
      }
    ]
  },
  {
    "name": "Mantícora",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 14,
    "pg": 68,
    "size": "G",
    "entornos": [
      "bosque",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, vuela 50 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 17,
    "des": 16,
    "con": 17,
    "int": 7,
    "sab": 12,
    "car": 8,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Regeneración de espinas",
        "d": "24 espinas. Se regeneran con descanso largo."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras, o tres espinas."
      },
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 7 (1d8+3) perforante."
      },
      {
        "n": "Garra",
        "d": "+5, 5 pies. 6 (2d4+3) cortante."
      },
      {
        "n": "Espina de cola",
        "d": "+5, alcance 100/200 pies. 7 (1d8+3) perforante."
      }
    ]
  },
  {
    "name": "Oso Búho",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 13,
    "pg": 59,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 13",
    "fue": 20,
    "des": 12,
    "con": 17,
    "int": 3,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Sentidos agudos",
        "d": "Ventaja en Percepción basada en vista u olfato."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un pico y unas garras."
      },
      {
        "n": "Pico",
        "d": "+7, 5 pies. 10 (1d10+5) perforante."
      },
      {
        "n": "Garras",
        "d": "+7, 5 pies. 14 (2d8+5) cortante."
      }
    ]
  },
  {
    "name": "Hombre Lobo",
    "cr": 3,
    "xp": 700,
    "type": "humanoide",
    "ca": 11,
    "pg": 58,
    "size": "M",
    "entornos": [
      "bosque",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (cambiaformas)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies (40 lobo)",
    "sentidos": "PP 14",
    "fue": 15,
    "des": 13,
    "con": 14,
    "int": 10,
    "sab": 11,
    "car": 10,
    "tps": "FUE +4, CON +4",
    "habilidades": "Percepción +4, Sigilo +3",
    "inmunidades": "No mágico no plateado",
    "rasgos": [
      {
        "n": "Cambiaformas",
        "d": "Acción: transformarse en híbrido lobo-humanoide o lobo gigante."
      },
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción por olfato."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque (híbrido)",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 6 (1d8+2) perforante. TS CON CD 12 o licantropía."
      },
      {
        "n": "Garras (híbrido)",
        "d": "+4, 5 pies. 7 (2d4+2) cortante."
      }
    ]
  },
  {
    "name": "Látigo (Wight)",
    "cr": 3,
    "xp": 700,
    "type": "muerto",
    "ca": 14,
    "pg": 45,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 13",
    "fue": 15,
    "des": 14,
    "con": 16,
    "int": 10,
    "sab": 13,
    "car": 15,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +4",
    "inmunidades": "Veneno; resist. necrótico",
    "rasgos": [
      {
        "n": "Sensibilidad solar",
        "d": "Desventaja en ataques y Percepción con vista en luz solar."
      },
      {
        "n": "Resistencia a no-muertos",
        "d": "Resist. necrótico."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de espada o uno de Drenaje de vida + espada."
      },
      {
        "n": "Espada larga",
        "d": "+4, 5 pies. 6 (1d8+2) cortante."
      },
      {
        "n": "Drenaje de vida",
        "d": "+4, 5 pies. 5 (1d6+2) necrótico. TS CON CD 13 o reduce HP máx en ese valor hasta descanso largo."
      }
    ]
  },
  {
    "name": "Lobo de Invierno",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 13,
    "pg": 75,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Neutral Malvado",
    "vel": "50 pies",
    "sentidos": "PP 15",
    "fue": 18,
    "des": 13,
    "con": 14,
    "int": 7,
    "sab": 12,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +5, Sigilo +3",
    "inmunidades": "Frío",
    "rasgos": [
      {
        "n": "Olfato y oído agudos",
        "d": "Ventaja en Percepción por olfato u oído."
      },
      {
        "n": "Tácticas de manada",
        "d": "Ventaja en ataques si aliado adyacente."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+6, 5 pies. 11 (2d6+4) perforante. TS FUE CD 14 o derriba."
      },
      {
        "n": "Aliento de frío (Rec. 5-6)",
        "d": "Cono 15 pies. TS DES CD 12: 18 (4d8) frío."
      }
    ]
  },
  {
    "name": "Minotauro",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 14,
    "pg": 114,
    "size": "G",
    "entornos": [
      "mazmorra",
      "cualquiera"
    ],
    "role": "guardian",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 17",
    "fue": 18,
    "des": 11,
    "con": 16,
    "int": 6,
    "sab": 16,
    "car": 9,
    "tps": "—",
    "habilidades": "Percepción +7",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Sentido del laberinto",
        "d": "Nunca se pierde en laberintos."
      },
      {
        "n": "Carga",
        "d": "Mueve 10 pies y ataca cuernos: +9 (2d8) extra. TS FUE CD 14 o derriba."
      }
    ],
    "acciones": [
      {
        "n": "Cuernos de Gore",
        "d": "+6, 5 pies. 13 (2d8+4) perforante."
      },
      {
        "n": "Hacha de mano",
        "d": "+6, 5/20/60 pies. 11 (2d6+4) cortante."
      }
    ]
  },
  {
    "name": "Hag Verde",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 17,
    "pg": 82,
    "size": "M",
    "entornos": [
      "pantano",
      "bosque"
    ],
    "role": "lider",
    "tipo_str": "Mediana Feérico",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 18,
    "des": 12,
    "con": 16,
    "int": 13,
    "sab": 14,
    "car": 14,
    "tps": "—",
    "habilidades": "Engaño +4, Percepción +4, Sigilo +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Imitación",
        "d": "Puede imitar voces. PP (Perspicacia) CD 18 para detectar."
      },
      {
        "n": "Invisibilidad a voluntad",
        "d": "Invisible hasta que ataca o lanza conjuro."
      }
    ],
    "acciones": [
      {
        "n": "Garras",
        "d": "+6, 5 pies. 13 (2d8+4) cortante."
      },
      {
        "n": "Magia innata (CAR CD 12)",
        "d": "A voluntad: encantamiento menor. 3/día: encantar persona. 1/día: ralentizar, dormir."
      }
    ]
  },
  {
    "name": "Araña Fásica",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 13,
    "pg": 32,
    "size": "G",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión ciega 10 pies, oscuridad 60 pies, PP 11",
    "fue": 15,
    "des": 15,
    "con": 10,
    "int": 5,
    "sab": 10,
    "car": 6,
    "tps": "—",
    "habilidades": "Sigilo +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Desplazamiento etéreo",
        "d": "Acción bonus: entrar/salir del Plano Etéreo."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 7 (1d10+2) perforante. Si sorprendida: +18 (4d8+2) extra."
      }
    ]
  },
  {
    "name": "Veterano de Guerra",
    "cr": 3,
    "xp": 700,
    "type": "humanoide",
    "ca": 17,
    "pg": 58,
    "size": "M",
    "entornos": [
      "ciudad",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide",
    "alineacion": "Cualquiera",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 16,
    "des": 13,
    "con": 14,
    "int": 10,
    "sab": 11,
    "car": 10,
    "tps": "FUE +5, DES +3, CON +4",
    "habilidades": "Atletismo +5, Percepción +2",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos espada larga + una espada corta."
      },
      {
        "n": "Espada larga",
        "d": "+5, 5 pies. 7 (1d8+3) cortante."
      },
      {
        "n": "Espada corta",
        "d": "+5, 5 pies. 6 (1d6+3) perforante."
      }
    ]
  },
  {
    "name": "Banshee",
    "cr": 4,
    "xp": 1100,
    "type": "muerto",
    "ca": 12,
    "pg": 58,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies (vuela, incorpórea)",
    "sentidos": "Visión ciega 10 pies, oscuridad 60 pies, PP 11",
    "fue": 1,
    "des": 14,
    "con": 10,
    "int": 12,
    "sab": 11,
    "car": 17,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, necrótico; incorpórea",
    "rasgos": [
      {
        "n": "Detectar vida",
        "d": "Siente vivos a 5 millas."
      },
      {
        "n": "Incorpórea",
        "d": "Se mueve a través de objetos y criaturas."
      }
    ],
    "acciones": [
      {
        "n": "Toque corruptor",
        "d": "+2, 5 pies. 12 (3d6+2) necrótico."
      },
      {
        "n": "Aullido (1/día)",
        "d": "Todos a 30 pies: TS CON CD 13 o 0 HP."
      }
    ]
  },
  {
    "name": "Chuul",
    "cr": 4,
    "xp": 1100,
    "type": "monstruo",
    "ca": 16,
    "pg": 93,
    "size": "G",
    "entornos": [
      "pantano",
      "mazmorra"
    ],
    "role": "guardian",
    "tipo_str": "Grande Aberración",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 19,
    "des": 10,
    "con": 16,
    "int": 5,
    "sab": 11,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "Veneno",
    "rasgos": [
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de tenaza."
      },
      {
        "n": "Tenaza",
        "d": "+6, 10 pies. 11 (2d6+4) contundente. Aprehende (CD 14). Si aprehendido: paralizado por veneno (TS CON CD 13 inicio turno)."
      }
    ]
  },
  {
    "name": "Ettin",
    "cr": 4,
    "xp": 1100,
    "type": "gigante",
    "ca": 12,
    "pg": 85,
    "size": "G",
    "entornos": [
      "bosque",
      "cualquiera"
    ],
    "role": "guardian",
    "tipo_str": "Grande Gigante",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 21,
    "des": 8,
    "con": 17,
    "int": 6,
    "sab": 10,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Dos cabezas",
        "d": "Ventaja en Percepción y SAB. No puede ser sorprendido si una cabeza está despierta."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mayal + hacha de batalla."
      },
      {
        "n": "Mayal",
        "d": "+7, 5 pies. 14 (2d8+5) contundente."
      },
      {
        "n": "Hacha de batalla",
        "d": "+7, 5 pies. 14 (2d8+5) cortante."
      }
    ]
  },
  {
    "name": "Fantasma",
    "cr": 4,
    "xp": 1100,
    "type": "muerto",
    "ca": 11,
    "pg": 45,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Cualquiera",
    "vel": "40 pies (vuela, incorpóreo)",
    "sentidos": "Visión ciega 10 pies, oscuridad 60 pies, PP 11",
    "fue": 7,
    "des": 13,
    "con": 10,
    "int": 10,
    "sab": 12,
    "car": 17,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, necrótico; incorpóreo",
    "rasgos": [
      {
        "n": "Vista etérea",
        "d": "Ve 60 pies en el Plano Etéreo."
      },
      {
        "n": "Incorpóreo",
        "d": "Puede moverse a través de sólidos."
      }
    ],
    "acciones": [
      {
        "n": "Toque marchitante",
        "d": "+5, 5 pies. 17 (4d6+3) necrótico."
      },
      {
        "n": "Posesión (Rec. 6)",
        "d": "Criatura a 5 pies: TS CAR CD 13 o poseída (incapacitada, fantasma controla)."
      }
    ]
  },
  {
    "name": "Súcubo/Íncubo",
    "cr": 4,
    "xp": 1100,
    "type": "infernal",
    "ca": 13,
    "pg": 66,
    "size": "M",
    "entornos": [
      "ciudad",
      "cualquiera"
    ],
    "role": "lider",
    "tipo_str": "Mediana Infernal (demonio)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, vuela 60 pies",
    "sentidos": "Visión ciega 60 pies, PP 15",
    "fue": 8,
    "des": 17,
    "con": 13,
    "int": 15,
    "sab": 12,
    "car": 20,
    "tps": "—",
    "habilidades": "Engaño +9, Persuasión +9, Sigilo +7",
    "inmunidades": "Veneno, fuego",
    "rasgos": [
      {
        "n": "Cambiaformas",
        "d": "Puede tomar forma de cualquier humanoide."
      },
      {
        "n": "Toque telepático",
        "d": "Comunicación telepática a 60 pies."
      }
    ],
    "acciones": [
      {
        "n": "Toque de energía",
        "d": "+5, 5 pies. 10 (3d6) psíquico. TS INT CD 15 o max HP reducido."
      },
      {
        "n": "Hechizar",
        "d": "Humanoide a 30 pies: TS SAB CD 15 o encantado 24h."
      }
    ]
  },
  {
    "name": "Hombre Jabalí",
    "cr": 4,
    "xp": 1100,
    "type": "humanoide",
    "ca": 10,
    "pg": 78,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (cambiaformas)",
    "alineacion": "Neutral",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 17,
    "des": 10,
    "con": 15,
    "int": 10,
    "sab": 11,
    "car": 8,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "No mágico no plateado",
    "rasgos": [
      {
        "n": "Carga",
        "d": "Mueve 15 pies y colmillos: 10 (2d8) extra. TS FUE CD 13 o derriba."
      },
      {
        "n": "Tenacidad feroz",
        "d": "Si cae a 0 HP: TS CON CD 5+daño, puede quedar a 1 HP."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Colmillos",
        "d": "+5, 5 pies. 10 (2d6+3) cortante."
      },
      {
        "n": "Hacha",
        "d": "+5, 5 pies. 9 (1d12+3) cortante."
      }
    ]
  },
  {
    "name": "Lamia",
    "cr": 4,
    "xp": 1100,
    "type": "monstruo",
    "ca": 13,
    "pg": 97,
    "size": "G",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "lider",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 13",
    "fue": 16,
    "des": 13,
    "con": 15,
    "int": 14,
    "sab": 15,
    "car": 16,
    "tps": "—",
    "habilidades": "Engaño +7, Perspicacia +4, Sigilo +3",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Garra + daga."
      },
      {
        "n": "Garra",
        "d": "+5, 5 pies. 14 (2d10+3) cortante."
      },
      {
        "n": "Maldición de humillación",
        "d": "Toque: TS CAR CD 13 o SAB -1d6 (acum., mín 1) hasta quitar maldición."
      }
    ]
  },
  {
    "name": "Vampiro Secuaz",
    "cr": 5,
    "xp": 1800,
    "type": "muerto",
    "ca": 15,
    "pg": 82,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 16,
    "des": 16,
    "con": 16,
    "int": 11,
    "sab": 10,
    "car": 12,
    "tps": "—",
    "habilidades": "Percepción +4, Sigilo +5",
    "inmunidades": "Veneno; resist. necrótico",
    "rasgos": [
      {
        "n": "Regeneración",
        "d": "Recupera 10 HP/turno si tiene ≥1 HP y no está en luz solar."
      },
      {
        "n": "Sensibilidad solar",
        "d": "En luz solar: 20 radiante inicio turno + desventaja ataques."
      },
      {
        "n": "Trepa paredes",
        "d": "Trepa sin tirada, incluso boca abajo."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras o un mordisco."
      },
      {
        "n": "Garras",
        "d": "+6, 5 pies. 8 (2d4+3) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+6, 5 pies (objetivo aprehendido). 6 (1d6+3) perforante + 7 (2d6) necrótico. Recupera HP = necrótico causado."
      }
    ]
  },
  {
    "name": "Bulette",
    "cr": 5,
    "xp": 1800,
    "type": "monstruo",
    "ca": 17,
    "pg": 94,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "40 pies, excava 40 pies",
    "sentidos": "Visión ciega 30 pies, PP 16",
    "fue": 19,
    "des": 11,
    "con": 21,
    "int": 2,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Detección de movimiento",
        "d": "Detecta movimiento en radio 60 pies."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 30 (4d12+4) perforante."
      },
      {
        "n": "Salto letal (Rec. 5-6)",
        "d": "Salta y cae en área 10×10. TS DES CD 16: 3d6+4 contundente+derribo (mitad y sin derribo si supera)."
      }
    ]
  },
  {
    "name": "Trol",
    "cr": 5,
    "xp": 1800,
    "type": "gigante",
    "ca": 15,
    "pg": 84,
    "size": "G",
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Gigante",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 18,
    "des": 13,
    "con": 20,
    "int": 7,
    "sab": 9,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +1",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Regeneración",
        "d": "Recupera 10 HP/turno. No regenera si recibió fuego o ácido ese turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 7 (1d6+4) perforante."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 11 (2d6+4) cortante."
      }
    ]
  },
  {
    "name": "Gigante de Colinas",
    "cr": 5,
    "xp": 1800,
    "type": "gigante",
    "ca": 13,
    "pg": 105,
    "size": "E",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Gigante",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "PP 11",
    "fue": 21,
    "des": 8,
    "con": 19,
    "int": 5,
    "sab": 9,
    "car": 6,
    "tps": "—",
    "habilidades": "Percepción +1",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garrotes."
      },
      {
        "n": "Garrote",
        "d": "+8, 10 pies. 18 (3d8+5) contundente."
      },
      {
        "n": "Lanzar roca",
        "d": "+8, 60/240 pies. 21 (3d10+5) contundente."
      }
    ]
  },
  {
    "name": "Medusa",
    "cr": 6,
    "xp": 2300,
    "type": "monstruo",
    "ca": 15,
    "pg": 127,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 10,
    "des": 15,
    "con": 16,
    "int": 12,
    "sab": 13,
    "car": 15,
    "tps": "—",
    "habilidades": "Engaño +5, Percepción +4, Sigilo +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Mirada Petrificante",
        "d": "Inicio turno a 30 pies viendo la cabeza: TS CON CD 14. Fallo: restringida. Fallo 2°: petrificada. Tres éxitos: libre. Puedes apartar la vista (desventaja en tus ataques)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Serpientes de cabeza + dos arcos/espadas."
      },
      {
        "n": "Serpientes",
        "d": "+5, 5 pies. 4 (1d4+2) perforante + 14 (4d6) veneno (CD 14)."
      },
      {
        "n": "Espada corta",
        "d": "+5, 5 pies. 5 (1d6+2) perforante."
      },
      {
        "n": "Arco corto",
        "d": "+5, 80/320 pies. 5 (1d6+2) perforante."
      }
    ]
  },
  {
    "name": "Wyvern",
    "cr": 6,
    "xp": 2300,
    "type": "dragon",
    "ca": 13,
    "pg": 110,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Dragón",
    "alineacion": "Sin alineación",
    "vel": "20 pies, vuela 80 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 19,
    "des": 10,
    "con": 16,
    "int": 5,
    "sab": 12,
    "car": 6,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + aguijón, o dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+7, 10 pies. 11 (2d6+4) perforante."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 13 (2d8+4) cortante."
      },
      {
        "n": "Aguijón de cola",
        "d": "+7, 10 pies. 11 (2d6+4) perforante + 24 (7d6) veneno (CD 15)."
      }
    ]
  },
  {
    "name": "Drider",
    "cr": 6,
    "xp": 2300,
    "type": "monstruo",
    "ca": 19,
    "pg": 123,
    "size": "G",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "lider",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión ciega 10 pies, oscuridad 120 pies, PP 17",
    "fue": 16,
    "des": 16,
    "con": 18,
    "int": 13,
    "sab": 14,
    "car": 12,
    "tps": "—",
    "habilidades": "Percepción +7, Sigilo +9",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Resistencia feérica",
        "d": "Ventaja en TS contra encantado, dormido, asustado."
      },
      {
        "n": "Trepa paredes",
        "d": "Trepa sin tirada."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos espadas largas + mordisco."
      },
      {
        "n": "Espada larga",
        "d": "+6, 5 pies. 7 (1d8+3) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+6, 5 pies. 2 (1d4) perforante + 9 (2d8) veneno (CD 13)."
      },
      {
        "n": "Conjuros (INT CD 11)",
        "d": "A voluntad: luz danzante. 1/día: oscuridad."
      }
    ]
  },
  {
    "name": "Dragón Blanco Joven",
    "cr": 6,
    "xp": 2300,
    "type": "dragon",
    "ca": 17,
    "pg": 133,
    "size": "G",
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, excava 20, nada 40, vuela 80",
    "sentidos": "Ceguera 10 pies, oscuridad 60 pies, PP 14",
    "fue": 18,
    "des": 10,
    "con": 18,
    "int": 6,
    "sab": 11,
    "car": 12,
    "tps": "DES +2, CON +6, SAB +2, CAR +3",
    "habilidades": "Percepción +4, Sigilo +2",
    "inmunidades": "Frío",
    "rasgos": [
      {
        "n": "Paso sobre hielo",
        "d": "No necesita tirada en hielo o nieve."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+6, 10 pies. 15 (2d10+4) perforante + 4 (1d8) frío."
      },
      {
        "n": "Garra",
        "d": "+6, 5 pies. 11 (2d6+4) cortante."
      },
      {
        "n": "Aliento de frío (Rec. 5-6)",
        "d": "Cono 30 pies. TS CON CD 14: 45 (10d8) frío."
      }
    ]
  },
  {
    "name": "Gigante de Piedra",
    "cr": 7,
    "xp": 2900,
    "type": "gigante",
    "ca": 17,
    "pg": 126,
    "size": "E",
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "role": "guardian",
    "tipo_str": "Enorme Gigante",
    "alineacion": "Neutral",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 23,
    "des": 15,
    "con": 20,
    "int": 10,
    "sab": 12,
    "car": 9,
    "tps": "DES +5, CON +8, SAB +4",
    "habilidades": "Atletismo +12, Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Camuflaje en roca",
        "d": "Ventaja en Sigilo en terreno rocoso."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos mazas."
      },
      {
        "n": "Maza",
        "d": "+9, 15 pies. 19 (3d8+6) contundente."
      },
      {
        "n": "Lanzar roca",
        "d": "+9, 60/240 pies. 28 (4d10+6) contundente. TS DES CD 17: derriba."
      }
    ]
  },
  {
    "name": "Oni",
    "cr": 7,
    "xp": 2900,
    "type": "gigante",
    "ca": 16,
    "pg": 110,
    "size": "G",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Grande Gigante",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, vuela 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 16",
    "fue": 19,
    "des": 11,
    "con": 16,
    "int": 14,
    "sab": 12,
    "car": 15,
    "tps": "DES +3, INT +5, SAB +4, CAR +5",
    "habilidades": "Arcanos +5, Engaño +8, Percepción +7",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Cambiaformas",
        "d": "Se transforma en humanoide Peq/Med o forma oni Grande."
      },
      {
        "n": "Armas mágicas",
        "d": "Sus ataques son mágicos."
      },
      {
        "n": "Regeneración",
        "d": "Recupera 10 HP/turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos glaive o dos conos de frío."
      },
      {
        "n": "Glaive",
        "d": "+7, 10 pies. 15 (2d10+4) cortante + 7 (2d6) frío."
      },
      {
        "n": "Cono de frío (Conj.)",
        "d": "CD 13 CON: 28 (8d6) frío (mitad si supera)."
      }
    ]
  },
  {
    "name": "Abominación Yuan-ti",
    "cr": 7,
    "xp": 2900,
    "type": "monstruo",
    "ca": 18,
    "pg": 127,
    "size": "G",
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "role": "jefe",
    "tipo_str": "Grande Monstruosidad (yuan-ti)",
    "alineacion": "Neutral Malvado",
    "vel": "40 pies",
    "sentidos": "Ceguera 60 pies, oscuridad, PP 17",
    "fue": 19,
    "des": 16,
    "con": 19,
    "int": 17,
    "sab": 15,
    "car": 18,
    "tps": "SAB +5, CAR +7",
    "habilidades": "Percepción +7",
    "inmunidades": "Veneno",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      },
      {
        "n": "Inmune a hechizo encantar",
        "d": "Inmune a ser encantado."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos constricciones."
      },
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 7 (1d6+4) perforante + 10 (3d6) veneno."
      },
      {
        "n": "Constricción",
        "d": "+7, 10 pies. 11 (2d6+4) contundente. Aprehende y restringe (CD 15)."
      },
      {
        "n": "Conjuros (CAR CD 15)",
        "d": "A voluntad: animal friendship (reptiles), sugestión. 3/día: miedo. 1/día: dominar persona."
      }
    ]
  },
  {
    "name": "Hidra",
    "cr": 8,
    "xp": 3900,
    "type": "monstruo",
    "ca": 15,
    "pg": 172,
    "size": "E",
    "entornos": [
      "pantano",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 16",
    "fue": 20,
    "des": 12,
    "con": 20,
    "int": 2,
    "sab": 10,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "5 cabezas",
        "d": "Un mordisco por cabeza. Si una es cortada (15+ daño/turno): crece 2 en siguiente turno, salvo que reciba fuego o ácido ese turno."
      },
      {
        "n": "Múltiples reacciones",
        "d": "Una reacción por cabeza activa."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco (×número de cabezas)",
        "d": "+8, 10 pies. 10 (1d10+5) perforante por mordisco."
      }
    ]
  },
  {
    "name": "Naga Espíritu",
    "cr": 8,
    "xp": 3900,
    "type": "monstruo",
    "ca": 15,
    "pg": 75,
    "size": "G",
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "role": "lider",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 16",
    "fue": 18,
    "des": 17,
    "con": 14,
    "int": 16,
    "sab": 15,
    "car": 16,
    "tps": "DES +6, INT +6, SAB +5, CAR +6",
    "habilidades": "—",
    "inmunidades": "Veneno, encantado",
    "rasgos": [
      {
        "n": "Rejuvenecimiento",
        "d": "Si muere, regresa viva en 1d6 días con todos sus HP."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+7, 10 pies. 7 (1d6+4) perforante + 21 (6d6) veneno (CD 13)."
      },
      {
        "n": "Conjuros (INT CD 14)",
        "d": "Trucos: veneno rociado. Nv1: misil mágico. Nv3: bola de fuego, vuelo. Nv4: esfera de hielo. Nv5: concentrar encantamiento."
      }
    ]
  },
  {
    "name": "Glabrezu (Demonio)",
    "cr": 9,
    "xp": 5000,
    "type": "infernal",
    "ca": 17,
    "pg": 157,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Infernal (demonio)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión ciega 30 pies, oscuridad 120 pies, PP 17",
    "fue": 20,
    "des": 15,
    "con": 21,
    "int": 19,
    "sab": 17,
    "car": 16,
    "tps": "FUE +9, CON +9, SAB +7, CAR +7",
    "habilidades": "Engaño +7, Perspicacia +7",
    "inmunidades": "Veneno, fuego, relámpago",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos pinzas + dos puñetazos, o Telequinesis."
      },
      {
        "n": "Pinza",
        "d": "+9, 10 pies. 16 (2d10+5) contundente. Aprehende (CD 15)."
      },
      {
        "n": "Puñetazo",
        "d": "+9, 5 pies. 7 (2d6) contundente."
      },
      {
        "n": "Telequinesis (Rec. 5-6)",
        "d": "Criatura a 60 pies: TS FUE CD 16 o movida 30 pies + aprehendida."
      },
      {
        "n": "Conjuros (INT CD 16)",
        "d": "3/día: confusión, miedo. 1/día: conceder deseo (solo 1 vez en su vida)."
      }
    ]
  },
  {
    "name": "Erinyes",
    "cr": 12,
    "xp": 8400,
    "type": "infernal",
    "ca": 18,
    "pg": 153,
    "size": "M",
    "entornos": [
      "infernal",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, vuela 60 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 16",
    "fue": 18,
    "des": 16,
    "con": 18,
    "int": 14,
    "sab": 14,
    "car": 18,
    "tps": "DES +7, CON +8, SAB +6, CAR +8",
    "habilidades": "Percepción +6",
    "inmunidades": "Veneno, fuego",
    "rasgos": [
      {
        "n": "Armas infernales",
        "d": "Ataques mágicos con veneno adicional (incluido)."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Espada larga",
        "d": "+8, 5 pies. 8 (1d8+4) cortante + 13 (3d8) veneno."
      },
      {
        "n": "Arco largo",
        "d": "+7, 150/600 pies. 7 (1d8+3) perforante + 13 (3d8) veneno. TS CON CD 14 o envenenada 1h."
      }
    ],
    "reacciones": [
      {
        "n": "Represalia infernal",
        "d": "Cuando alguien daña a la erinyes: 22 (4d10) relámpago al atacante (sin tirada de ataque)."
      }
    ]
  },
  {
    "name": "Arcimago",
    "cr": 12,
    "xp": 8400,
    "type": "humanoide",
    "ca": 12,
    "pg": 99,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Humanoide",
    "alineacion": "Cualquier alineación",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 10,
    "des": 14,
    "con": 12,
    "int": 20,
    "sab": 15,
    "car": 16,
    "tps": "INT +9, SAB +6",
    "habilidades": "Arcanos +13, Historia +9",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      }
    ],
    "acciones": [
      {
        "n": "Daga",
        "d": "+6, 5/20/60 pies. 4 (1d4+2) perforante."
      },
      {
        "n": "Conjuros (INT CD 17, +9 ataque)",
        "d": "Trucos: magia de manos, choque de truenos. Nv1(4): escudo, misil mágico. Nv2(3): oscuridad. Nv3(3): bola de fuego, vuelo. Nv4(3): muro de fuego. Nv5(3): cono de frío. Nv6(1): desintegrar. Nv7(1): dedo de la muerte. Nv8(1): terremoto. Nv9(1): desear."
      }
    ]
  },
  {
    "name": "Zombi",
    "cr": 0.25,
    "xp": 50,
    "type": "muerto",
    "ca": 8,
    "pg": 22,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "20 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 8",
    "fue": 13,
    "des": 6,
    "con": 16,
    "int": 3,
    "sab": 6,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno",
    "rasgos": [
      {
        "n": "Tenacidad no-muerta",
        "d": "Si cae a 0 HP: TS CON CD 5+daño. Si supera, queda a 1 HP. No funciona con daño radiante ni golpe de gracia."
      }
    ],
    "acciones": [
      {
        "n": "Aplastamiento",
        "d": "+3, 5 pies. 4 (1d6+1) contundente."
      }
    ]
  },
  {
    "name": "Esqueleto",
    "cr": 0.25,
    "xp": 50,
    "type": "muerto",
    "ca": 13,
    "pg": 13,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 8",
    "fue": 10,
    "des": 14,
    "con": 15,
    "int": 6,
    "sab": 8,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno; vulnerable a contundente",
    "rasgos": [],
    "acciones": [
      {
        "n": "Espada corta",
        "d": "+4, 5 pies. 5 (1d6+2) perforante."
      },
      {
        "n": "Arco corto",
        "d": "+4, 80/320 pies. 5 (1d6+2) perforante."
      }
    ]
  },
  {
    "name": "Ghoul",
    "cr": 1,
    "xp": 200,
    "type": "muerto",
    "ca": 12,
    "pg": 22,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 13,
    "des": 15,
    "con": 10,
    "int": 7,
    "sab": 10,
    "car": 6,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, parálisis",
    "rasgos": [],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+2, 5 pies. 9 (2d6+2) perforante."
      },
      {
        "n": "Garras",
        "d": "+4, 5 pies. 7 (2d4+2) cortante. TS CON CD 10 o paralizado 1 minuto (repite al fin de cada turno)."
      }
    ]
  },
  {
    "name": "Ghast",
    "cr": 2,
    "xp": 450,
    "type": "muerto",
    "ca": 13,
    "pg": 36,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 16,
    "des": 17,
    "con": 10,
    "int": 11,
    "sab": 10,
    "car": 8,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, parálisis; apesta (hedor)",
    "rasgos": [
      {
        "n": "Hedor de no-muerto",
        "d": "Criatura que empiece turno a 5 pies: TS CON CD 10 o envenenada hasta inicio de su próximo turno."
      },
      {
        "n": "Sensibilidad a la luz solar",
        "d": "Desventaja en ataques en luz solar."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+3, 5 pies. 12 (2d8+3) perforante."
      },
      {
        "n": "Garras",
        "d": "+5, 5 pies. 10 (2d6+3) cortante. TS CON CD 10 o paralizado 1 minuto."
      }
    ]
  },
  {
    "name": "Gnoll",
    "cr": 0.5,
    "xp": 100,
    "type": "humanoide",
    "ca": 15,
    "pg": 22,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (gnoll)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 14,
    "des": 12,
    "con": 11,
    "int": 6,
    "sab": 10,
    "car": 7,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Frenesí de rampage",
        "d": "Cuando reduce a 0 HP: puede moverse hasta mitad movimiento y morder como acción bonus."
      }
    ],
    "acciones": [
      {
        "n": "Lanza",
        "d": "+4, 5 pies o 20/60 pies. 5 (1d6+2) perforante."
      },
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 4 (1d4+2) perforante."
      }
    ]
  },
  {
    "name": "Jefe Gnoll",
    "cr": 2,
    "xp": 450,
    "type": "humanoide",
    "ca": 15,
    "pg": 49,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (gnoll)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 16,
    "des": 14,
    "con": 13,
    "int": 8,
    "sab": 11,
    "car": 9,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Frenesí de rampage",
        "d": "Cuando reduce a 0 HP: puede moverse hasta mitad movimiento y morder como acción bonus."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Hacha de mano",
        "d": "+5, 5 pies. 6 (1d6+3) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 5 (1d4+3) perforante."
      },
      {
        "n": "Aullido de matanza (1/día)",
        "d": "Todos los gnolls a 30 pies: pueden moverse hasta mitad movimiento y atacar como reacción inmediatamente."
      }
    ]
  },
  {
    "name": "Hiena Gigante",
    "cr": 1,
    "xp": 200,
    "type": "bestia",
    "ca": 12,
    "pg": 45,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Grande Bestia",
    "alineacion": "Sin alineación",
    "vel": "50 pies",
    "sentidos": "PP 13",
    "fue": 16,
    "des": 14,
    "con": 14,
    "int": 2,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Rampage",
        "d": "Cuando reduce a 0 HP a criatura que no sea constructo/no-muerto: puede morder como acción bonus."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 10 (2d6+3) perforante. TS FUE CD 13 o derriba."
      }
    ]
  },
  {
    "name": "Bugbear",
    "cr": 1,
    "xp": 200,
    "type": "humanoide",
    "ca": 16,
    "pg": 27,
    "size": "M",
    "entornos": [
      "bosque",
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (goblinoide)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 15,
    "des": 14,
    "con": 13,
    "int": 8,
    "sab": 11,
    "car": 9,
    "tps": "—",
    "habilidades": "Sigilo +6, Supervivencia +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Ataque bruto",
        "d": "Si mueve 5+ pies antes de atacar con arma cuerpo a cuerpo: +2d6 daño extra."
      },
      {
        "n": "Asombro",
        "d": "Si sorprende a criatura: puede aprehenderla (escapar CD 14)."
      }
    ],
    "acciones": [
      {
        "n": "Mayal",
        "d": "+4, 5 pies. 9 (2d6+2) contundente."
      },
      {
        "n": "Jabalina",
        "d": "+4, 5/30 pies. 7 (1d6+2) perforante."
      }
    ]
  },
  {
    "name": "Jefe Bugbear",
    "cr": 3,
    "xp": 700,
    "type": "humanoide",
    "ca": 17,
    "pg": 65,
    "size": "G",
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Grande Humanoide (goblinoide)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 21,
    "des": 14,
    "con": 17,
    "int": 10,
    "sab": 12,
    "car": 11,
    "tps": "—",
    "habilidades": "Intimidación +2, Sigilo +4, Supervivencia +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Ataque bruto",
        "d": "Si mueve 5+ pies antes del ataque: +2d6 extra."
      },
      {
        "n": "Corazón de colmillo",
        "d": "Tiene ventaja en TS contra asustado mientras pueda ver a un aliado no incapacitado."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Mayal morga",
        "d": "+7, 10 pies. 11 (2d6+4) perforante."
      },
      {
        "n": "Jabalina",
        "d": "+7, 5/30 pies. 11 (2d6+4) perforante."
      }
    ]
  },
  {
    "name": "Hobgoblin",
    "cr": 0.5,
    "xp": 100,
    "type": "humanoide",
    "ca": 18,
    "pg": 11,
    "size": "M",
    "entornos": [
      "bosque",
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (goblinoide)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 13,
    "des": 12,
    "con": 12,
    "int": 10,
    "sab": 10,
    "car": 9,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Ventaja marcial",
        "d": "Una vez por turno, si un aliado no incapacitado está adyacente al objetivo: +2d6 daño extra al impactar."
      }
    ],
    "acciones": [
      {
        "n": "Espada larga",
        "d": "+3, 5 pies. 5 (1d8+1) cortante."
      },
      {
        "n": "Arco largo",
        "d": "+3, 150/600 pies. 5 (1d8+1) perforante."
      }
    ]
  },
  {
    "name": "Capitán Hobgoblin",
    "cr": 3,
    "xp": 700,
    "type": "humanoide",
    "ca": 17,
    "pg": 52,
    "size": "M",
    "entornos": [
      "bosque",
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (goblinoide)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 15,
    "des": 14,
    "con": 14,
    "int": 12,
    "sab": 10,
    "car": 13,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Ventaja marcial",
        "d": "Una vez por turno, si aliado adyacente: +3d6 daño extra."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de espada larga."
      },
      {
        "n": "Espada larga",
        "d": "+4, 5 pies. 6 (1d8+2) cortante."
      },
      {
        "n": "Jabalina",
        "d": "+4, 5/30 pies. 5 (1d6+2) perforante."
      }
    ],
    "reacciones": [
      {
        "n": "Parry",
        "d": "Suma +3 a su CA contra un ataque que le impacte (debe ver al atacante y llevar arma cuerpo a cuerpo)."
      }
    ]
  },
  {
    "name": "Ogro",
    "cr": 2,
    "xp": 450,
    "type": "gigante",
    "ca": 11,
    "pg": 59,
    "size": "G",
    "entornos": [
      "bosque",
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Gigante",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 8",
    "fue": 19,
    "des": 8,
    "con": 16,
    "int": 5,
    "sab": 7,
    "car": 7,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Garrote",
        "d": "+6, 5 pies. 13 (2d8+4) contundente."
      },
      {
        "n": "Jabalina",
        "d": "+6, 5/30 pies. 11 (2d6+4) perforante."
      }
    ]
  },
  {
    "name": "Vampiro (Señor)",
    "cr": 13,
    "xp": 10000,
    "type": "muerto",
    "ca": 16,
    "pg": 144,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto (cambiaformas)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 17",
    "fue": 18,
    "des": 18,
    "con": 18,
    "int": 17,
    "sab": 15,
    "car": 18,
    "tps": "DES +9, SAB +7, CAR +9",
    "habilidades": "Perspicacia +7, Percepción +7, Persuasión +9, Sigilo +9",
    "inmunidades": "Veneno; resist. necrótico, no mágico no plateado",
    "rasgos": [
      {
        "n": "Regeneración",
        "d": "Recupera 20 HP/turno si tiene ≥1 HP y no en luz solar/agua corriente."
      },
      {
        "n": "Cambiaformas",
        "d": "Puede transformarse en murciélago Pequeño o niebla gaseosa."
      },
      {
        "n": "Debilidades del vampiro",
        "d": "Ajo repele. Luz solar: 20 radiante/turno + desventaja. Agua corriente: 20 ácido/turno al cruzar. Estaca: reduce a 1 HP (no mata). No puede entrar en residencia sin invitación."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque (forma vampiro)",
        "d": "Dos ataques: uno mordisco + uno garras o desarmado."
      },
      {
        "n": "Garras",
        "d": "+9, 5 pies. 8 (1d8+4) cortante. Aprehende (escapar CD 18)."
      },
      {
        "n": "Mordisco",
        "d": "+9, 5 pies (objetivo aprehendido/incapacitado/consentidor). 7 (1d6+4) perforante + 10 (3d6) necrótico. HP máx reducido en necrótico causado. Vampiro recupera esos HP. Si reduce HP máx a 0: muere y se levanta como vampiro secuaz."
      }
    ],
    "reacciones": [
      {
        "n": "Encanto vampírico",
        "d": "Cuando una criatura lo mira: puede usar su reacción para intentar encantar (TS SAB CD 17). Si falla, trata al vampiro como amigo 24h."
      }
    ]
  },
  {
    "name": "Aboleth",
    "cr": 10,
    "xp": 5900,
    "type": "monstruo",
    "ca": 17,
    "pg": 135,
    "size": "E",
    "entornos": [
      "pantano",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Aberración",
    "alineacion": "Legal Malvado",
    "vel": "10 pies, nada 40 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 20",
    "fue": 21,
    "des": 9,
    "con": 15,
    "int": 18,
    "sab": 15,
    "car": 18,
    "tps": "CON +6, INT +8, SAB +6, CAR +8",
    "habilidades": "Historia +12, Percepción +10",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      },
      {
        "n": "Moco",
        "d": "Criatura que toque al aboleth: TS CON CD 14 o infectada. Fuera del agua: 6 (1d12) ácido/turno hasta curación."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres tentáculos."
      },
      {
        "n": "Tentáculo",
        "d": "+9, 10 pies. 12 (2d6+5) contundente. TS CON CD 14 o infectada con moco."
      },
      {
        "n": "Cola",
        "d": "+9, 10 pies. 15 (3d6+5) contundente."
      },
      {
        "n": "Esclavizar (3/día)",
        "d": "Criatura a 30 pies que lo vea: TS SAB CD 14 o encantada 24h. Puede emitir órdenes telepáticamente."
      }
    ]
  },
  {
    "name": "Rakshasa",
    "cr": 13,
    "xp": 10000,
    "type": "infernal",
    "ca": 16,
    "pg": 110,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Infernal",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión ciega 30 pies, PP 18",
    "fue": 14,
    "des": 17,
    "con": 18,
    "int": 13,
    "sab": 16,
    "car": 20,
    "tps": "—",
    "habilidades": "Engaño +10, Perspicacia +8",
    "inmunidades": "No mágico; hechizos de nivel 6 o inferior no le afectan",
    "rasgos": [
      {
        "n": "Mente limitada",
        "d": "Solo puede ser objetivo de conjuro si el lanzador supera TS INT CD 15."
      },
      {
        "n": "Armas mágicas",
        "d": "Sus ataques son mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 9 (2d6+2) cortante. TS CON CD 15 o maldición (no puede recuperar HP hasta retirada de maldición)."
      },
      {
        "n": "Conjuros (CAR CD 18)",
        "d": "A voluntad: detectar pensamientos, disfrazarse, ilusión mayor, Mage Hand. 3/día: encantar persona, vuelo, invisibilidad. 1/día: dominación de persona, verdadera polimorfosis."
      }
    ]
  },
  {
    "name": "Bandido",
    "cr": 0.125,
    "xp": 25,
    "type": "pnj",
    "ca": 12,
    "pg": 11,
    "size": "M",
    "entornos": [
      "ciudad",
      "bosque",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 11",
    "fue": 11,
    "des": 12,
    "con": 12,
    "int": 10,
    "sab": 10,
    "car": 10,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Cimitarra",
        "d": "+3, 5 pies. 4 (1d6+1) cortante."
      },
      {
        "n": "Arco ligero",
        "d": "+3, 80/320 pies. 5 (1d8+1) perforante."
      }
    ]
  },
  {
    "name": "Capitán Bandido",
    "cr": 2,
    "xp": 450,
    "type": "pnj",
    "ca": 15,
    "pg": 65,
    "size": "M",
    "entornos": [
      "ciudad",
      "bosque",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 11",
    "fue": 15,
    "des": 14,
    "con": 14,
    "int": 14,
    "sab": 11,
    "car": 14,
    "tps": "—",
    "habilidades": "Atletismo +4, Engaño +4",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos espadas largas o dos dagas."
      },
      {
        "n": "Espada larga",
        "d": "+4, 5 pies. 6 (1d8+2) cortante."
      },
      {
        "n": "Daga",
        "d": "+4, 5/20 pies. 4 (1d4+2) perforante."
      }
    ],
    "reacciones": [
      {
        "n": "Parry",
        "d": "+2 CA contra un ataque (debe ver al atacante y llevar arma cuerpo a cuerpo)."
      }
    ]
  },
  {
    "name": "Soldado",
    "cr": 0.5,
    "xp": 100,
    "type": "pnj",
    "ca": 16,
    "pg": 16,
    "size": "M",
    "entornos": [
      "ciudad",
      "exterior",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Legal Neutral",
    "vel": "30 pies",
    "sentidos": "PP 10",
    "fue": 13,
    "des": 12,
    "con": 12,
    "int": 10,
    "sab": 10,
    "car": 10,
    "tps": "—",
    "habilidades": "Atletismo +3, Percepción +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Formación cerrada",
        "d": "Mientras esté adyacente a al menos un aliado, no puede ser derribado ni forzado a moverse."
      }
    ],
    "acciones": [
      {
        "n": "Lanza",
        "d": "+3, 5 pies o 20/60 pies. 4 (1d6+1) perforante."
      },
      {
        "n": "Espada corta",
        "d": "+3, 5 pies. 4 (1d6+1) perforante."
      }
    ]
  },
  {
    "name": "Sargento",
    "cr": 3,
    "xp": 700,
    "type": "pnj",
    "ca": 18,
    "pg": 52,
    "size": "M",
    "entornos": [
      "ciudad",
      "exterior",
      "cualquiera"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Legal Neutral",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 16,
    "des": 13,
    "con": 14,
    "int": 10,
    "sab": 12,
    "car": 12,
    "tps": "—",
    "habilidades": "Atletismo +5, Intimidación +3, Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Formación cerrada",
        "d": "Adyacente a aliado: no puede ser derribado ni forzado a moverse."
      },
      {
        "n": "Espíritu de mando",
        "d": "Aliados a 30 pies no pueden ser asustados mientras el sargento esté consciente."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Espada larga",
        "d": "+5, 5 pies. 7 (1d8+3) cortante."
      },
      {
        "n": "Escudo",
        "d": "+5, 5 pies. 5 (1d4+3) contundente. TS FUE CD 13 o derriba."
      }
    ],
    "reacciones": [
      {
        "n": "Proteger al flanco",
        "d": "Cuando aliado adyacente es golpeado: reduce el daño en 5."
      }
    ]
  },
  {
    "name": "Mercenario",
    "cr": 1,
    "xp": 200,
    "type": "pnj",
    "ca": 14,
    "pg": 32,
    "size": "M",
    "entornos": [
      "ciudad",
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Neutral",
    "vel": "30 pies",
    "sentidos": "PP 11",
    "fue": 14,
    "des": 14,
    "con": 14,
    "int": 10,
    "sab": 10,
    "car": 10,
    "tps": "—",
    "habilidades": "Atletismo +4, Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Combatiente experimentado",
        "d": "Si empieza su turno con ventaja en el ataque, inflige +1d6 extra al impactar."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Hacha de mano",
        "d": "+4, 5 pies. 6 (1d6+2) cortante."
      },
      {
        "n": "Arco corto",
        "d": "+4, 80/320 pies. 5 (1d6+2) perforante."
      }
    ]
  },
  {
    "name": "Líder Mercenario",
    "cr": 4,
    "xp": 1100,
    "type": "pnj",
    "ca": 16,
    "pg": 78,
    "size": "M",
    "entornos": [
      "ciudad",
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Neutral",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 17,
    "des": 15,
    "con": 16,
    "int": 12,
    "sab": 12,
    "car": 14,
    "tps": "—",
    "habilidades": "Atletismo +5, Intimidación +4, Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Combatiente experimentado",
        "d": "Con ventaja en ataque: +1d6 extra."
      },
      {
        "n": "Maniobra de batalla",
        "d": "1/turno puede ordenar a un aliado adyacente usar reacción para un ataque extra."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Espada de mano y media",
        "d": "+5, 5 pies. 8 (1d10+3) cortante."
      },
      {
        "n": "Arco largo",
        "d": "+4, 150/600 pies. 7 (1d8+3) perforante."
      }
    ],
    "reacciones": [
      {
        "n": "Contraataque",
        "d": "Cuando falla un ataque contra él: puede atacar al atacante con su arma cuerpo a cuerpo."
      }
    ]
  },
  {
    "name": "Asesino",
    "cr": 8,
    "xp": 3900,
    "type": "pnj",
    "ca": 15,
    "pg": 78,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 10",
    "fue": 11,
    "des": 16,
    "con": 14,
    "int": 13,
    "sab": 11,
    "car": 10,
    "tps": "—",
    "habilidades": "Acrobacias +6, Engaño +3, Percepción +3, Sigilo +9",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Ataque en astucia",
        "d": "Una vez por turno, si tiene ventaja o un aliado adyacente al objetivo no incapacitado: +4d6 daño extra al impactar."
      },
      {
        "n": "Veneno de contacto",
        "d": "Sus armas están impregnadas de veneno. Al inicio del combate: TS CON CD 15 o envenenado 1 hora (puede repetir TS al inicio de cada turno)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos dagas o un arco corto."
      },
      {
        "n": "Daga",
        "d": "+6, 5/20 pies. 6 (1d4+3) perforante + 14 (4d6) veneno."
      },
      {
        "n": "Arco corto",
        "d": "+6, 80/320 pies. 6 (1d6+3) perforante + 7 (2d6) veneno."
      }
    ],
    "reacciones": [
      {
        "n": "Esquiva ágil",
        "d": "Cuando recibe daño de un ataque que pueda ver: reduce el daño en 1d6+3."
      }
    ]
  },
  {
    "name": "Guardia",
    "cr": 0.125,
    "xp": 25,
    "type": "pnj",
    "ca": 16,
    "pg": 11,
    "size": "M",
    "entornos": [
      "ciudad",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Legal Neutral",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 13,
    "des": 12,
    "con": 12,
    "int": 10,
    "sab": 11,
    "car": 10,
    "tps": "—",
    "habilidades": "Percepción +2",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Lanza",
        "d": "+3, 5 pies o 20/60 pies. 4 (1d6+1) perforante."
      }
    ]
  },
  {
    "name": "Mago Iniciado",
    "cr": 1,
    "xp": 200,
    "type": "pnj",
    "ca": 12,
    "pg": 22,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Cualquiera",
    "vel": "30 pies",
    "sentidos": "PP 10",
    "fue": 9,
    "des": 14,
    "con": 11,
    "int": 14,
    "sab": 10,
    "car": 11,
    "tps": "—",
    "habilidades": "Arcanos +4, Historia +4",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Bastón",
        "d": "+2, 5 pies. 2 (1d4) contundente."
      },
      {
        "n": "Conjuros (INT CD 12, +4)",
        "d": "Trucos (a voluntad): magia de manos, misil de fuego, choque de truenos. Nv1 (2): misil mágico, escudo. Nv2 (1): invisibilidad, misil ácido."
      }
    ]
  },
  {
    "name": "Sacerdote",
    "cr": 2,
    "xp": 450,
    "type": "pnj",
    "ca": 13,
    "pg": 27,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Cualquiera",
    "vel": "30 pies",
    "sentidos": "PP 13",
    "fue": 10,
    "des": 10,
    "con": 12,
    "int": 13,
    "sab": 16,
    "car": 13,
    "tps": "—",
    "habilidades": "Medicina +7, Persuasión +3, Religión +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Lanzamiento divino",
        "d": "Los trucos de daño infligen +2d8 daño radiante o necrótico (según deidad)."
      }
    ],
    "acciones": [
      {
        "n": "Maza",
        "d": "+2, 5 pies. 3 (1d6) contundente."
      },
      {
        "n": "Conjuros divinos (SAB CD 13, +5)",
        "d": "Trucos: llama sagrada (2d8 radiante CD 13), guía, resistir. Nv1 (4): curar heridas, santuario, palabra de curación. Nv2 (3): restaurar espíritu, zona de verdad, silencio."
      }
    ]
  },
  {
    "name": "Caballero",
    "cr": 3,
    "xp": 700,
    "type": "pnj",
    "ca": 18,
    "pg": 52,
    "size": "M",
    "entornos": [
      "ciudad",
      "exterior",
      "cualquiera"
    ],
    "role": "guardian",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Legal Bueno",
    "vel": "30 pies",
    "sentidos": "PP 10",
    "fue": 16,
    "des": 11,
    "con": 14,
    "int": 11,
    "sab": 11,
    "car": 15,
    "tps": "—",
    "habilidades": "Atletismo +5, Historia +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Valentía",
        "d": "Ventaja en TS contra asustado."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos espadas largas."
      },
      {
        "n": "Espada larga",
        "d": "+5, 5 pies. 7 (1d8+3) cortante."
      },
      {
        "n": "Arco pesado",
        "d": "+2, 100/400 pies. 5 (1d10) perforante."
      }
    ],
    "reacciones": [
      {
        "n": "Proteger aliado",
        "d": "Cuando un aliado adyacente es atacado: puede ser él el objetivo del ataque en su lugar."
      }
    ]
  },
  {
    "name": "Explorador",
    "cr": 0.5,
    "xp": 100,
    "type": "pnj",
    "ca": 13,
    "pg": 16,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Neutral",
    "vel": "30 pies",
    "sentidos": "PP 14",
    "fue": 11,
    "des": 14,
    "con": 12,
    "int": 11,
    "sab": 13,
    "car": 11,
    "tps": "—",
    "habilidades": "Naturaleza +4, Percepción +5, Sigilo +6, Supervivencia +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Terreno natural",
        "d": "El movimiento por terreno difícil en su terreno favorito no cuesta movimiento extra."
      },
      {
        "n": "Emboscador natural",
        "d": "En el primer turno del combate tiene ventaja en tiradas de ataque contra criaturas sorprendidas."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques con daga o arco."
      },
      {
        "n": "Espada corta",
        "d": "+4, 5 pies. 5 (1d6+2) perforante."
      },
      {
        "n": "Arco largo",
        "d": "+4, 150/600 pies. 6 (1d8+2) perforante."
      }
    ]
  },
  {
    "name": "Jefe de Bandidos",
    "cr": 5,
    "xp": 1800,
    "type": "pnj",
    "ca": 15,
    "pg": 84,
    "size": "M",
    "entornos": [
      "ciudad",
      "bosque",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Caótico Neutral",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 16,
    "des": 16,
    "con": 16,
    "int": 14,
    "sab": 12,
    "car": 16,
    "tps": "—",
    "habilidades": "Atletismo +5, Engaño +5, Intimidación +5, Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Acción bonus agresiva",
        "d": "Puede usar acción bonus para cargar hasta su velocidad hacia un enemigo visible."
      },
      {
        "n": "Coordinación criminal",
        "d": "Los aliados adyacentes obtienen +1 a sus tiradas de ataque."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Cimitarra",
        "d": "+5, 5 pies. 6 (1d6+3) cortante."
      },
      {
        "n": "Daga",
        "d": "+5, 5/20 pies. 5 (1d4+3) perforante."
      }
    ],
    "reacciones": [
      {
        "n": "Parada de cuchillo",
        "d": "+3 CA contra ataque (requiere ver atacante y tener arma cuerpo a cuerpo)."
      }
    ]
  },
  {
    "name": "Arpía",
    "cr": 1,
    "xp": 200,
    "type": "monstruo",
    "ca": 11,
    "pg": 38,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "20 pies, vuela 40 pies",
    "sentidos": "PP 10",
    "fue": 12,
    "des": 13,
    "con": 12,
    "int": 7,
    "sab": 10,
    "car": 13,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras."
      },
      {
        "n": "Garra",
        "d": "+3, 5 pies. 6 (2d4+1) cortante."
      },
      {
        "n": "Canto seductor",
        "d": "Criatura a 300 pies que oiga el canto: TS SAB CD 11 o encantada. Debe usar su movimiento para acercarse a la arpía. Puede repetir TS al final de cada turno."
      }
    ]
  },
  {
    "name": "Arpía Lider",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 13,
    "pg": 58,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "20 pies, vuela 40 pies",
    "sentidos": "PP 11",
    "fue": 14,
    "des": 16,
    "con": 14,
    "int": 9,
    "sab": 12,
    "car": 16,
    "tps": "—",
    "habilidades": "Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Canto maestro",
        "d": "Su canto afecta a todas las criaturas en 300 pies simultáneamente (TS SAB CD 13)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras."
      },
      {
        "n": "Garra",
        "d": "+4, 5 pies. 7 (2d4+2) cortante."
      },
      {
        "n": "Canto seductor maestro",
        "d": "Hasta 3 criaturas a 300 pies: TS SAB CD 13 o encantadas. Acción bonus para redirigir a víctimas encantadas hacia los aliados."
      }
    ]
  },
  {
    "name": "Coatl",
    "cr": 4,
    "xp": 1100,
    "type": "monstruo",
    "ca": 19,
    "pg": 97,
    "size": "M",
    "entornos": [
      "exterior",
      "bosque",
      "cualquiera"
    ],
    "role": "guardian",
    "tipo_str": "Mediana Celestial",
    "alineacion": "Legal Bueno",
    "vel": "30 pies, vuela 90 pies",
    "sentidos": "Visión ciega 30 pies, PP 14",
    "fue": 16,
    "des": 20,
    "con": 17,
    "int": 18,
    "sab": 20,
    "car": 18,
    "tps": "CON +5, SAB +7, CAR +6",
    "habilidades": "Percepción +7",
    "inmunidades": "Psíquico; veneno, encantado",
    "rasgos": [
      {
        "n": "Armas mágicas",
        "d": "Sus ataques son mágicos."
      },
      {
        "n": "Mente protegida",
        "d": "Inmune a lectura de pensamientos e influencia psíquica."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+6, 5 pies. 4 (1d4+2) perforante. TS CON CD 13: 13 (3d8) veneno; si falla por 5+: también dormido 1d4 horas."
      },
      {
        "n": "Constricción",
        "d": "+6, 10 pies. 10 (2d6+3) contundente. Aprehende y restringe (escapar CD 15)."
      },
      {
        "n": "Conjuros (SAB CD 15, +7)",
        "d": "A voluntad: detectar magia, ilusión menor. 3/día: curar heridas, lenguas, veneno neutralizado. 1/día: soñar, plaga de insectos."
      }
    ]
  },
  {
    "name": "Cocatriz",
    "cr": 0.5,
    "xp": 100,
    "type": "monstruo",
    "ca": 11,
    "pg": 27,
    "size": "P",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Pequeña Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "20 pies, vuela 40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 6,
    "des": 12,
    "con": 12,
    "int": 2,
    "sab": 13,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+3, 5 pies. 3 (1d4+1) perforante. TS CON CD 11: restringida (petrificándose). Si ya restringida: petrificada 24h."
      }
    ]
  },
  {
    "name": "Grifo",
    "cr": 2,
    "xp": 450,
    "type": "monstruo",
    "ca": 12,
    "pg": 59,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "30 pies, vuela 80 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 15",
    "fue": 18,
    "des": 15,
    "con": 16,
    "int": 2,
    "sab": 13,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Sentidos agudos",
        "d": "Ventaja en Percepción basada en vista, olfato u oído."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un pico y dos garras."
      },
      {
        "n": "Pico",
        "d": "+6, 5 pies. 9 (1d10+4) perforante."
      },
      {
        "n": "Garra",
        "d": "+6, 5 pies. 11 (2d6+4) cortante."
      }
    ]
  },
  {
    "name": "Hipogrifo",
    "cr": 1,
    "xp": 200,
    "type": "monstruo",
    "ca": 11,
    "pg": 19,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "40 pies, vuela 60 pies",
    "sentidos": "PP 13",
    "fue": 17,
    "des": 13,
    "con": 13,
    "int": 2,
    "sab": 12,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Sentidos agudos",
        "d": "Ventaja en Percepción por vista u oído."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un pico y dos garras."
      },
      {
        "n": "Pico",
        "d": "+5, 5 pies. 8 (1d10+3) perforante."
      },
      {
        "n": "Garras",
        "d": "+5, 5 pies. 10 (2d6+3) cortante."
      }
    ]
  },
  {
    "name": "Golem de Piedra",
    "cr": 10,
    "xp": 5900,
    "type": "constructo",
    "ca": 17,
    "pg": 178,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "guardian",
    "tipo_str": "Grande Constructo",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 10",
    "fue": 22,
    "des": 9,
    "con": 20,
    "int": 3,
    "sab": 11,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico; no mágico",
    "rasgos": [
      {
        "n": "Inmunidad a conjuros",
        "d": "Inmune a conjuros de nivel 3 o inferior. Los de nivel 4+ deben superar TS INT CD 16 para afectarle."
      },
      {
        "n": "Furia del gólem",
        "d": "Si recibe daño de fuego durante un turno: sus ataques infligen +1d6 fuego hasta el final de su siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos puñetazos."
      },
      {
        "n": "Puñetazo",
        "d": "+8, 5 pies. 19 (3d8+6) contundente. TS FUE CD 16 o derriba."
      },
      {
        "n": "Retardar (Rec. 5-6)",
        "d": "Criaturas en radio 10 pies: TS SAB CD 17 o ralentizadas 1 minuto (velocidad a la mitad, no reacciones, solo 1 acción)."
      }
    ]
  },
  {
    "name": "Espectro",
    "cr": 1,
    "xp": 200,
    "type": "muerto",
    "ca": 12,
    "pg": 22,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "50 pies (vuela, sin tocar el suelo)",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 1,
    "des": 14,
    "con": 11,
    "int": 10,
    "sab": 10,
    "car": 11,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, necrótico; resist. ácido/fuego/relámpago/trueno; no mágico",
    "rasgos": [
      {
        "n": "Forma incorpórea",
        "d": "Puede moverse a través de objetos (cuesta movimiento extra). Si termina dentro, recibe 5 de fuerza."
      },
      {
        "n": "Sensibilidad solar",
        "d": "Desventaja en ataques en luz solar."
      }
    ],
    "acciones": [
      {
        "n": "Drenaje de vida",
        "d": "+4, 5 pies. 10 (3d6) necrótico. TS CON CD 10 o HP máx reducido en ese valor hasta descanso largo. Si cae a 0 HP máx: muere y se levanta como espectro bajo el control del atacante."
      }
    ]
  },
  {
    "name": "Sombra",
    "cr": 0.5,
    "xp": 100,
    "type": "muerto",
    "ca": 12,
    "pg": 16,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 6,
    "des": 14,
    "con": 13,
    "int": 6,
    "sab": 10,
    "car": 8,
    "tps": "—",
    "habilidades": "Sigilo +4",
    "inmunidades": "Veneno, necrótico; resist. ácido/fuego/relámpago/trueno; no mágico",
    "rasgos": [
      {
        "n": "Vulnerabilidad a luz",
        "d": "Desventaja en ataques y Percepción basada en vista en luz brillante."
      },
      {
        "n": "Forma en las sombras",
        "d": "En luz tenue u oscuridad: puede esconderse."
      }
    ],
    "acciones": [
      {
        "n": "Drenaje de Fuerza",
        "d": "+4, 5 pies. 9 (2d6+2) necrótico. FUE reducida en 1d4. Si FUE llega a 0: muere y se levanta como Sombra en 1 hora bajo control del que la mató."
      }
    ]
  },
  {
    "name": "Cockatriz (Rey)",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 13,
    "pg": 52,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "20 pies, vuela 60 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 10,
    "des": 15,
    "con": 14,
    "int": 3,
    "sab": 14,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Canto de alerta",
        "d": "Los cockatrices a 100 pies obtienen ventaja en Percepción mientras este esté vivo."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos mordiscos."
      },
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 4 (1d4+2) perforante. TS CON CD 12: restringida. Si ya restringida: petrificada 24h."
      }
    ]
  },
  {
    "name": "Ánimas de la Horca",
    "cr": 4,
    "xp": 1100,
    "isBoss": true,
    "nivelMin": 4,
    "nivelMax": 4,
    "type": "muerto",
    "ca": 13,
    "pg": 82,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, vuela 60 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 14,
    "des": 16,
    "con": 14,
    "int": 13,
    "sab": 14,
    "car": 16,
    "tps": "SAB +4, CAR +5",
    "habilidades": "Percepción +4, Intimidación +5",
    "inmunidades": "Veneno, necrótico",
    "rasgos": [
      {
        "n": "Resistencia de no-muerto",
        "d": "Resist. contundente, perforante y cortante de armas no mágicas."
      },
      {
        "n": "Aura maldita",
        "d": "Criaturas a 10 pies al inicio de su turno: TS SAB CD 13 o desventaja en ataques hasta inicio del siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de toque espectral."
      },
      {
        "n": "Toque espectral",
        "d": "+5, 5 pies. 14 (3d6+4) necrótico. HP máx reducido en la mitad del daño causado."
      },
      {
        "n": "Lamento de condena (Rec. 5-6)",
        "d": "Todos a 30 pies: TS SAB CD 13 o asustados 1 minuto. Asustado: velocidad 0."
      }
    ],
    "descripcionBoss": "Tres almas condenadas fusionadas en un solo tormento. Ejecutados injustamente, ahora arrastran su sufrimiento como un látigo de maldición.",
    "porQueEsReto": "Su Aura Maldita castiga cada turno y su reducción de HP máx puede matar a PJs de nivel bajo antes de que puedan reaccionar."
  },
  {
    "name": "El Carnicero de Carne",
    "cr": 4,
    "xp": 1100,
    "isBoss": true,
    "nivelMin": 4,
    "nivelMax": 4,
    "type": "constructo",
    "ca": 11,
    "pg": 93,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Constructo",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 19,
    "des": 9,
    "con": 18,
    "int": 6,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico, encantado; inmune conjuros niveles 1-2",
    "rasgos": [
      {
        "n": "Furia del gólem",
        "d": "Si recibe daño de fuego: +2d6 daño en todos sus ataques hasta fin de su siguiente turno."
      },
      {
        "n": "Rechazo de abjuración",
        "d": "Si es objetivo de conjuro de abjuración CD <13: el conjuro falla y el gólem recupera 10 HP."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos puñetazos."
      },
      {
        "n": "Puñetazo",
        "d": "+6, 5 pies. 13 (2d8+4) contundente. TS FUE CD 14 o derriba."
      },
      {
        "n": "Aplastamiento (Rec. 5-6)",
        "d": "Una criatura adyacente derribada: +27 (6d8) contundente adicional. TS CON CD 15 o queda a 0 HP independientemente del daño."
      }
    ],
    "descripcionBoss": "Un gólem de carne construido por un mago demente usando partes de decenas de víctimas. Aún grita con todas las voces de sus componentes.",
    "porQueEsReto": "Inmune a conjuros de bajo nivel, casi indestructible con sus 93 HP y puede matar de un golpe a un PJ derribado."
  },
  {
    "name": "Señora de los Pantanos",
    "cr": 4,
    "xp": 1100,
    "isBoss": true,
    "nivelMin": 4,
    "nivelMax": 4,
    "type": "monstruo",
    "ca": 17,
    "pg": 82,
    "size": "M",
    "entornos": [
      "pantano",
      "bosque"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Feérico (hag)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 18,
    "des": 12,
    "con": 16,
    "int": 14,
    "sab": 15,
    "car": 16,
    "tps": "—",
    "habilidades": "Arcanos +4, Engaño +5, Percepción +4, Sigilo +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Coven de una sola",
        "d": "Puede lanzar hasta 3 conjuros por turno si está en su territorio."
      },
      {
        "n": "Imitación maestra",
        "d": "Puede imitar cualquier voz o apariencia. PP Perspicacia CD 20 para detectar."
      },
      {
        "n": "Regeneración del pantano",
        "d": "Recupera 5 HP al inicio del turno si está a 30 pies de agua."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras o un conjuro + una garra."
      },
      {
        "n": "Garra",
        "d": "+6, 5 pies. 15 (2d10+4) cortante."
      },
      {
        "n": "Conjuros (CAR CD 14)",
        "d": "A voluntad: disfrazarse, oscuridad. 3/día: encantar persona, miedo, ralentizar. 1/día: polimorfar (en otro humanoide)."
      }
    ],
    "descripcionBoss": "Una hag verde que ha acumulado décadas de poder en su pantano. Nadie que entre sale igual... si sale.",
    "porQueEsReto": "Combinación de alta CA, regeneración, polimorfar como escape y conjuros de control masivo. Puede dividir al grupo con Miedo y Ralentizar."
  },
  {
    "name": "Capitán de los Muertos",
    "cr": 5,
    "xp": 1800,
    "isBoss": true,
    "nivelMin": 4,
    "nivelMax": 4,
    "type": "muerto",
    "ca": 18,
    "pg": 97,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 14",
    "fue": 18,
    "des": 13,
    "con": 18,
    "int": 12,
    "sab": 14,
    "car": 16,
    "tps": "FUE +6, CON +6, SAB +4, CAR +5",
    "habilidades": "Historia +3, Intimidación +5, Percepción +4",
    "inmunidades": "Veneno; resist. necrótico, no mágico no plateado",
    "rasgos": [
      {
        "n": "Aura de mando no-muerto",
        "d": "No-muertos a 30 pies: +2 a tiradas de ataque y no pueden ser asustados."
      },
      {
        "n": "Regeneración marcial",
        "d": "Recupera 10 HP inicio turno mientras haya al menos otro no-muerto en combate."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques (espada + escudo bash + drenaje)."
      },
      {
        "n": "Espada larga espectral",
        "d": "+6, 5 pies. 9 (1d8+5) cortante + 7 (2d6) necrótico."
      },
      {
        "n": "Bash de escudo",
        "d": "+6, 5 pies. 6 (1d4+4) contundente. TS FUE CD 14 o derriba."
      },
      {
        "n": "Drenaje de vida",
        "d": "+6, 5 pies. 9 (2d8) necrótico. HP máx reducido hasta descanso largo."
      }
    ],
    "reacciones": [
      {
        "n": "Parry espectral",
        "d": "+3 CA contra ataque que le impacte."
      }
    ],
    "descripcionBoss": "Un general que se negó a morir hasta ver su misión cumplida. Ahora ya no recuerda cuál era esa misión, pero sigue luchando.",
    "porQueEsReto": "CA 18, multiataque de 3 golpes, regenera mientras haya aliados, y eleva a todos los no-muertos cercanos. Difícil de matar sin plan."
  },
  {
    "name": "El Soñador Abolido",
    "cr": 5,
    "xp": 1800,
    "isBoss": true,
    "nivelMin": 4,
    "nivelMax": 4,
    "type": "monstruo",
    "ca": 14,
    "pg": 85,
    "size": "G",
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "role": "jefe",
    "tipo_str": "Grande Aberración",
    "alineacion": "Caótico Malvado",
    "vel": "10 pies, nada 40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14, telepatía 120 pies",
    "fue": 16,
    "des": 10,
    "con": 16,
    "int": 15,
    "sab": 14,
    "car": 17,
    "tps": "INT +4, SAB +4, CAR +5",
    "habilidades": "Percepción +6, Perspicacia +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Visión verdadera",
        "d": "Ve en oscuridad total, invisible y plano etéreo a 30 pies."
      },
      {
        "n": "Psique invasora",
        "d": "Cada vez que una criatura falle una TS contra sus conjuros: sufre 5 daño psíquico extra."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos tentáculos o dos conjuros."
      },
      {
        "n": "Tentáculo",
        "d": "+5, 10 pies. 9 (1d12+3) contundente. Aprehende (CD 13)."
      },
      {
        "n": "Conjuros (CAR CD 13)",
        "d": "A voluntad: detectar pensamientos, mensaje. 3/día: confusión, miedo, suggestión. 1/día: dominar monstruo."
      }
    ],
    "descripcionBoss": "Una mente antigua atrapada en un cuerpo aberrante, que sueña con devorar todo pensamiento organizado. Su sola presencia distorsiona la realidad.",
    "porQueEsReto": "Dominar Monstruo puede robar a un PJ del grupo por 1 hora. Confusión y Miedo combinados deshacen cualquier formación táctica."
  },
  {
    "name": "El Gólem de Hueso",
    "cr": 6,
    "xp": 2300,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "constructo",
    "ca": 13,
    "pg": 115,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Grande Constructo",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 20,
    "des": 16,
    "con": 18,
    "int": 3,
    "sab": 8,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico, encantado, paralizado, asustado",
    "rasgos": [
      {
        "n": "Regeneración de huesos",
        "d": "Al inicio de su turno recupera 10 HP. Si recibe daño de contundente no recupera ese turno."
      },
      {
        "n": "Escudo de fragmentos",
        "d": "Primera vez que recibe daño en cada turno: reduce el daño en 1d10."
      },
      {
        "n": "Explosion de huesos (pasivo)",
        "d": "Cuando muere: fragmentos en radio 10 pies. TS DES CD 14: 18 (4d8) perforante."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques de garra."
      },
      {
        "n": "Garra",
        "d": "+7, 10 pies. 13 (2d8+4) perforante."
      },
      {
        "n": "Lanzar fragmentos (Rec. 5-6)",
        "d": "Todos a 20 pies en línea recta: TS DES CD 15. Fallo: 21 (6d6) perforante. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Un colosal constructo ensamblado con los huesos de cientos de guerreros caídos, reanimado por magia antigua que nadie recuerda cómo detener.",
    "porQueEsReto": "Regenera hasta que recibe contundente, mata al morir, y sus 115 HP aguantan mucho. Fuerza al grupo a cambiar tácticas a mitad del combate."
  },
  {
    "name": "Zargoth el Devorador",
    "cr": 6,
    "xp": 2300,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "monstruo",
    "ca": 15,
    "pg": 127,
    "size": "G",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "jefe",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 15",
    "fue": 20,
    "des": 14,
    "con": 20,
    "int": 8,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Frenesí sanguinario",
        "d": "Cuando un aliado cae a 0 HP: el devorador obtiene ventaja en todos sus ataques hasta fin de su siguiente turno."
      },
      {
        "n": "Piel gruesa",
        "d": "Resistencia al daño contundente, cortante y perforante de armas no mágicas."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques: dos garras y un mordisco."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 13 (2d8+4) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+7, 10 pies. 18 (3d10+2) perforante. Si el objetivo tiene ≤30 HP: tragado (ciego, restringido, 14 (4d6) ácido/turno)."
      },
      {
        "n": "Sacudida (Rec. 5-6)",
        "d": "Todos a 10 pies: TS FUE CD 15 o lanzados hasta 20 pies y derribados."
      }
    ],
    "descripcionBoss": "Una criatura que ha devorado a veinte aventureros antes que ellos. Su vientre aún mueve levemente.",
    "porQueEsReto": "Puede tragar a un PJ vivo, tiene resistencia a armas no mágicas, y su frenesí sanguinario se activa cuanto más pierde el grupo."
  },
  {
    "name": "Duquesa Umbral",
    "cr": 7,
    "xp": 2900,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "infernal",
    "ca": 16,
    "pg": 110,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, vuela 40 pies",
    "sentidos": "Visión ciega 30 pies, oscuridad 120 pies, PP 16",
    "fue": 16,
    "des": 18,
    "con": 16,
    "int": 18,
    "sab": 16,
    "car": 20,
    "tps": "INT +7, SAB +6, CAR +8",
    "habilidades": "Engaño +11, Perspicacia +6, Persuasión +8",
    "inmunidades": "Veneno, fuego",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      },
      {
        "n": "Aura de seducción",
        "d": "Criatura humanoide que empiece turno a 15 pies: TS SAB CD 16 o no puede atacar a la Duquesa ese turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques o un hechizo + un ataque."
      },
      {
        "n": "Toque del vacío",
        "d": "+7, 5 pies. 14 (3d6+4) necrótico + TS CON CD 15 o max HP reducido en 10 hasta descanso largo."
      },
      {
        "n": "Conjuros (CAR CD 16)",
        "d": "A voluntad: encantar persona. 3/día: sugestión, miedo, invisibilidad. 1/día: dominar persona, banimiento."
      }
    ],
    "reacciones": [
      {
        "n": "Escape infernal",
        "d": "Cuando es golpeada: puede teletransportarse hasta 30 pies a espacio libre que pueda ver."
      }
    ],
    "descripcionBoss": "Una noble del Infierno que disfruta corrompiendo mortales. Nunca pelea sin ventaja absoluta. Si la situación se tuerce, huye y vuelve.",
    "porQueEsReto": "Su Aura impide atacarla, Banimiento saca a un PJ del combate, y su Escape Infernal hace imposible prenderla. Requiere coordinación perfecta."
  },
  {
    "name": "El Verdugo Eterno",
    "cr": 7,
    "xp": 2900,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "muerto",
    "ca": 18,
    "pg": 127,
    "size": "G",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Grande No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 13",
    "fue": 22,
    "des": 12,
    "con": 20,
    "int": 6,
    "sab": 10,
    "car": 8,
    "tps": "FUE +8, CON +8",
    "habilidades": "Atletismo +8",
    "inmunidades": "Veneno, frío; resist. necrótico",
    "rasgos": [
      {
        "n": "Imparable",
        "d": "Al inicio de su turno puede romper aprehensiones y deshacer efectos de empuje sin acción."
      },
      {
        "n": "No caerá",
        "d": "Inmune a la condición derribado. Si algo le debería derribar: solo queda restringido 1 turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques con su hacha gigante."
      },
      {
        "n": "Hacha gigante espectral",
        "d": "+8, 10 pies. 18 (2d12+5) cortante + 9 (2d8) frío."
      },
      {
        "n": "Ejecución (Rec. 5-6)",
        "d": "Una criatura a 10 pies con ≤40 HP: TS CON CD 16 o queda a 0 HP directamente. Si la supera: 35 (10d6) cortante."
      }
    ],
    "descripcionBoss": "El primer verdugo de la ciudad, que ejecutó a tanta gente que la muerte le devolvió como su propio ejecutor perpetuo.",
    "porQueEsReto": "Imparable, Ejecución instantánea, CA 18 y 127 HP. No puede ser frenado ni derribado. Requiere daño a distancia y control de movimiento."
  },
  {
    "name": "Tiamath la Tejedora",
    "cr": 6,
    "xp": 2300,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "monstruo",
    "ca": 17,
    "pg": 104,
    "size": "G",
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "role": "jefe",
    "tipo_str": "Grande Monstruosidad (arácnida)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión ciega 30 pies, oscuridad 120 pies, PP 16",
    "fue": 18,
    "des": 18,
    "con": 16,
    "int": 14,
    "sab": 14,
    "car": 12,
    "tps": "—",
    "habilidades": "Percepción +6, Sigilo +8",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Red maestra",
        "d": "Las telarañas que crea no cuentan como terreno difícil para ella. Puede detectar movimiento en telarañas a 60 pies."
      },
      {
        "n": "Trepa paredes",
        "d": "Trepa sin tirada, incluso boca abajo."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos telarañas o garras."
      },
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 9 (1d10+4) perforante + 18 (4d8) veneno. TS CON CD 14: mitad."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 11 (2d6+4) cortante."
      },
      {
        "n": "Telaraña (Rec. 5-6)",
        "d": "Hasta 3 criaturas a 60 pies: TS DES CD 14 o aprehendidas en telaraña (escapar CD 15). Crea telaraña persistente."
      }
    ],
    "descripcionBoss": "Una araña ancestral que ha tejido una red tan grande que abarca una mazmorra entera. Cada vibración le llega.",
    "porQueEsReto": "Puede atrapar hasta 3 PJs simultáneamente con una acción. Su veneno tiene daño masivo y puede acabar un combate por acumulación de restringidos."
  },
  {
    "name": "El Jardinero Podrido",
    "cr": 5,
    "xp": 1800,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "monstruo",
    "ca": 14,
    "pg": 97,
    "size": "G",
    "entornos": [
      "bosque",
      "pantano"
    ],
    "role": "jefe",
    "tipo_str": "Grande Monstruosidad (planta)",
    "alineacion": "Neutral Malvado",
    "vel": "20 pies",
    "sentidos": "Visión ciega 30 pies, PP 11",
    "fue": 18,
    "des": 8,
    "con": 17,
    "int": 4,
    "sab": 12,
    "car": 6,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno; resist. contundente",
    "rasgos": [
      {
        "n": "Cosecha",
        "d": "Al inicio de su turno, cura 5 HP por cada criatura envenenada a 20 pies."
      },
      {
        "n": "Piel de corteza",
        "d": "Mientras no se haya movido este turno, +2 a la CA."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes de rama."
      },
      {
        "n": "Rama espinosa",
        "d": "+7, 10 pies. 13 (2d8+4) perforante."
      },
      {
        "n": "Nube de esporas (Rec. 5-6)",
        "d": "Radio 15 pies centrado en él. TS CON CD 14 o envenenado 1 minuto (repite TS cada turno)."
      }
    ],
    "descripcionBoss": "Lo que una vez fue un guardián del bosque se pudrió desde dentro hasta convertirse en algo que ya no distingue presa de abono. Cada raíz que hunde en la tierra le devuelve un poco de lo que pierde.",
    "porQueEsReto": "Cuanto más veneno acumule el grupo, más se cura él. Obliga a curar el estado envenenado en vez de ignorarlo, o el combate se alarga indefinidamente."
  },
  {
    "name": "La Loba de Hueso Blanco",
    "cr": 6,
    "xp": 2300,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "muerto",
    "ca": 14,
    "pg": 110,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Grande No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "60 pies",
    "sentidos": "Visión oscuridad 120 pies, Olfato agudo, PP 14",
    "fue": 18,
    "des": 18,
    "con": 15,
    "int": 7,
    "sab": 14,
    "car": 10,
    "tps": "—",
    "habilidades": "Percepción +4, Sigilo +7",
    "inmunidades": "Necrótico, veneno; resist. no mágico",
    "rasgos": [
      {
        "n": "Manada fantasma",
        "d": "Todos sus ataques cuentan como si tuviera un aliado adyacente al objetivo (ventaja permanente)."
      },
      {
        "n": "Salto del cazador",
        "d": "Si se mueve al menos 20 pies en línea recta hacia un objetivo, su siguiente mordisco suma 7 (2d6) de daño extra y lo derriba si falla TS FUE CD 15."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 15 (2d8+6) perforante."
      },
      {
        "n": "Aullido gélido (Rec. 5-6)",
        "d": "Todos a 30 pies: TS SAB CD 14 o asustados 1 minuto (repiten TS cada turno)."
      }
    ],
    "descripcionBoss": "Ninguna manada la sigue, pero pelea como si mil colmillos invisibles la acompañaran. Los cazadores que la persiguieron nunca volvieron a casa.",
    "porQueEsReto": "Ventaja permanente en todos sus ataques la hace golpear casi siempre, y su movilidad de 60 pies le permite escoger objetivo cada turno. El miedo en masa puede dispersar al grupo justo cuando necesitan agruparse."
  },
  {
    "name": "El Alquimista Fusionado",
    "cr": 6,
    "xp": 2300,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "aberracion",
    "ca": 13,
    "pg": 97,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Aberración",
    "alineacion": "Caótico Neutral",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 14,
    "des": 14,
    "con": 16,
    "int": 18,
    "sab": 9,
    "car": 8,
    "tps": "INT +7",
    "habilidades": "Arcanos +7",
    "inmunidades": "Veneno, ácido",
    "rasgos": [
      {
        "n": "Mutación inestable",
        "d": "Al inicio de cada uno de sus turnos, tira 1d4: (1) +2 CA hasta su siguiente turno, (2) sus ataques suman 1d6 de ácido, (3) vuela 20 pies hasta su siguiente turno, (4) recupera 10 HP."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes de tentáculo."
      },
      {
        "n": "Tentáculo",
        "d": "+6, 10 pies. 11 (2d6+4) contundente."
      },
      {
        "n": "Reactivo inestable (Rec. 5-6)",
        "d": "Radio 10 pies a 30 pies de distancia. TS DES CD 14: 21 (6d6) ácido. Mitad si supera."
      }
    ],
    "descripcionBoss": "Un alquimista que probó su última fórmula en sí mismo antes de que nadie más se ofreciera. Ya no queda mucho de la persona que fue, pero sus notas de laboratorio siguen esparcidas por el suelo.",
    "porQueEsReto": "Su mutación aleatoria cambia el plan de combate cada ronda: unas veces esquiva mejor, otras vuela fuera de alcance, otras se cura. El grupo no puede planear contra un patrón fijo."
  },
  {
    "name": "El Coloso de Cadenas",
    "cr": 7,
    "xp": 2900,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "constructo",
    "ca": 17,
    "pg": 130,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Grande Constructo",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 22,
    "des": 9,
    "con": 19,
    "int": 5,
    "sab": 9,
    "car": 3,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico; encantado, asustado, paralizado",
    "rasgos": [
      {
        "n": "Cadenas vivas",
        "d": "Puede tener hasta 3 criaturas encadenadas a la vez sin penalización a sus otros ataques."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos latigazos de cadena."
      },
      {
        "n": "Latigazo de cadena",
        "d": "+9, 15 pies. 14 (2d8+5) contundente. Mediano o menor: aprehendido (CD 17), restringido mientras dure."
      },
      {
        "n": "Tirón brutal (Rec. 5-6)",
        "d": "Arrastra a todas las criaturas que tenga encadenadas hasta juntarlas en un mismo punto a 10 pies de él; cada una: 18 (4d8) contundente."
      }
    ],
    "descripcionBoss": "Un prisionero condenado a arrastrar sus propias cadenas por toda la eternidad, hasta que las cadenas se convirtieron en más de él de lo que él fue nunca en persona.",
    "porQueEsReto": "Puede inmovilizar hasta 3 PJs a la vez y luego juntarlos para un golpe masivo. Rompe cualquier formación de combate y castiga a los grupos que se agrupan demasiado."
  },
  {
    "name": "El Eco del Silencio",
    "cr": 7,
    "xp": 2900,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "muerto",
    "ca": 15,
    "pg": 115,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "0 pies, vuela 40 pies (sobrevuela)",
    "sentidos": "Visión oscuridad 120 pies, PP 13",
    "fue": 6,
    "des": 16,
    "con": 14,
    "int": 16,
    "sab": 14,
    "car": 17,
    "tps": "SAB +5, CAR +6",
    "habilidades": "Percepción +5",
    "inmunidades": "Necrótico, psíquico, veneno; resist. no mágico",
    "rasgos": [
      {
        "n": "Silencio viviente",
        "d": "En un radio de 20 pies a su alrededor no se puede lanzar conjuros con componente verbal ni sónico."
      },
      {
        "n": "Incorpóreo",
        "d": "Puede moverse a través de otras criaturas y objetos como terreno difícil."
      }
    ],
    "acciones": [
      {
        "n": "Toque robamemoria",
        "d": "+6, 5 pies. 18 (4d8) psíquico. TS SAB CD 15 o el objetivo olvida el último minuto de combate (pierde su próxima reacción)."
      },
      {
        "n": "Grito silencioso (Rec. 5-6)",
        "d": "Todos a 20 pies: TS CON CD 14 o 21 (6d6) psíquico y ensordecidos 1 minuto. Mitad de daño si superan la TS."
      }
    ],
    "descripcionBoss": "Nadie recuerda su nombre, ni siquiera él. Lo único que queda es el silencio que deja allá donde pasa, y el vacío en la mente de quien se cruza con su mirada.",
    "porQueEsReto": "Su aura de silencio anula a cualquier lanzador de conjuros verbal cerca de él, y su toque borra reacciones justo cuando más se necesitan. Un grupo centrado en magia sufrirá especialmente."
  },
  {
    "name": "El Custodio de las Trampas",
    "cr": 5,
    "xp": 1800,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "constructo",
    "ca": 16,
    "pg": 90,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Constructo",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 15",
    "fue": 16,
    "des": 14,
    "con": 16,
    "int": 10,
    "sab": 14,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "Veneno, psíquico; encantado, agotamiento, asustado, paralizado",
    "rasgos": [
      {
        "n": "Cuerpo de trampas",
        "d": "Está cubierto de mecanismos de la propia mazmorra. Resistencia a perforante y cortante de armas no mágicas."
      },
      {
        "n": "Detecta intrusos",
        "d": "No puede ser sorprendido mientras esté consciente."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes de cuchilla."
      },
      {
        "n": "Cuchilla oculta",
        "d": "+6, 5 pies. 10 (2d6+3) cortante."
      },
      {
        "n": "Activar trampa (Rec. 5-6)",
        "d": "Elige: (a) Dardos, un objetivo a 30 pies, TS DES CD 14, 14 (4d6) perforante, mitad si supera; (b) Foso, un objetivo a 10 pies, TS DES CD 14 o cae derribado y restringido 1 turno; (c) Gas, radio 15 pies, TS CON CD 14 o envenenado 1 minuto."
      }
    ],
    "descripcionBoss": "Un guardián construido con los mismos mecanismos que arman la mazmorra: dardos, fosos y gas venenoso conectados a su propio cuerpo. Él es la trampa final.",
    "porQueEsReto": "No es solo un enemigo cuerpo a cuerpo: cada ronda puede activar un efecto de trampa distinto a distancia, obligando al grupo a repartir su atención entre él y el terreno mismo."
  },
  {
    "name": "El Sepulturero sin Nombre",
    "cr": 6,
    "xp": 2300,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "muerto",
    "ca": 15,
    "pg": 115,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 17,
    "des": 12,
    "con": 16,
    "int": 9,
    "sab": 12,
    "car": 14,
    "tps": "CON +6",
    "habilidades": "—",
    "inmunidades": "Necrótico, veneno; resist. no mágico",
    "rasgos": [
      {
        "n": "Guardián de la tumba",
        "d": "Mientras esté en la mazmorra donde fue enterrado, tiene ventaja en todas las TS."
      },
      {
        "n": "Sello del sepulcro",
        "d": "Ninguna criatura puede teletransportarse ni entrar o salir del plano a menos de 60 pies de él mientras esté vivo."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes de pala enterrada."
      },
      {
        "n": "Pala enterrada",
        "d": "+6, 5 pies. 12 (2d8+3) cortante + TS CON CD 14 o contrae podredumbre de tumba (no puede recuperar HP hasta que se cure la maldición)."
      },
      {
        "n": "Llamada de los enterrados (Rec. 6)",
        "d": "Invoca 1d4 Zombis que emergen del suelo en espacios a 15 pies (usan sus estadísticas normales)."
      }
    ],
    "descripcionBoss": "Nadie recuerda a quién enterró primero, ni quién lo enterró a él. Solo sigue cavando, y nadie que entra en su cementerio sale sin su permiso.",
    "porQueEsReto": "Su Sello del Sepulcro bloquea cualquier huida mágica, y puede invocar refuerzos zombis a mitad de combate. Su maldición de podredumbre castiga confiar solo en curación."
  },
  {
    "name": "La Devoradora de Antorchas",
    "cr": 5,
    "xp": 1800,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "aberracion",
    "ca": 13,
    "pg": 82,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Aberración",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión ciega 60 pies, PP 13",
    "fue": 15,
    "des": 17,
    "con": 14,
    "int": 6,
    "sab": 13,
    "car": 8,
    "tps": "—",
    "habilidades": "Sigilo +7",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Devora la luz",
        "d": "Cualquier fuente de luz no mágica a 20 pies de ella se apaga al inicio de su turno."
      },
      {
        "n": "Cazadora en la oscuridad",
        "d": "Tiene ventaja en ataques contra cualquier criatura que no pueda ver en la oscuridad."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos mordiscos."
      },
      {
        "n": "Mordisco famélico",
        "d": "+6, 5 pies. 13 (3d6+3) perforante. Si el objetivo llevaba una fuente de luz: la consume por completo."
      }
    ],
    "descripcionBoss": "Vive en el punto exacto donde la luz de las antorchas empieza a fallar. Nadie la ve venir dos veces: o mata a la primera, o aprende a moverse a oscuras.",
    "porQueEsReto": "Apaga la iluminación del grupo activamente y golpea con ventaja a quien no vea en la oscuridad. Convierte la luz, una herramienta básica de exploración, en una desventaja táctica."
  },
  {
    "name": "El Que Habita en las Grietas",
    "cr": 6,
    "xp": 2300,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "monstruo",
    "ca": 14,
    "pg": 105,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Caótico Neutral",
    "vel": "20 pies, escala 20 pies",
    "sentidos": "Visión ciega 30 pies, PP 12",
    "fue": 14,
    "des": 16,
    "con": 17,
    "int": 9,
    "sab": 12,
    "car": 9,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Ácido; resist. contundente, cortante y perforante no mágicos",
    "rasgos": [
      {
        "n": "Cuerpo fisurado",
        "d": "Puede moverse a través de un espacio de tan solo 1 pulgada de ancho sin apretarse."
      },
      {
        "n": "Fundirse con la piedra",
        "d": "Como acción adicional, se funde en una pared o suelo de piedra adyacente y desaparece; reaparece como acción en cualquier grieta a 30 pies que haya visto antes."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos zarpazos."
      },
      {
        "n": "Zarpazo corrosivo",
        "d": "+6, 5 pies. 12 (2d8+3) ácido."
      }
    ],
    "descripcionBoss": "Las grietas de esta mazmorra no son daño estructural: son sus puertas. Se mueve por ellas como el agua, y aparece donde nadie mira.",
    "porQueEsReto": "Puede desaparecer en la piedra y reaparecer en cualquier grieta que haya visto, haciendo que 'acorralarlo' sea casi imposible sin control de área o formas de ver a través de la piedra."
  },
  {
    "name": "El Guardián del Vault Sellado",
    "cr": 7,
    "xp": 2900,
    "isBoss": true,
    "nivelMin": 5,
    "nivelMax": 5,
    "type": "infernal",
    "ca": 17,
    "pg": 120,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 14",
    "fue": 18,
    "des": 14,
    "con": 17,
    "int": 13,
    "sab": 14,
    "car": 15,
    "tps": "CON +6, SAB +5",
    "habilidades": "Percepción +5",
    "inmunidades": "Fuego, veneno; resist. no mágico",
    "rasgos": [
      {
        "n": "Pacto de guarda",
        "d": "Mientras el tesoro que custodia siga en la sala, no puede abandonarla ni ser desplazado fuera de ella por ningún efecto."
      },
      {
        "n": "Furia creciente",
        "d": "Al final de cada uno de sus turnos por debajo de la mitad de sus HP máximos, gana +1 a sus tiradas de ataque (acumulativo, máximo +5)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques con su alabarda infernal."
      },
      {
        "n": "Alabarda infernal",
        "d": "+7, 10 pies. 13 (2d10+3) cortante + 4 (1d8) fuego."
      },
      {
        "n": "Sellar la cámara (1/combate)",
        "d": "Como acción, cierra mágicamente todas las salidas de la sala durante 5 minutos o hasta que él muera. Nadie puede entrar ni salir mientras dure."
      }
    ],
    "descripcionBoss": "Un diablo menor atado por contrato a proteger un tesoro concreto, para siempre, sin excepciones ni sobornos. Cuanto más cerca de morir está, más furioso combate.",
    "porQueEsReto": "Sella la sala nada más empezar el combate: no hay huida ni refuerzos hasta que uno de los dos bandos caiga. Su furia creciente lo hace más peligroso justo cuando el grupo cree tenerlo controlado."
  },
  {
    "name": "El Colosso de Lava",
    "cr": 8,
    "xp": 3900,
    "isBoss": true,
    "nivelMin": 6,
    "nivelMax": 6,
    "type": "elemental",
    "ca": 16,
    "pg": 147,
    "size": "E",
    "entornos": [
      "mazmorra",
      "infernal",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Elemental",
    "alineacion": "Neutral",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 24,
    "des": 8,
    "con": 20,
    "int": 5,
    "sab": 8,
    "car": 6,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, fuego; resist. no mágico",
    "rasgos": [
      {
        "n": "Cuerpo de lava",
        "d": "Criatura que toque o golpee a 5 pies: 7 (2d6) fuego. Las armas de madera o similar que le golpeen se destruyen."
      },
      {
        "n": "Iluminación de magma",
        "d": "Emite luz brillante 30 pies, tenue 60 pies. No puede ser invisible."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos puñetazos."
      },
      {
        "n": "Puñetazo de magma",
        "d": "+9, 10 pies. 19 (3d8+6) contundente + 7 (2d6) fuego."
      },
      {
        "n": "Erupcción (Rec. 5-6)",
        "d": "Rocía lava en radio 15 pies: TS DES CD 17. Fallo: 42 (12d6) fuego. Éxito: mitad. Crea terreno difícil de lava fundida que dura 1 minuto (4d8 fuego al cruzar)."
      }
    ],
    "descripcionBoss": "La montaña tenía un corazón. Alguien lo arrancó y le dio forma.",
    "porQueEsReto": "Destruye armas, su Cuerpo de Lava castiga cada turno de melé, y Erupción puede borrar a PJs con mala DES. La lava persistente crea caos táctico."
  },
  {
    "name": "Valdris el Traidor",
    "cr": 7,
    "xp": 2900,
    "isBoss": true,
    "nivelMin": 6,
    "nivelMax": 6,
    "type": "pnj",
    "ca": 19,
    "pg": 117,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Humanoide (guerrero)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 13",
    "fue": 20,
    "des": 15,
    "con": 18,
    "int": 12,
    "sab": 13,
    "car": 14,
    "tps": "FUE +8, CON +7",
    "habilidades": "Atletismo +8, Intimidación +5, Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Presencia combativa",
        "d": "Aliados a 30 pies: +2 a ataques cuerpo a cuerpo."
      },
      {
        "n": "Acción de oleada",
        "d": "Una vez por combate puede tomar una acción adicional (no ataque) en su turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Mandoble maldito",
        "d": "+8, 5 pies. 14 (2d6+7) cortante. Si impacta por encima de 15: el objetivo no puede recuperar HP hasta inicio del turno del jefe."
      },
      {
        "n": "Escudo de fuerza (Acc. bonus)",
        "d": "Hasta recibir 20 de daño de un único ataque: ese ataque inflige 0 daño."
      }
    ],
    "reacciones": [
      {
        "n": "Redirección",
        "d": "Cuando falla un ataque: puede redirigirlo a un aliado adyacente al atacante."
      }
    ],
    "descripcionBoss": "Un paladín que vendió su alma, su orden y su ciudad. Ahora sirve a los que pagaron más. Su armadura todavía lleva el emblema de los que traicionó.",
    "porQueEsReto": "CA 19, multiataque de 3, maldición de no-curación, y Redirección convierte los fallos del grupo en daño a sus propios aliados."
  },
  {
    "name": "La Reina Ghoul",
    "cr": 7,
    "xp": 2900,
    "isBoss": true,
    "nivelMin": 6,
    "nivelMax": 6,
    "type": "muerto",
    "ca": 14,
    "pg": 112,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, trepa 40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 18,
    "des": 18,
    "con": 16,
    "int": 14,
    "sab": 14,
    "car": 16,
    "tps": "DES +6, INT +4, SAB +4, CAR +5",
    "habilidades": "Percepción +6, Sigilo +8",
    "inmunidades": "Veneno, parálisis; resist. necrótico",
    "rasgos": [
      {
        "n": "Frenesí de reina",
        "d": "Cuando ataca a un objetivo paralizado: obtiene acción bonus de mordisco."
      },
      {
        "n": "Llamada de la manada (Rec. 5-6)",
        "d": "Convoca 1d4 ghouls que aparecen a 60 pies en sus próximos dos turnos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras."
      },
      {
        "n": "Mordisco real",
        "d": "+7, 5 pies. 15 (2d10+4) perforante + 7 (2d6) necrótico."
      },
      {
        "n": "Garra paralizante",
        "d": "+7, 5 pies. 11 (2d6+4) cortante. TS CON CD 14 o paralizado 1 minuto."
      }
    ],
    "descripcionBoss": "No era una reina. Era una exploradora. Ahora lidera catacumbas enteras desde su trono de huesos.",
    "porQueEsReto": "Puede paralizar y luego atacar con bonus en el mismo turno. Convocar refuerzos ilimitados hace que el grupo deba acabarla rápido o verse desbordado."
  },
  {
    "name": "Kethras el Titiritero",
    "cr": 8,
    "xp": 3900,
    "isBoss": true,
    "nivelMin": 6,
    "nivelMax": 6,
    "type": "infernal",
    "ca": 15,
    "pg": 105,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Infernal (demonio)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, vuela 50 pies",
    "sentidos": "Visión ciega 60 pies, PP 17",
    "fue": 12,
    "des": 20,
    "con": 14,
    "int": 19,
    "sab": 16,
    "car": 18,
    "tps": "INT +7, SAB +6, CAR +7",
    "habilidades": "Engaño +10, Percepción +7",
    "inmunidades": "Veneno, fuego, relámpago",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      },
      {
        "n": "Hilos invisibles",
        "d": "Al inicio del combate elige un objetivo: ese objetivo tiene desventaja en TS contra sus conjuros hasta que lo vea saltar o un aliado lo avise (Percepción CD 18)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques de dedo arcano o dos conjuros."
      },
      {
        "n": "Dedo arcano",
        "d": "+8, 60 pies. 10 (2d6+3) psíquico + TS INT CD 16 o el objetivo usa su reacción para atacar al aliado más cercano."
      },
      {
        "n": "Conjuros (INT CD 16)",
        "d": "A voluntad: sugestión. 3/día: confusión, miedo, detectar pensamientos. 1/día: dominar persona, banimiento."
      }
    ],
    "descripcionBoss": "Un demonio que no necesita soldados. Solo necesita que sus enemigos se destruyan entre sí mientras él mira con sus diez ojos dorados.",
    "porQueEsReto": "Dedo arcano puede hacer que un PJ ataque a su aliado. Confusión más Sugestión en el mismo turno pueden neutralizar al grupo entero sin combate directo."
  },
  {
    "name": "Escultor de Carne Viva",
    "cr": 8,
    "xp": 3900,
    "isBoss": true,
    "nivelMin": 6,
    "nivelMax": 6,
    "type": "monstruo",
    "ca": 13,
    "pg": 136,
    "size": "G",
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "role": "jefe",
    "tipo_str": "Grande Aberración",
    "alineacion": "Caótico Malvado",
    "vel": "20 pies, nada 30 pies",
    "sentidos": "Visión ciega 60 pies, PP 15, telepatía 120 pies",
    "fue": 18,
    "des": 16,
    "con": 18,
    "int": 17,
    "sab": 15,
    "car": 18,
    "tps": "CON +6, INT +5, SAB +4, CAR +6",
    "habilidades": "Percepción +7",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Reformar carne",
        "d": "Al inicio de su turno puede gastar 10 HP para que una criatura a 30 pies recupere 5 HP y quede encantada 1 turno (obedece una orden simple)."
      },
      {
        "n": "Moco disolvente",
        "d": "Criatura que toque al escultor: TS CON CD 14 o recibe 9 (2d8) ácido/turno (repetir TS inicio de turno para terminar)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres tentáculos."
      },
      {
        "n": "Tentáculo disolvente",
        "d": "+7, 15 pies. 12 (2d6+5) contundente + 9 (2d8) ácido."
      },
      {
        "n": "Reformar enemigo (Rec. 5-6)",
        "d": "Criatura a 30 pies: TS CON CD 16. Fallo: 27 (6d8) necrótico y la criatura pierde un rasgo especial o acción hasta descanso largo."
      }
    ],
    "descripcionBoss": "Cree que la carne es arcilla y él es el artista. Sus creaciones anteriores adornan las paredes. Algunas todavía se mueven.",
    "porQueEsReto": "Reformar Enemigo puede quitar una acción o rasgo clave a un personaje permanentemente hasta descanso largo. Puede curar a aliados mientras combate."
  },
  {
    "name": "Dragovar el Inmortal",
    "cr": 9,
    "xp": 5000,
    "isBoss": true,
    "nivelMin": 7,
    "nivelMax": 7,
    "type": "dragon",
    "ca": 18,
    "pg": 178,
    "size": "G",
    "entornos": [
      "mazmorra",
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón (joven adulto)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, vuela 80 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 18",
    "fue": 23,
    "des": 10,
    "con": 22,
    "int": 14,
    "sab": 13,
    "car": 17,
    "tps": "DES +3, CON +9, SAB +4, CAR +6",
    "habilidades": "Percepción +8, Sigilo +3",
    "inmunidades": "Fuego",
    "rasgos": [
      {
        "n": "Resistencia legendaria (1/día)",
        "d": "Si falla una TS puede elegir superarla en su lugar."
      },
      {
        "n": "Aura de terror",
        "d": "Al inicio de su turno: criaturas a 30 pies TS SAB CD 15 o asustadas hasta inicio de su próximo turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+10, 10 pies. 16 (2d10+5) perforante + 7 (2d6) fuego."
      },
      {
        "n": "Garra",
        "d": "+10, 5 pies. 12 (2d6+5) cortante."
      },
      {
        "n": "Aliento de fuego (Rec. 5-6)",
        "d": "Cono 60 pies. TS DES CD 19: 63 (18d6) fuego. Mitad si supera."
      }
    ],
    "descripcionBoss": "Un dragón que ha sobrevivido a cuatro grupos de aventureros. Su guarida está llena de armaduras rotas como colección personal.",
    "porQueEsReto": "Resistencia legendaria, Aura de terror en cada turno, y aliento de 63 daño en cono enorme. El grupo necesita plan anti-dragón."
  },
  {
    "name": "Maestro de Marionetas Infernal",
    "cr": 9,
    "xp": 5000,
    "isBoss": true,
    "nivelMin": 7,
    "nivelMax": 7,
    "type": "infernal",
    "ca": 17,
    "pg": 157,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Infernal (demonio)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión ciega 30 pies, oscuridad 120 pies, PP 17",
    "fue": 20,
    "des": 15,
    "con": 21,
    "int": 19,
    "sab": 17,
    "car": 16,
    "tps": "FUE +9, CON +9, SAB +7, CAR +7",
    "habilidades": "Engaño +7, Perspicacia +7",
    "inmunidades": "Veneno, fuego, relámpago",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      },
      {
        "n": "Marionetas del abismo",
        "d": "Al inicio del combate controla a los dos aliados más débiles presentes como marionetas (pueden seguir combatiendo contra el grupo durante 1 ronda)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Cuatro ataques: dos pinzas, dos puñetazos."
      },
      {
        "n": "Pinza infernal",
        "d": "+9, 10 pies. 16 (2d10+5) contundente. Aprehende (CD 15) y el objetivo queda a disposición del maestro."
      },
      {
        "n": "Puñetazo",
        "d": "+9, 5 pies. 7 (2d6) contundente."
      },
      {
        "n": "Telequinesis (Rec. 5-6)",
        "d": "Criatura a 60 pies: TS FUE CD 16 o movida 30 pies + arrojada contra otro objetivo (3d6 contundente a ambos)."
      }
    ],
    "descripcionBoss": "Un glabrezu que aprendió a disfrutar haciendo que los grupos se destruyan entre sí antes de intervenir.",
    "porQueEsReto": "Marionetas del Abismo convierte al aliado más débil en enemigo en ronda 1. Telequinesis puede lanzar a un PJ contra otro. Cuatro ataques con aprehensión."
  },
  {
    "name": "El Liche Menor",
    "cr": 9,
    "xp": 5000,
    "isBoss": true,
    "nivelMin": 7,
    "nivelMax": 7,
    "type": "muerto",
    "ca": 17,
    "pg": 120,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 19",
    "fue": 11,
    "des": 16,
    "con": 16,
    "int": 20,
    "sab": 14,
    "car": 16,
    "tps": "CON +8, INT +10, SAB +7, CAR +8",
    "habilidades": "Arcanos +15, Historia +10, Perspicacia +7",
    "inmunidades": "Veneno, parálisis; resist. no mágico",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      },
      {
        "n": "Turno rechazado",
        "d": "Inmune a Conjurar No-muertos y Turno de No-muertos."
      }
    ],
    "acciones": [
      {
        "n": "Toque paralizante",
        "d": "+8, 5 pies. 10 (3d6) frío. TS CON CD 18 o paralizado hasta 1 minuto."
      },
      {
        "n": "Conjuros (INT CD 18, +10)",
        "d": "A voluntad: rayo de escarcha. 3/día: bola de fuego, oscuridad, miedo. Nv5: cono de frío, proyectil de luz. Nv6: desintegrar. Nv7: dedo de la muerte. Nv8: dominar monstruo. Nv9 (1/día): desear."
      }
    ],
    "reacciones": [
      {
        "n": "Interrupción arcana",
        "d": "Cuando es objetivo de un conjuro de nivel 5 o inferior: puede elegir que el conjuro falle automáticamente."
      }
    ],
    "descripcionBoss": "Un mago que completó casi el ritual de licantropía. Solo falta el último paso: la muerte del último alma pura que conoció.",
    "porQueEsReto": "Dedo de la Muerte mata con 12d8+30, Dominar Monstruo roba un PJ, y su reacción cancela conjuros de nivel 5 o menor automáticamente."
  },
  {
    "name": "Señor del Cráneo Ardiente",
    "cr": 8,
    "xp": 3900,
    "isBoss": true,
    "nivelMin": 7,
    "nivelMax": 7,
    "type": "muerto",
    "ca": 16,
    "pg": 142,
    "size": "G",
    "entornos": [
      "mazmorra",
      "infernal"
    ],
    "role": "jefe",
    "tipo_str": "Grande No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 10",
    "fue": 22,
    "des": 10,
    "con": 22,
    "int": 6,
    "sab": 8,
    "car": 8,
    "tps": "FUE +8, CON +8",
    "habilidades": "Atletismo +8",
    "inmunidades": "Veneno, fuego, frío; resist. no mágico",
    "rasgos": [
      {
        "n": "Llamas del averno",
        "d": "Al inicio de cada turno: criaturas a 5 pies reciben 7 (2d6) fuego."
      },
      {
        "n": "Explosión al morir",
        "d": "Al caer a 0 HP: explota. Radio 20 pies: 35 (10d6) fuego. TS DES CD 17: mitad."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos puñetazos de llama."
      },
      {
        "n": "Puñetazo de llama",
        "d": "+8, 10 pies. 17 (2d10+6) contundente + 14 (4d6) fuego."
      },
      {
        "n": "Aliento de muerte (Rec. 5-6)",
        "d": "Cono 30 pies: TS CON CD 18. Fallo: 35 (10d6) necrótico + 14 (4d6) fuego. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Un gigante que murió en un volcán y volvió como una hoguera andante. No recuerda su nombre. Solo recuerda el calor.",
    "porQueEsReto": "Daño AoE pasivo cada turno, matar en melé es peligroso, y su muerte es un evento en sí mismo (35 daño de fuego en radio 20)."
  },
  {
    "name": "La Plaga Viviente",
    "cr": 9,
    "xp": 5000,
    "isBoss": true,
    "nivelMin": 7,
    "nivelMax": 7,
    "type": "monstruo",
    "ca": 12,
    "pg": 168,
    "size": "E",
    "entornos": [
      "pantano",
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Monstruosidad (enjambre)",
    "alineacion": "Sin alineación",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión ciega 60 pies, PP 10",
    "fue": 20,
    "des": 14,
    "con": 24,
    "int": 1,
    "sab": 10,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno; resist. contundente/perforante/cortante",
    "rasgos": [
      {
        "n": "Forma de enjambre",
        "d": "Puede moverse a través de espacios de criaturas eneminas y ocupa su espacio. Las criaturas en su espacio tienen desventaja en ataques que no sean contra la plaga."
      },
      {
        "n": "Resistente a control",
        "d": "Inmune a ser aprehendida, derribada o asustada."
      }
    ],
    "acciones": [
      {
        "n": "Mordiscos de enjambre",
        "d": "+8, alcance 0. 28 (8d6) perforante a todas las criaturas en el espacio de la plaga. TS CON CD 17 o envenenado 1 hora."
      },
      {
        "n": "Oleada (Rec. 5-6)",
        "d": "Se extiende explosivamente: todas las criaturas a 20 pies TS DES CD 16. Fallo: 21 (6d6) contundente + arrastradas al espacio de la plaga."
      }
    ],
    "descripcionBoss": "Una colonia de parásitos que han aprendido a moverse como un solo ser. Deja campos vacíos a su paso.",
    "porQueEsReto": "168 HP con resistencia a las armas físicas normales. Envuelve a los PJs en su espacio y les impone desventaja. Puede engullir a varios PJs a la vez."
  },
  {
    "name": "Archimaga de la Torre Rota",
    "cr": 12,
    "xp": 8400,
    "isBoss": true,
    "nivelMin": 8,
    "nivelMax": 8,
    "type": "pnj",
    "ca": 15,
    "pg": 120,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Humanoide (maga)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 14",
    "fue": 10,
    "des": 16,
    "con": 14,
    "int": 22,
    "sab": 15,
    "car": 16,
    "tps": "INT +10, SAB +7, CAR +8",
    "habilidades": "Arcanos +14, Historia +10, Perspicacia +7",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      },
      {
        "n": "Señora del tiempo",
        "d": "1/día puede repetir cualquier tirada que acabe de hacer y quedarse con el segundo resultado."
      }
    ],
    "acciones": [
      {
        "n": "Daga arcana",
        "d": "+7, 5/20 pies. 5 (1d4+3) perforante + 10 (3d6) arcano."
      },
      {
        "n": "Conjuros (INT CD 18, +10)",
        "d": "Trucos: choque de truenos, veneno rociado. Nv3(3): bola de fuego, vuelo, contraconjuro. Nv5(3): cono de frío, telekinesis, muro de fuerza. Nv6(2): desintegrar, cadena de relámpagos. Nv7(1): dedo de la muerte. Nv8(1): colapso mental (todos en 60 pies, CD 18, 8d8 psíquico + aturdido). Nv9(1): tormenta de venganza."
      }
    ],
    "descripcionBoss": "Lleva cuarenta años encerrada en su torre estudiando un único hechizo. Cuando el grupo interrumpe su investigación... se disgusta.",
    "porQueEsReto": "Colapso mental puede aturdir a todo el grupo, Tormenta de venganza dura 10 turnos, y Contraconjuro anula los intentos de frenarla."
  },
  {
    "name": "El Destructor de Mundos",
    "cr": 10,
    "xp": 5900,
    "isBoss": true,
    "nivelMin": 8,
    "nivelMax": 8,
    "type": "constructo",
    "ca": 19,
    "pg": 210,
    "size": "E",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Constructo",
    "alineacion": "Sin alineación",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 10",
    "fue": 26,
    "des": 8,
    "con": 22,
    "int": 3,
    "sab": 8,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico; conjuros nivel 4 o inferior; no mágico",
    "rasgos": [
      {
        "n": "Impenetrable",
        "d": "Resistencia a todo daño mágico de nivel 5 o inferior."
      },
      {
        "n": "Terror por tamaño",
        "d": "Criaturas de tamaño Mediano o menor a 15 pies: TS SAB CD 17 o asustadas 1 minuto."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Aplastamiento titánico",
        "d": "+12, 15 pies. 26 (4d10+6) contundente. TS FUE CD 20 o derribado y el objetivo queda atrapado bajo el gólem (escape CD 20, 13 (2d12) contundente/turno atrapado)."
      },
      {
        "n": "Barrido (Rec. 5-6)",
        "d": "Todos en línea de 60×10 pies: TS DES CD 18. Fallo: 35 (10d6) contundente + derribados 20 pies. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Un gólem de hierro de tamaño descomunal creado para destruir ciudades. Alguien lo despertó. Nadie recuerda cómo se para.",
    "porQueEsReto": "Inmune a magia de nivel 4 o inferior, puede atrapar a un PJ permanentemente, y su Barrido puede lanzar a todo el grupo 20 pies en una acción."
  },
  {
    "name": "Vorlag el Vampiro-Dragón",
    "cr": 10,
    "xp": 5900,
    "isBoss": true,
    "nivelMin": 8,
    "nivelMax": 8,
    "type": "muerto",
    "ca": 18,
    "pg": 178,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Grande No-muerto (dragón)",
    "alineacion": "Neutral Malvado",
    "vel": "40 pies, vuela 80 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 18",
    "fue": 21,
    "des": 10,
    "con": 20,
    "int": 14,
    "sab": 13,
    "car": 17,
    "tps": "DES +3, CON +8, SAB +4, CAR +6",
    "habilidades": "Percepción +8, Sigilo +3",
    "inmunidades": "Veneno, necrótico; resist. no mágico",
    "rasgos": [
      {
        "n": "Regeneración vampírica",
        "d": "Recupera 15 HP al inicio del turno. No regenera si recibió radiante o daño de agua corriente."
      },
      {
        "n": "Aura de muerte",
        "d": "Criaturas vivas a 30 pies pierden 5 HP máx al inicio de cada turno (acumulable, restaurado en descanso largo)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras."
      },
      {
        "n": "Mordisco vampírico-dracónico",
        "d": "+8, 10 pies. 16 (2d10+5) perforante + 14 (4d6) necrótico. Vorlag recupera HP = necrótico causado."
      },
      {
        "n": "Aliento fúnebre (Rec. 5-6)",
        "d": "Cono 30 pies. TS CON CD 16: 45 (10d8) necrótico. Criaturas que fallen: HP máx reducido en 10."
      }
    ],
    "descripcionBoss": "Un dragón que buscó la inmortalidad y la encontró en las profundidades de una catacumbre. Ahora drena la vida de cualquier ser viviente que entre.",
    "porQueEsReto": "Regenera 15 HP por turno, su Aura reduce el HP máx pasivamente, y el Aliento fúnebre puede matar a un grupo con varios golpes acumulados."
  },
  {
    "name": "La Reina Araña",
    "cr": 10,
    "xp": 5900,
    "isBoss": true,
    "nivelMin": 8,
    "nivelMax": 8,
    "type": "monstruo",
    "ca": 18,
    "pg": 165,
    "size": "E",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Monstruosidad",
    "alineacion": "Neutral Malvado",
    "vel": "40 pies, trepa 40 pies",
    "sentidos": "Visión ciega 30 pies, oscuridad 120 pies, PP 18",
    "fue": 22,
    "des": 20,
    "con": 20,
    "int": 16,
    "sab": 16,
    "car": 14,
    "tps": "DES +8, INT +6, SAB +6",
    "habilidades": "Percepción +9, Sigilo +11",
    "inmunidades": "Veneno",
    "rasgos": [
      {
        "n": "Red de la reina",
        "d": "Toda la zona de combate está llena de su red (terreno difícil para todos excepto ella y arañas)."
      },
      {
        "n": "Llamada de la reina",
        "d": "Si cae por debajo de 80 HP: convoca 2d4 arañas gigantes que aparecen en 1d4 turnos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + telaraña o dos garras."
      },
      {
        "n": "Mordisco real",
        "d": "+9, 10 pies. 19 (3d10+3) perforante + 27 (6d8) veneno (CD 17 mitad)."
      },
      {
        "n": "Garra",
        "d": "+9, 5 pies. 15 (2d12+2) cortante."
      },
      {
        "n": "Telaraña de reina",
        "d": "Área 20×20 pies a 60 pies: todos en el área TS DES CD 16 o aprehendidos (escapar CD 17). La telaraña persiste 1 minuto."
      }
    ],
    "descripcionBoss": "La madre de todas las arañas en diez leguas a la redonda. Su sola presencia hace que las paredes se muevan.",
    "porQueEsReto": "Terreno difícil total, convoca refuerzos ilimitados al 50% HP, y su veneno mata en 2-3 turnos si no se cura."
  },
  {
    "name": "El Conquistador Caído",
    "cr": 11,
    "xp": 7200,
    "isBoss": true,
    "nivelMin": 8,
    "nivelMax": 8,
    "type": "muerto",
    "ca": 20,
    "pg": 187,
    "size": "G",
    "entornos": [
      "exterior",
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Grande No-muerto (paladín)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 14",
    "fue": 24,
    "des": 11,
    "con": 22,
    "int": 10,
    "sab": 12,
    "car": 18,
    "tps": "FUE +11, CON +10, CAR +8",
    "habilidades": "Atletismo +11, Historia +4, Intimidación +8",
    "inmunidades": "Veneno, frío; resist. necrótico",
    "rasgos": [
      {
        "n": "Resistencia legendaria (2/día)",
        "d": "Si falla una TS puede elegir superarla."
      },
      {
        "n": "Aura de desesperación",
        "d": "Criaturas a 30 pies: desventaja en tiradas de salvación contra ser asustado."
      },
      {
        "n": "Armas sagradas profanas",
        "d": "Sus ataques son mágicos y cuentan como plateados."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Gran espada maldita",
        "d": "+11, 10 pies. 20 (2d12+7) cortante + 9 (2d8) necrótico."
      },
      {
        "n": "Ola de condena (Rec. 5-6)",
        "d": "Todos en cono 60 pies: TS SAB CD 16. Fallo: 42 (12d6) necrótico + asustados 1 minuto. Éxito: mitad."
      }
    ],
    "reacciones": [
      {
        "n": "Desviar el golpe",
        "d": "Cuando es golpeado: reduce el daño en 20."
      }
    ],
    "descripcionBoss": "Un paladín que conquistó un continente. Murió antes de verlo caer. Ahora camina entre las ruinas de lo que construyó.",
    "porQueEsReto": "CA 20, 187 HP, dos Resistencias Legendarias, reduce daño 20 como reacción, y Ola de Condena puede aturdir a todo el grupo en un cono enorme."
  },
  {
    "name": "El Archidiablo Vasago",
    "cr": 13,
    "xp": 10000,
    "isBoss": true,
    "nivelMin": 9,
    "nivelMax": 9,
    "type": "infernal",
    "ca": 19,
    "pg": 189,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Grande Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "40 pies, vuela 60 pies",
    "sentidos": "Visión ciega 60 pies, oscuridad 120 pies, PP 17",
    "fue": 22,
    "des": 16,
    "con": 22,
    "int": 18,
    "sab": 16,
    "car": 20,
    "tps": "FUE +10, CON +10, INT +9, CAR +10",
    "habilidades": "Engaño +14, Intimidación +10, Percepción +7",
    "inmunidades": "Veneno, fuego; resist. frío, no mágico no plateado",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      },
      {
        "n": "Resistencia legendaria (2/día)",
        "d": "Si falla una TS puede elegir superarla."
      },
      {
        "n": "Ejército infernal",
        "d": "Al inicio del combate: 1d4 diablos menores (CR 4 o menos) aparecen para servirle."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Tridente de almas",
        "d": "+10, 10 pies. 16 (2d8+7) perforante + 14 (4d6) fuego + TS CAR CD 18 o el objetivo pierde una ranura de conjuro de su nivel más alto."
      },
      {
        "n": "Conjuros (CAR CD 18)",
        "d": "A voluntad: detectar magia, disfrazarse, fuego infernal. 3/día: miedo, banimiento. 1/día: dominar monstruo, deseo."
      }
    ],
    "descripcionBoss": "Un archidiablo que colecciona almas de aventureros. Ya tiene las de doce grupos. Quiere una docena más.",
    "porQueEsReto": "Deseo como comodín, Dominar Monstruo roba un PJ, y su Tridente drena ranuras de conjuro activamente. Llega con refuerzos en ronda 1."
  },
  {
    "name": "Hydra Reina",
    "cr": 12,
    "xp": 8400,
    "isBoss": true,
    "nivelMin": 9,
    "nivelMax": 9,
    "type": "monstruo",
    "ca": 16,
    "pg": 230,
    "size": "E",
    "entornos": [
      "pantano",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 18",
    "fue": 22,
    "des": 13,
    "con": 24,
    "int": 3,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +8",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "7 cabezas iniciales",
        "d": "7 mordiscos por ronda. Si una es cortada: crece 2 en el turno siguiente (salvo fuego/ácido ese turno)."
      },
      {
        "n": "Reacción por cabeza",
        "d": "Una reacción adicional por cabeza activa."
      },
      {
        "n": "Veneno de hidra",
        "d": "Cada mordisco: TS CON CD 16 o 9 (2d8) veneno adicional."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco (×7)",
        "d": "+9, 10 pies. 11 (2d6+4) perforante + TS CON CD 16 o 9 (2d8) veneno."
      }
    ],
    "descripcionBoss": "La madre de todas las hidras. Vive en las profundidades del pantano más antiguo del continente. Siete cabezas que recuerdan siete siglos.",
    "porQueEsReto": "230 HP, 7 ataques por ronda, reacciones ilimitadas, y si no usan fuego/ácido cada turno las cabezas se multiplican exponencialmente hasta ser imparables."
  },
  {
    "name": "Archimago Lich Proto",
    "cr": 11,
    "xp": 7200,
    "isBoss": true,
    "nivelMin": 9,
    "nivelMax": 9,
    "type": "muerto",
    "ca": 17,
    "pg": 135,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 19",
    "fue": 11,
    "des": 16,
    "con": 16,
    "int": 21,
    "sab": 14,
    "car": 16,
    "tps": "CON +8, INT +11, SAB +7",
    "habilidades": "Arcanos +17, Historia +11",
    "inmunidades": "Veneno, parálisis; resist. no mágico",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      },
      {
        "n": "Filacteria",
        "d": "Si cae a 0 HP: no muere. En 1d10 días regresa completamente restaurado. Solo destruyendo la filacteria muere permanentemente."
      },
      {
        "n": "Turno rechazado",
        "d": "Inmune a Turno de No-muertos."
      }
    ],
    "acciones": [
      {
        "n": "Toque paralizante",
        "d": "+8, 5 pies. 10 (3d6) frío. TS CON CD 18 o paralizado 1 minuto."
      },
      {
        "n": "Conjuros (INT CD 19, +11)",
        "d": "A voluntad: rayo de escarcha, choque de truenos. Nv5(3): cono de frío, muro de fuerza, animar muertos. Nv6(2): desintegrar, visión verdadera. Nv7(1): dedo de la muerte. Nv8(1): colapso mental. Nv9(1): meteorito."
      }
    ],
    "reacciones": [
      {
        "n": "Interrupción arcana",
        "d": "Cancela automáticamente conjuros de nivel 6 o inferior dirigidos a él."
      }
    ],
    "descripcionBoss": "No está listo todavía para ser un liche verdadero. Pero ya es casi inmortal. Y eso es suficiente para destruir al grupo.",
    "porQueEsReto": "Filacteria: no puede morir permanentemente en el encuentro, solo pueden aplazarlo. Cancela conjuros de nivel 6, y tiene Meteorito como carta de triunfo."
  },
  {
    "name": "El Titán del Mar",
    "cr": 12,
    "xp": 8400,
    "isBoss": true,
    "nivelMin": 9,
    "nivelMax": 9,
    "type": "gigante",
    "ca": 16,
    "pg": 198,
    "size": "E",
    "entornos": [
      "pantano",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Gigante (gigante de tormenta)",
    "alineacion": "Neutral",
    "vel": "50 pies, nada 50 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 17",
    "fue": 29,
    "des": 14,
    "con": 20,
    "int": 16,
    "sab": 18,
    "car": 18,
    "tps": "FUE +13, CON +9, SAB +8, CAR +8",
    "habilidades": "Arcanos +7, Atletismo +13, Historia +7, Percepción +12",
    "inmunidades": "Relámpago, trueno",
    "rasgos": [
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      },
      {
        "n": "Resistencia legendaria (1/día)",
        "d": "Si falla una TS puede elegir superarla."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de espada o dos rayos."
      },
      {
        "n": "Espada gigante",
        "d": "+13, 10 pies. 30 (6d6+9) cortante."
      },
      {
        "n": "Rayo (Recarga 5-6)",
        "d": "Línea 500 pies. TS DES CD 17: 54 (12d8) relámpago. Criaturas metálicas tienen desventaja en la TS."
      },
      {
        "n": "Magia innata (CAR CD 16)",
        "d": "A voluntad: detectar magia, levantar objetos. 3/día: barrera de viento, control del tiempo. 1/día: terremoto."
      }
    ],
    "descripcionBoss": "Un gigante de tormenta que ha dormido en el fondo del océano durante mil años. El grupo lo despertó. Por accidente.",
    "porQueEsReto": "Daño brutal físico (+30 en espada), Rayo de 54 de daño, Terremoto como devastación táctica, y 198 HP con CA 16."
  },
  {
    "name": "La Sombra Eterna",
    "cr": 11,
    "xp": 7200,
    "isBoss": true,
    "nivelMin": 9,
    "nivelMax": 9,
    "type": "muerto",
    "ca": 14,
    "pg": 143,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Grande No-muerto (sombra mayor)",
    "alineacion": "Caótico Malvado",
    "vel": "60 pies (vuela)",
    "sentidos": "Visión verdadera 60 pies, PP 14",
    "fue": 8,
    "des": 18,
    "con": 16,
    "int": 14,
    "sab": 14,
    "car": 18,
    "tps": "DES +8, SAB +6, CAR +8",
    "habilidades": "Sigilo +12, Percepción +6",
    "inmunidades": "Veneno, necrótico; resist. ácido/fuego/relámpago; no mágico",
    "rasgos": [
      {
        "n": "Forma incorpórea",
        "d": "Puede moverse a través de objetos y criaturas."
      },
      {
        "n": "Oscuridad consumidora",
        "d": "Mientras esté en oscuridad: indetectable para visión no-mágica. El radio de luz de todas las fuentes se reduce a la mitad en su presencia."
      },
      {
        "n": "Multiplicación",
        "d": "Criatura que muera por su drenaje de FUE se convierte en Sombra normal bajo su control."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres drenes de fuerza vital."
      },
      {
        "n": "Drenaje de fuerza vital",
        "d": "+8, 5 pies. 14 (4d6) necrótico + FUE reducida en 1d6. Si FUE llega a 0: muere → nueva Sombra."
      },
      {
        "n": "Oscuridad absoluta (Rec. 5-6)",
        "d": "Radio 60 pies: oscuridad mágica que bloquea visión en la oscuridad. Dura 1 minuto."
      }
    ],
    "descripcionBoss": "Una sombra que drenó tanta fuerza vital que creció hasta hacerse enorme. Cada Sombra normal que genera la hace más fuerte.",
    "porQueEsReto": "Puede generar un ejército de Sombras con cada PJ que mate, es indetectable en oscuridad, y su drenaje acumulado de FUE puede incapacitar en pocos turnos."
  },
  {
    "name": "Zytherax el Dragón Crepuscular",
    "cr": 14,
    "xp": 11500,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "dragon",
    "ca": 20,
    "pg": 212,
    "size": "E",
    "entornos": [
      "mazmorra",
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Dragón (adulto único)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, excava 40 pies, vuela 80 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 22",
    "fue": 25,
    "des": 10,
    "con": 23,
    "int": 16,
    "sab": 13,
    "car": 21,
    "tps": "DES +5, CON +11, SAB +6, CAR +10",
    "habilidades": "Percepción +11, Sigilo +5",
    "inmunidades": "Necrótico",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede elegir superarla."
      },
      {
        "n": "Aura de oscuridad",
        "d": "Radio 30 pies de oscuridad mágica. Las antorchas y hechizos de luz de nivel ≤3 no funcionan en su presencia."
      },
      {
        "n": "Escamas de medianoche",
        "d": "En oscuridad: recupera 15 HP al inicio de cada turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras o usa Presencia Aterradora."
      },
      {
        "n": "Mordisco crepuscular",
        "d": "+12, 10 pies. 17 (2d10+6) perforante + 14 (4d6) necrótico."
      },
      {
        "n": "Garra",
        "d": "+12, 5 pies. 13 (2d6+6) cortante."
      },
      {
        "n": "Aliento de sombra (Rec. 5-6)",
        "d": "Cono 90 pies. TS CON CD 20: 77 (22d6) necrótico. HP máx reducido en la mitad del daño hasta descanso largo."
      },
      {
        "n": "Presencia aterradora",
        "d": "Todos a 120 pies: TS SAB CD 18 o asustados 1 minuto."
      }
    ],
    "descripcionBoss": "Un dragón que nació en el eclipse de tres soles. Nadie ha visto su color real: cambia según la luz que absorbe. Ahora absorbe toda la luz cercana.",
    "porQueEsReto": "Regenera en oscuridad que él mismo crea. Su Aliento de Sombra puede reducir el HP máx a la mitad de todo el grupo en un cono de 90 pies."
  },
  {
    "name": "El Liche Coronado",
    "cr": 21,
    "xp": 33000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "muerto",
    "ca": 17,
    "pg": 135,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto (liche)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión verdadera 120 pies, PP 19",
    "fue": 11,
    "des": 16,
    "con": 16,
    "int": 22,
    "sab": 15,
    "car": 18,
    "tps": "CON +10, INT +13, SAB +9, CAR +11",
    "habilidades": "Arcanos +19, Historia +13, Perspicacia +9, Percepción +9",
    "inmunidades": "Veneno, parálisis, frío; resist. no mágico",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede elegir superarla."
      },
      {
        "n": "Filacteria indestructible",
        "d": "Está en otro plano. Regresa en 10 días. Solo se puede matar en el plano de su filacteria."
      },
      {
        "n": "Turno rechazado",
        "d": "Inmune a Turno de No-muertos."
      },
      {
        "n": "Rechazo de conjuros",
        "d": "Inmune a conjuros de nivel 5 o inferior."
      }
    ],
    "acciones": [
      {
        "n": "Toque paralizante",
        "d": "+12, 5 pies. 10 (3d6) frío. TS CON CD 20 o paralizado 1 minuto."
      },
      {
        "n": "Conjuros (INT CD 20, +12)",
        "d": "A voluntad: rayo de escarcha, visión verdadera. Nv6: desintegrar, cadena de relámpagos. Nv7: dedo de la muerte, teletransporte. Nv8: colapso mental, clonar. Nv9(3): meteorito, tormenta de venganza, desear."
      }
    ],
    "reacciones": [
      {
        "n": "Interrupción de maestro",
        "d": "Cancela automáticamente cualquier conjuro de nivel 8 o inferior."
      }
    ],
    "descripcionBoss": "El liche más antiguo del mundo conocido. Lleva tres siglos esperando que alguien llegue hasta él. Los últimos cuatro grupos no llegaron a su antecámara.",
    "porQueEsReto": "Cancela conjuros de nivel 8 o inferior automáticamente. Tres usos de Resistencia Legendaria. Desear como comodín absoluto. No puede morir en el encuentro."
  },
  {
    "name": "El Primordial",
    "cr": 13,
    "xp": 10000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "elemental",
    "ca": 18,
    "pg": 232,
    "size": "E",
    "entornos": [
      "exterior",
      "mazmorra",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Elemental (primordial)",
    "alineacion": "Neutral",
    "vel": "40 pies, excava 40 pies, vuela 40 pies, nada 40 pies",
    "sentidos": "Visión ciega 120 pies, PP 10",
    "fue": 28,
    "des": 10,
    "con": 26,
    "int": 10,
    "sab": 10,
    "car": 8,
    "tps": "CON +13, FUE +13",
    "habilidades": "—",
    "inmunidades": "Veneno, petrificado; resist. no mágico",
    "rasgos": [
      {
        "n": "Forma elemental",
        "d": "No puede ser aprehendido ni derribado. Inmune a agotamiento, parálisis, veneno, inconsciencia."
      },
      {
        "n": "Cuerpo de todos los elementos",
        "d": "Criatura a 5 pies al inicio de su turno: 7 (2d6) daño del tipo del elemento dominante (varía cada turno entre fuego/frío/relámpago/ácido)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Cuatro golpes primordiales."
      },
      {
        "n": "Golpe primordial",
        "d": "+13, 10 pies. 22 (4d6+8) contundente + 7 (2d6) del elemento activo."
      },
      {
        "n": "Tormenta primordial (Rec. 5-6)",
        "d": "Todos a 60 pies: TS CON CD 21. Fallo: 56 (16d6) del elemento activo. Éxito: mitad. Cambia el elemento activo al lanzar."
      }
    ],
    "descripcionBoss": "Un ser que existía antes de que los dioses nombraran los elementos. No tiene voluntad propia. Solo destrucción.",
    "porQueEsReto": "Cuatro ataques, 232 HP con inmunidad al daño no mágico, y Tormenta Primordial de 56 daño a todos en radio 60 pies cambiando el tipo de daño continuamente."
  },
  {
    "name": "El Rey Vampiro Eterno",
    "cr": 15,
    "xp": 13000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "muerto",
    "ca": 18,
    "pg": 195,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto (cambiaformas)",
    "alineacion": "Legal Malvado",
    "vel": "40 pies, trepa 40 pies, vuela 40 pies",
    "sentidos": "Visión verdadera 120 pies, PP 20",
    "fue": 20,
    "des": 20,
    "con": 20,
    "int": 18,
    "sab": 16,
    "car": 20,
    "tps": "DES +11, SAB +9, CAR +11",
    "habilidades": "Perspicacia +9, Percepción +9, Persuasión +11, Sigilo +11",
    "inmunidades": "Veneno; resist. necrótico, no mágico no plateado",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede elegir superarla."
      },
      {
        "n": "Regeneración extrema",
        "d": "Recupera 30 HP/turno. No regenera si recibió radiante ese turno."
      },
      {
        "n": "Debilidades vampíricas",
        "d": "Luz solar: 30 radiante/turno + desventaja. Agua corriente: 30 ácido/turno. Estaca: reduce a 1 HP."
      },
      {
        "n": "Amo de la noche",
        "d": "Todos los no-muertos a 120 pies bajo su control. Al morir: todos los no-muertos a 120 pies mueren con él."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Cuatro ataques."
      },
      {
        "n": "Garras",
        "d": "+11, 5 pies. 11 (1d10+6) cortante. Aprehende (CD 20)."
      },
      {
        "n": "Mordisco",
        "d": "+11, 5 pies (objetivo aprehendido). 10 (1d8+6) perforante + 21 (6d6) necrótico. Recupera ese HP. Si reduce HP máx a 0: muere, se levanta como señor vampiro menor bajo su control."
      },
      {
        "n": "Encanto de milenio",
        "d": "Todos a 60 pies: TS SAB CD 19 o encantados 24h (obedecen órdenes simples)."
      },
      {
        "n": "Conjuros (CAR CD 19)",
        "d": "A voluntad: niebla. 3/día: banimiento, dominar persona. 1/día: dominar monstruo."
      }
    ],
    "descripcionBoss": "Lleva mil años reinando desde las sombras. Conoce los nombres de los ancestros del grupo. Ha derrotado a sus equivalentes otras tres veces.",
    "porQueEsReto": "30 HP por turno, cuatro ataques, encanto masivo en radio 60, y Dominar Monstruo como comodín. Matar sin luz solar es casi imposible."
  },
  {
    "name": "Maestro del Caos",
    "cr": 13,
    "xp": 10000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "infernal",
    "ca": 17,
    "pg": 178,
    "size": "G",
    "entornos": [
      "infernal",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Grande Infernal (demonio primordial)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, vuela 60 pies",
    "sentidos": "Visión verdadera 120 pies, PP 16",
    "fue": 22,
    "des": 14,
    "con": 22,
    "int": 20,
    "sab": 16,
    "car": 22,
    "tps": "FUE +10, INT +10, SAB +8, CAR +11",
    "habilidades": "Engaño +15, Percepción +8",
    "inmunidades": "Veneno, fuego, relámpago; resist. frío, no mágico no plateado",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros."
      },
      {
        "n": "Resistencia legendaria (2/día)",
        "d": "Si falla una TS puede elegir superarla."
      },
      {
        "n": "Campo de caos",
        "d": "Radio 30 pies: efectos mágicos (hechizos de curación, abjuración, ilusión) tienen 50% de fallar o tener efecto opuesto."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Cuatro ataques o dos conjuros."
      },
      {
        "n": "Garra del caos",
        "d": "+10, 10 pies. 16 (2d10+5) cortante + 14 (4d6) psíquico. TS INT CD 18 o el objetivo actúa aleatoriamente 1 turno."
      },
      {
        "n": "Conjuros (CAR CD 19)",
        "d": "A voluntad: confusión. 3/día: dominar monstruo, banimiento, miedo. 1/día: desear, tormenta de venganza."
      }
    ],
    "descripcionBoss": "La encarnación del caos que existe antes de que existiera el orden. Cada combate con él es diferente e impredecible.",
    "porQueEsReto": "Campo de Caos hace que los hechizos de curación fallen un 50% del tiempo. Su Garra puede hacer que un PJ actúe aleatoriamente. Desear como comodín."
  },
  {
    "name": "Lobo",
    "cr": 0.25,
    "xp": 50,
    "type": "bestia",
    "ca": 13,
    "pg": 11,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Bestia",
    "alineacion": "Sin alineación",
    "vel": "40 pies",
    "sentidos": "PP 13",
    "fue": 12,
    "des": 15,
    "con": 12,
    "int": 3,
    "sab": 12,
    "car": 6,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Tácticas de manada",
        "d": "Ventaja en ataques si un aliado adyacente."
      },
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción por olfato."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 7 (2d4+2) perforante. TS FUE CD 11 o derriba."
      }
    ]
  },
  {
    "name": "Kobold",
    "cr": 0.125,
    "xp": 25,
    "type": "humanoide",
    "ca": 12,
    "pg": 5,
    "size": "P",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "tropa",
    "tipo_str": "Pequeña Humanoide (kobold)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 8",
    "fue": 7,
    "des": 15,
    "con": 9,
    "int": 8,
    "sab": 7,
    "car": 8,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Tácticas de manada",
        "d": "Ventaja en ataques si aliado adyacente."
      },
      {
        "n": "Sensibilidad solar",
        "d": "Desventaja en ataques en luz solar."
      }
    ],
    "acciones": [
      {
        "n": "Daga",
        "d": "+4, 5/20 pies. 4 (1d4+2) perforante."
      },
      {
        "n": "Honda",
        "d": "+4, 30/120 pies. 4 (1d4+2) contundente."
      }
    ]
  },
  {
    "name": "Jefe Kobold",
    "cr": 1,
    "xp": 200,
    "type": "humanoide",
    "ca": 15,
    "pg": 27,
    "size": "P",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "lider",
    "tipo_str": "Pequeña Humanoide (kobold)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 10,
    "des": 17,
    "con": 12,
    "int": 11,
    "sab": 10,
    "car": 11,
    "tps": "—",
    "habilidades": "Percepción +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Aura de jefe",
        "d": "Los kobolds a 30 pies no tienen penalización por Sensibilidad solar."
      },
      {
        "n": "Tácticas de manada",
        "d": "Ventaja en ataques si aliado adyacente."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Espada corta",
        "d": "+5, 5 pies. 6 (1d6+3) perforante."
      },
      {
        "n": "Emboscada kobold (1/día)",
        "d": "Todos los kobolds a 30 pies pueden usar reacción para atacar al mismo objetivo."
      }
    ]
  },
  {
    "name": "Goblin",
    "cr": 0.25,
    "xp": 50,
    "type": "humanoide",
    "ca": 15,
    "pg": 7,
    "size": "P",
    "entornos": [
      "bosque",
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Pequeña Humanoide (goblin)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 9",
    "fue": 8,
    "des": 14,
    "con": 10,
    "int": 10,
    "sab": 8,
    "car": 8,
    "tps": "—",
    "habilidades": "Sigilo +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Escape ágil",
        "d": "Puede desvincularse o esconderse como acción bonus."
      }
    ],
    "acciones": [
      {
        "n": "Cimitarra",
        "d": "+4, 5 pies. 5 (1d6+2) cortante."
      },
      {
        "n": "Arco corto",
        "d": "+4, 80/320 pies. 5 (1d6+2) perforante."
      }
    ]
  },
  {
    "name": "Jefe Goblin",
    "cr": 2,
    "xp": 450,
    "type": "humanoide",
    "ca": 17,
    "pg": 35,
    "size": "P",
    "entornos": [
      "bosque",
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Pequeña Humanoide (goblin)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 9",
    "fue": 13,
    "des": 12,
    "con": 13,
    "int": 10,
    "sab": 10,
    "car": 13,
    "tps": "—",
    "habilidades": "Intimidación +3, Sigilo +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Mando de huida",
        "d": "Cuando un aliado cae a 0 HP: puede ordenar a todos los goblins moverse 30 pies como reacción."
      },
      {
        "n": "Escape ágil",
        "d": "Puede desvincularse o esconderse como acción bonus."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Espada larga",
        "d": "+3, 5 pies. 5 (1d8+1) cortante."
      },
      {
        "n": "Carga de goblin (Rec. 5-6)",
        "d": "Se mueve 30 pies y ataca: +7 (2d6) extra. TS FUE CD 11 o derriba."
      }
    ]
  },
  {
    "name": "Orco",
    "cr": 0.5,
    "xp": 100,
    "type": "humanoide",
    "ca": 13,
    "pg": 15,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (orco)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 16,
    "des": 12,
    "con": 16,
    "int": 7,
    "sab": 11,
    "car": 10,
    "tps": "—",
    "habilidades": "Intimidación +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Agresivo",
        "d": "Acción bonus: moverse hasta velocidad hacia enemigo visible."
      }
    ],
    "acciones": [
      {
        "n": "Hacha de mano",
        "d": "+5, 5 pies. 9 (1d12+3) cortante."
      },
      {
        "n": "Jabalina",
        "d": "+5, 5/30 pies. 6 (1d6+3) perforante."
      }
    ]
  },
  {
    "name": "Jefe Orco",
    "cr": 2,
    "xp": 450,
    "type": "humanoide",
    "ca": 16,
    "pg": 42,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (orco)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 18,
    "des": 12,
    "con": 18,
    "int": 11,
    "sab": 11,
    "car": 12,
    "tps": "—",
    "habilidades": "Intimidación +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Agresivo",
        "d": "Acción bonus: moverse hacia enemigo."
      },
      {
        "n": "Gruñido de guerra",
        "d": "Al reducir a 0 HP: puede atacar de nuevo como bonus."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Gran hacha",
        "d": "+6, 5 pies. 11 (1d12+5) cortante."
      },
      {
        "n": "Jabalina",
        "d": "+6, 5/30 pies. 8 (1d6+5) perforante."
      }
    ]
  },
  {
    "name": "Oso Pardo",
    "cr": 1,
    "xp": 200,
    "type": "bestia",
    "ca": 11,
    "pg": 34,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Bestia",
    "alineacion": "Sin alineación",
    "vel": "40 pies, nada 30 pies",
    "sentidos": "PP 13",
    "fue": 19,
    "des": 10,
    "con": 16,
    "int": 2,
    "sab": 13,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción por olfato."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Garra + mordisco."
      },
      {
        "n": "Garra",
        "d": "+5, 5 pies. 8 (2d4+4) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 9 (1d10+4) perforante."
      }
    ]
  },
  {
    "name": "Jabalí Gigante",
    "cr": 2,
    "xp": 450,
    "type": "bestia",
    "ca": 12,
    "pg": 42,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Bestia",
    "alineacion": "Sin alineación",
    "vel": "40 pies",
    "sentidos": "PP 12",
    "fue": 17,
    "des": 10,
    "con": 16,
    "int": 2,
    "sab": 7,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Carga",
        "d": "Mueve 20 pies y ataca: +14 (4d6) extra. TS FUE CD 13 o derriba."
      },
      {
        "n": "Tenacidad",
        "d": "Primera vez a 0 HP: TS CON CD 10+daño, puede quedar a 1 HP."
      }
    ],
    "acciones": [
      {
        "n": "Colmillos",
        "d": "+5, 5 pies. 10 (2d6+3) cortante."
      }
    ]
  },
  {
    "name": "Sabueso Mastín",
    "cr": 0.125,
    "xp": 25,
    "type": "bestia",
    "ca": 12,
    "pg": 5,
    "size": "M",
    "entornos": [
      "ciudad",
      "bosque",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Bestia",
    "alineacion": "Sin alineación",
    "vel": "40 pies",
    "sentidos": "PP 13",
    "fue": 13,
    "des": 14,
    "con": 12,
    "int": 3,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Tácticas de manada",
        "d": "Ventaja si aliado adyacente."
      },
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción por olfato."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+3, 5 pies. 4 (1d6+1) perforante. TS FUE CD 11 o derriba."
      }
    ]
  },
  {
    "name": "Cultista",
    "cr": 0.125,
    "xp": 25,
    "type": "pnj",
    "ca": 12,
    "pg": 9,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide",
    "alineacion": "Cualquier Malvado",
    "vel": "30 pies",
    "sentidos": "PP 10",
    "fue": 11,
    "des": 12,
    "con": 10,
    "int": 10,
    "sab": 11,
    "car": 10,
    "tps": "—",
    "habilidades": "Engaño +2, Religión +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Fanatismo",
        "d": "Ventaja en TS contra asustado mientras vea a su líder."
      }
    ],
    "acciones": [
      {
        "n": "Cimitarra",
        "d": "+3, 5 pies. 4 (1d6+1) cortante."
      }
    ]
  },
  {
    "name": "Fanático Cultista",
    "cr": 2,
    "xp": 450,
    "type": "pnj",
    "ca": 13,
    "pg": 33,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 11,
    "des": 14,
    "con": 12,
    "int": 10,
    "sab": 13,
    "car": 14,
    "tps": "—",
    "habilidades": "Engaño +4, Persuasión +4, Religión +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Fanatismo oscuro",
        "d": "Ventaja en TS contra asustado. Ventaja en ataques si por debajo de la mitad de HP."
      },
      {
        "n": "Canal divino (1/día)",
        "d": "Aliados a 30 pies recuperan 7 (2d6) HP."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Daga consagrada",
        "d": "+4, 5/20 pies. 4 (1d4+2) perforante + 7 (2d6) necrótico."
      },
      {
        "n": "Conjuros (SAB CD 11)",
        "d": "A voluntad: llama oscura (1d8 necrótico). 2/día: infligir heridas (3d10)."
      }
    ]
  },
  {
    "name": "El Gran Chamán Goblin",
    "cr": 3,
    "xp": 700,
    "isBoss": true,
    "nivelMin": 3,
    "nivelMax": 3,
    "type": "humanoide",
    "ca": 13,
    "pg": 55,
    "size": "P",
    "entornos": [
      "bosque",
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Pequeña Humanoide (goblin chamán)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 8,
    "des": 14,
    "con": 12,
    "int": 13,
    "sab": 14,
    "car": 14,
    "tps": "—",
    "habilidades": "Arcanos +3, Engaño +4, Sigilo +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Escape ágil",
        "d": "Desvincularse o esconderse como acción bonus."
      },
      {
        "n": "Maldición de tribu",
        "d": "Al inicio: elige un PJ. TS SAB CD 12 o desventaja en ataques contra el chamán 1 minuto."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques o conjuro + daga."
      },
      {
        "n": "Daga envenenada",
        "d": "+4, 5/20 pies. 4 (1d4+2) perforante + 7 (2d6) veneno (CD 12)."
      },
      {
        "n": "Conjuros (INT CD 11)",
        "d": "A voluntad: choque de truenos. 3/día: escudo, ralentizar. 1/día: confusión."
      }
    ],
    "descripcionBoss": "Nació en una tribu de cien goblins. Ahora quedan seis. Los demás murieron probando sus experimentos. Él lo llama progreso.",
    "porQueEsReto": "Maldición al inicio, escapa constantemente con bonus action, Confusión puede neutralizar a un PJ entero, y el veneno es significativo para nivel 3."
  },
  {
    "name": "Urgh, el Gran Orco",
    "cr": 3,
    "xp": 700,
    "isBoss": true,
    "nivelMin": 3,
    "nivelMax": 3,
    "type": "humanoide",
    "ca": 17,
    "pg": 68,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Humanoide (orco)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 20,
    "des": 12,
    "con": 18,
    "int": 9,
    "sab": 11,
    "car": 12,
    "tps": "—",
    "habilidades": "Atletismo +7, Intimidación +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Agresivo maestro",
        "d": "Acción bonus: moverse y un ataque extra si movió 20+ pies."
      },
      {
        "n": "Tenacidad orca",
        "d": "Primera vez a 0 HP: queda a 1 HP. Solo 1 vez."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Gran hacha de guerra",
        "d": "+7, 10 pies. 14 (2d8+5) cortante."
      },
      {
        "n": "Lanzar enemigo (Rec. 5-6)",
        "d": "Criatura a 10 pies: TS FUE CD 15 o lanzada 20 pies + cae sobre otro (2d6 a ambos)."
      }
    ],
    "descripcionBoss": "El mayor orco que nadie ha visto. Usa cascos de aventureros anteriores como adornos. Cuenta siete.",
    "porQueEsReto": "68 HP para nivel 3 es brutal. No puede morir la primera vez. Lanzar a un PJ contra otro rompe la formación táctica."
  },
  {
    "name": "La Araña Madre",
    "cr": 3,
    "xp": 700,
    "isBoss": true,
    "nivelMin": 3,
    "nivelMax": 3,
    "type": "monstruo",
    "ca": 13,
    "pg": 58,
    "size": "G",
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión ciega 30 pies, oscuridad 60 pies, PP 13",
    "fue": 16,
    "des": 16,
    "con": 14,
    "int": 3,
    "sab": 12,
    "car": 4,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +7",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Trepa paredes",
        "d": "Trepa sin tirada."
      },
      {
        "n": "Nido cercano",
        "d": "Al inicio del turno 3 y 5: aparecen 1d3 arañas pequeñas que atacan al objetivo con CA más baja."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + telaraña."
      },
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 10 (2d6+3) perforante + 9 (2d6) veneno (CD 12: mitad)."
      },
      {
        "n": "Telaraña (Rec. 5-6)",
        "d": "Criatura a 60 pies: TS DES CD 12 o aprehendida (escapar CD 12)."
      }
    ],
    "descripcionBoss": "Ha estado aquí más tiempo que el dungeon. Cuando murió el mago que la capturó, ella se comió su cadáver.",
    "porQueEsReto": "Veneno + telaraña desde turno 1. Crías cada dos turnos obligan a dividir atención. Trepa por el techo y ataca desde ángulos imposibles."
  },
  {
    "name": "El Rey Kobold",
    "cr": 2,
    "xp": 450,
    "isBoss": true,
    "nivelMin": 3,
    "nivelMax": 3,
    "type": "humanoide",
    "ca": 16,
    "pg": 45,
    "size": "P",
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "role": "jefe",
    "tipo_str": "Pequeña Humanoide (kobold rey)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 9,
    "des": 18,
    "con": 14,
    "int": 12,
    "sab": 10,
    "car": 14,
    "tps": "—",
    "habilidades": "Engaño +4, Percepción +4, Sigilo +8",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Trampa preparada",
        "d": "Al inicio elige zona 10×10: trampa oculta (PP CD 16). Al entrar sin detectar: 7 (2d6) daño + restringido (FUE CD 13)."
      },
      {
        "n": "Aura real kobold",
        "d": "Kobolds a 30 pies: ventaja en ataques mientras el rey tenga >0 HP."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Espada ropera",
        "d": "+6, 5 pies. 7 (1d6+4) perforante."
      },
      {
        "n": "Granada de alquitrán (Rec. 5-6)",
        "d": "Punto a 30 pies: todos en radio 10 pies TS DES CD 13: 10 (3d6) fuego. Terreno difícil 1 minuto."
      }
    ],
    "descripcionBoss": "Se proclamó rey matando al anterior con una trampa. Ha sobrevivido doce intentos de asesinato. Todos murieron en sus propias trampas.",
    "porQueEsReto": "Trampa desde el turno 0, Aura real convierte a todos los kobolds en amenaza, Granada crea terreno difícil que corta la movilidad."
  },
  {
    "name": "El Muerto de las Catacumbas",
    "cr": 2,
    "xp": 450,
    "isBoss": true,
    "nivelMin": 3,
    "nivelMax": 3,
    "type": "muerto",
    "ca": 14,
    "pg": 52,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 13",
    "fue": 18,
    "des": 10,
    "con": 15,
    "int": 8,
    "sab": 13,
    "car": 10,
    "tps": "—",
    "habilidades": "Percepción +3",
    "inmunidades": "Veneno; resist. no mágico",
    "rasgos": [
      {
        "n": "Levantarse",
        "d": "Primera vez a 0 HP: se levanta con 15 HP al inicio de su siguiente turno. No funciona con radiante."
      },
      {
        "n": "Aura de podredumbre",
        "d": "Criaturas a 5 pies al inicio del turno: TS CON CD 12 o envenenadas hasta su siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Puño podrido",
        "d": "+6, 5 pies. 8 (1d8+4) contundente. TS CON CD 12 o náuseas (desventaja en ataques 1 turno)."
      },
      {
        "n": "Drenaje de vida",
        "d": "+6, 5 pies. 9 (2d8) necrótico. HP máx reducido a la mitad hasta descanso largo."
      }
    ],
    "descripcionBoss": "No era nadie especial en vida. Solo llevaba muerto suficiente tiempo como para que la oscuridad lo aprendiera a usar.",
    "porQueEsReto": "Se levanta una vez, envenena pasivamente en melé, y la reducción de HP máx es devastadora para personajes de nivel 3."
  },
  {
    "name": "La Hechicera del Bosque Oscuro",
    "cr": 3,
    "xp": 700,
    "isBoss": true,
    "nivelMin": 3,
    "nivelMax": 3,
    "type": "pnj",
    "ca": 13,
    "pg": 44,
    "size": "M",
    "entornos": [
      "bosque",
      "ciudad",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Humanoide (hechicera)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 9,
    "des": 16,
    "con": 12,
    "int": 14,
    "sab": 12,
    "car": 17,
    "tps": "—",
    "habilidades": "Arcanos +4, Engaño +5, Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Escudo de fuerza (1/día)",
        "d": "Cuando es golpeada: reduce el daño en 1d12+3."
      },
      {
        "n": "Invisibilidad inicial",
        "d": "Empieza el combate invisible (se rompe al atacar o lanzar)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques o un conjuro."
      },
      {
        "n": "Rayo de chispa",
        "d": "+5, 120 pies. 9 (2d6+2) relámpago."
      },
      {
        "n": "Conjuros (CAR CD 13)",
        "d": "Trucos: descarga de llama (1d10), magia de manos. Nv1(4): misil mágico, escudo. Nv2(3): oscuridad, misil ácido. 1/día: bola de fuego (8d6)."
      }
    ],
    "descripcionBoss": "Estudió magia en una ciudad. La expulsaron. Ahora vive en el bosque donde enterraron sus libros. Se los devolvió la tierra sola.",
    "porQueEsReto": "Llega invisible, Bola de Fuego puede borrar a un PJ de nivel 3 de un golpe, y Escudo de Fuerza la hace difícil de abatir cuando más importa."
  },
  {
    "name": "Velociraptor",
    "cr": 0.25,
    "xp": 50,
    "type": "dinosaurio",
    "ca": 13,
    "pg": 10,
    "size": "P",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Pequeña Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 6,
    "des": 14,
    "con": 13,
    "int": 4,
    "sab": 12,
    "car": 6,
    "tps": "—",
    "habilidades": "Percepción +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Tácticas de manada",
        "d": "Ventaja en ataques si un aliado no incapacitado adyacente al objetivo."
      }
    ],
    "acciones": [
      {
        "n": "Garra",
        "d": "+4, 5 pies. 6 (1d6+2) cortante. TS FUE CD 12 o derriba."
      }
    ]
  },
  {
    "name": "Pteranodon",
    "cr": 0.25,
    "xp": 50,
    "type": "dinosaurio",
    "ca": 13,
    "pg": 13,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "10 pies, vuela 60 pies",
    "sentidos": "PP 11",
    "fue": 12,
    "des": 15,
    "con": 10,
    "int": 2,
    "sab": 9,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +1",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Vuelo en picado",
        "d": "Si vuela al menos 30 pies hacia un objetivo y lo ataca en el mismo turno: +5 (1d10) daño extra."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+3, 5 pies. 6 (2d4+1) perforante."
      }
    ]
  },
  {
    "name": "Alosaurio",
    "cr": 2,
    "xp": 450,
    "type": "dinosaurio",
    "ca": 13,
    "pg": 51,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "60 pies",
    "sentidos": "PP 13",
    "fue": 19,
    "des": 13,
    "con": 17,
    "int": 2,
    "sab": 12,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Depredador veloz",
        "d": "Si el alosaurio se mueve 20+ pies y ataca: el objetivo TS FUE CD 13 o derriba."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+6, 5 pies. 15 (2d10+4) perforante."
      },
      {
        "n": "Garra",
        "d": "+6, 5 pies. 8 (1d8+4) cortante."
      }
    ]
  },
  {
    "name": "Plesiosaurio",
    "cr": 2,
    "xp": 450,
    "type": "dinosaurio",
    "ca": 13,
    "pg": 68,
    "size": "G",
    "entornos": [
      "pantano",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "20 pies, nada 40 pies",
    "sentidos": "PP 13",
    "fue": 18,
    "des": 15,
    "con": 16,
    "int": 2,
    "sab": 12,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Contener respiración",
        "d": "Puede aguantar la respiración 1 hora."
      },
      {
        "n": "Cuello largo",
        "d": "Sus ataques de mordisco tienen alcance de 10 pies."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+6, 10 pies. 14 (3d6+4) perforante. TS FUE CD 14 o aprehendido (escapar CD 14)."
      }
    ]
  },
  {
    "name": "Quetzalcóatlo",
    "cr": 2,
    "xp": 450,
    "type": "dinosaurio",
    "ca": 13,
    "pg": 30,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "10 pies, vuela 80 pies",
    "sentidos": "PP 11",
    "fue": 15,
    "des": 13,
    "con": 13,
    "int": 2,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Vuelo rasante",
        "d": "Puede atacar y volar hasta 40 pies sin provocar ataques de oportunidad."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+4, 10 pies. 12 (3d6+2) perforante."
      },
      {
        "n": "Picotazo en vuelo",
        "d": "+4, alcance especial. Solo si vuela: 9 (2d6+2) perforante + TS FUE CD 12 o derriba."
      }
    ]
  },
  {
    "name": "Ankilosaurio",
    "cr": 3,
    "xp": 700,
    "type": "dinosaurio",
    "ca": 15,
    "pg": 68,
    "size": "E",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "guardian",
    "tipo_str": "Enorme Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 19,
    "des": 11,
    "con": 15,
    "int": 2,
    "sab": 12,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Cola blindada",
        "d": "Si una criatura a 5 pies le ataca con arma de melé: puede usar reacción para golpearla (2d4+4 contundente)."
      }
    ],
    "acciones": [
      {
        "n": "Cola de maza",
        "d": "+7, 10 pies. 18 (4d6+4) contundente. TS FUE CD 15 o derriba y el objetivo queda restringido 1 turno (la cola fija al objetivo)."
      }
    ]
  },
  {
    "name": "Triceratops",
    "cr": 5,
    "xp": 1800,
    "type": "dinosaurio",
    "ca": 13,
    "pg": 114,
    "size": "E",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "50 pies",
    "sentidos": "PP 12",
    "fue": 22,
    "des": 9,
    "con": 17,
    "int": 2,
    "sab": 11,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Carga devastadora",
        "d": "Si mueve 20 pies en línea recta y ataca: +14 (4d6) daño extra. TS FUE CD 15: derriba. Si derriba: puede pisotear como acción bonus (18 (4d8) contundente)."
      }
    ],
    "acciones": [
      {
        "n": "Gore",
        "d": "+9, 5 pies. 24 (4d8+6) perforante."
      },
      {
        "n": "Pisotón",
        "d": "+9, 5 pies (solo objetivo derribado). 22 (3d10+6) contundente."
      }
    ]
  },
  {
    "name": "Tiranosaurio Rex",
    "cr": 8,
    "xp": 3900,
    "type": "dinosaurio",
    "ca": 13,
    "pg": 136,
    "size": "E",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Bestia (dinosaurio)",
    "alineacion": "Sin alineación",
    "vel": "50 pies",
    "sentidos": "PP 13",
    "fue": 25,
    "des": 10,
    "con": 19,
    "int": 2,
    "sab": 12,
    "car": 9,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción por olfato."
      },
      {
        "n": "Terror ancestral",
        "d": "Criaturas de tamaño Mediano o menor al inicio del combate: TS SAB CD 13 o asustadas hasta su primer ataque exitoso."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques: uno de mordisco y uno de cola."
      },
      {
        "n": "Mordisco",
        "d": "+10, 10 pies. 33 (4d12+7) perforante. Si daño ≥20: el objetivo es tragado (ciego, restringido, 21 (6d6) ácido/turno). TS CON CD 17 al inicio del turno para salir."
      },
      {
        "n": "Cola",
        "d": "+10, 10 pies. 20 (3d8+7) contundente. TS FUE CD 18 o empujado 10 pies y derriba."
      }
    ]
  },
  {
    "name": "Momia",
    "cr": 3,
    "xp": 700,
    "type": "muerto",
    "ca": 11,
    "pg": 58,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Legal Malvado",
    "vel": "20 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 16,
    "des": 8,
    "con": 15,
    "int": 6,
    "sab": 10,
    "car": 12,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, necrótico; resist. no mágico (no plata ni magia)",
    "rasgos": [
      {
        "n": "Sensibilidad al fuego",
        "d": "Si recibe daño de fuego: tiene desventaja en ataques hasta el final de su siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un puño podrido y una maldición de momia."
      },
      {
        "n": "Puño podrido",
        "d": "+5, 5 pies. 10 (2d6+3) contundente + 10 (3d6) necrótico."
      },
      {
        "n": "Maldición de momia",
        "d": "Toque (TS CON CD 12 o maldito). Maldito: HP máx reducido en 10 al inicio de cada turno. Si llega a 0: muere y se levanta como zombi. Solo Quitar maldición detiene el proceso."
      }
    ]
  },
  {
    "name": "Señora Momia",
    "cr": 15,
    "xp": 13000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "muerto",
    "ca": 17,
    "pg": 221,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, visión verdadera 60 pies, PP 14",
    "fue": 18,
    "des": 10,
    "con": 17,
    "int": 11,
    "sab": 18,
    "car": 16,
    "tps": "CON +8, INT +5, SAB +9, CAR +8",
    "habilidades": "Historia +5, Religión +5",
    "inmunidades": "Veneno, necrótico; resist. no mágico",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede superarla."
      },
      {
        "n": "Corazón aparte",
        "d": "Su corazón está en un recipiente sellado. Mientras exista, si cae a 0 HP regresa con 300 HP en 24h en el lugar del corazón."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques o un conjuro."
      },
      {
        "n": "Puño",
        "d": "+9, 5 pies. 14 (3d6+4) contundente + 21 (6d6) necrótico."
      },
      {
        "n": "Maldición de la reina",
        "d": "Criatura a 60 pies: TS CON CD 17. Fallo: maldita (HP máx -10/turno). 3 fallos consecutivos: muere y se convierte en secuaz de la señora."
      },
      {
        "n": "Conjuros (SAB CD 17)",
        "d": "A voluntad: detectar magia. 3/día: plaga de insectos (4d10 radio 30 pies), palabra de poder aturdir. 1/día: polimorfar, maldición"
      }
    ],
    "descripcionBoss": "Reinó durante cuatro siglos antes de morir. Tardó dos siglos más en aceptarlo. Ahora reina desde la muerte.",
    "porQueEsReto": "No puede morir permanentemente sin destruir primero su corazón (que el grupo ni sabe dónde está). Maldición de la reina convierte aliados caídos en sus sirvientes."
  },
  {
    "name": "Flagelador Mental",
    "cr": 7,
    "xp": 2900,
    "type": "aberracion",
    "ca": 15,
    "pg": 71,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana Aberración",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, telepatía 120 pies, PP 16",
    "fue": 11,
    "des": 12,
    "con": 12,
    "int": 19,
    "sab": 17,
    "car": 17,
    "tps": "INT +7, SAB +6, CAR +6",
    "habilidades": "Arcanos +7, Perspicacia +6, Percepción +6, Sigilo +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      },
      {
        "n": "Telepatía",
        "d": "Se comunica telepáticamente con criaturas a 120 pies. Lee pensamientos superficiales a voluntad."
      }
    ],
    "acciones": [
      {
        "n": "Tentáculos",
        "d": "+7, 5 pies. 15 (2d10+4) psíquico. TS INT CD 15 o aturdido 1 minuto."
      },
      {
        "n": "Blast Psíquico (Rec. 5-6)",
        "d": "Todos en cono 60 pies: TS INT CD 15. Fallo: 22 (4d8+4) psíquico + aturdidos 1 minuto. Éxito: mitad."
      },
      {
        "n": "Extraer cerebro",
        "d": "Criatura aprehendida adyacente: TS INT CD 15. Fallo: 55 (10d10) psíquico. Si cae a 0 HP: el flagelador extrae y consume su cerebro (muere permanentemente)."
      }
    ]
  },
  {
    "name": "Beholder",
    "cr": 13,
    "xp": 10000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "aberracion",
    "ca": 18,
    "pg": 180,
    "size": "G",
    "entornos": [
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Aberración",
    "alineacion": "Legal Malvado",
    "vel": "0 pies, vuela 20 pies (flotar)",
    "sentidos": "Visión oscuridad 120 pies, visión verdadera 120 pies, PP 22",
    "fue": 10,
    "des": 14,
    "con": 18,
    "int": 17,
    "sab": 15,
    "car": 17,
    "tps": "INT +8, SAB +7, CAR +8",
    "habilidades": "Percepción +12",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede superarla."
      },
      {
        "n": "Cono antimagia",
        "d": "El ojo central emite un cono de 150° frente a él. Magia en ese cono: suprimida. Conjuros de PJs fallan automáticamente. El beholder puede cerrar el ojo (perder este rasgo) como acción bonus."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 14 (4d6) perforante."
      },
      {
        "n": "Rayos de ojo (3/turno)",
        "d": "Elige 3 ojos de los 10 disponibles: 1-Encantar (SAB CD 16, encantado 1h). 2-Paralizar (CON CD 16, paralizado 1min). 3-Miedo (SAB CD 16, asustado 1min). 4-Ralentizar (DES CD 16, ralentizado 1min). 5-Marchitar (CON CD 16, 36 (8d8) necrótico). 6-Sueño (SAB CD 16, dormido 1min). 7-Petrificar (CON CD 16, restringido; fallo 2°: petrificado). 8-Disintegrar (DES CD 16, 45 (10d6+10) fuerza; si muere: desintegrado). 9-Matar (CON CD 16, 55 (10d10) necrótico). 10-Telekinesis (FUE CD 16, mover 30 pies)."
      }
    ],
    "descripcionBoss": "La única criatura que el beholder teme es otro beholder. De todo lo demás no siente miedo, solo hambre de control.",
    "porQueEsReto": "Cono antimagia anula a todos los lanzadores del grupo permanentemente mientras los miren de frente. 3 rayos por turno de efectos devastadores diferentes. 3 Resistencias Legendarias."
  },
  {
    "name": "Bárbaro Tribal",
    "cr": 5,
    "xp": 1800,
    "type": "pnj",
    "ca": 14,
    "pg": 95,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Humanoide (bárbaro)",
    "alineacion": "Caótico Neutral",
    "vel": "40 pies",
    "sentidos": "PP 11",
    "fue": 20,
    "des": 13,
    "con": 18,
    "int": 8,
    "sab": 10,
    "car": 12,
    "tps": "—",
    "habilidades": "Atletismo +8, Intimidación +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Furia",
        "d": "Mientras está en furia: +2 daño en ataques de melé, resist. a daño contundente/perforante/cortante, ventaja en FUE. Dura 1 minuto o hasta que no ataque ni sea atacado."
      },
      {
        "n": "Movimiento rápido en furia",
        "d": "En furia su velocidad es 40 pies."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de hacha."
      },
      {
        "n": "Gran hacha",
        "d": "+8, 5 pies. 13 (1d12+7) cortante (o 11 sin furia)."
      },
      {
        "n": "Lanzar hacha",
        "d": "+8, 20/60 pies. 11 (1d12+5) cortante."
      }
    ]
  },
  {
    "name": "Nigromante",
    "cr": 6,
    "xp": 2300,
    "type": "pnj",
    "ca": 12,
    "pg": 66,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (nigromante)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "PP 12",
    "fue": 9,
    "des": 14,
    "con": 12,
    "int": 17,
    "sab": 12,
    "car": 13,
    "tps": "INT +6, SAB +4",
    "habilidades": "Arcanos +6, Historia +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Señor de los muertos",
        "d": "No-muertos bajo su control obtienen +2 a tiradas de ataque y CA."
      },
      {
        "n": "Levantar en combate (Rec. 5-6)",
        "d": "Como acción bonus: un cadáver a 60 pies se levanta como zombi bajo su control (usa sus acciones en el siguiente turno del nigromante)."
      }
    ],
    "acciones": [
      {
        "n": "Bastón de hueso",
        "d": "+4, 5 pies. 6 (1d8+2) contundente + 9 (2d8) necrótico."
      },
      {
        "n": "Conjuros (INT CD 14, +6)",
        "d": "A voluntad: rayo de escarcha, choque de truenos. Nv1(4): misil mágico, infligir heridas. Nv2(3): oscuridad, misil ácido. Nv3(3): animar muertos (levanta 3 zombis/esqueletos), bola de fuego. Nv4(2): marchitar (5d8+17 necrótico)."
      }
    ]
  },
  {
    "name": "Antipaladín",
    "cr": 8,
    "xp": 3900,
    "type": "pnj",
    "ca": 20,
    "pg": 130,
    "size": "M",
    "entornos": [
      "ciudad",
      "exterior",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Humanoide (antipaladín)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "PP 11",
    "fue": 20,
    "des": 11,
    "con": 18,
    "int": 11,
    "sab": 11,
    "car": 18,
    "tps": "SAB +3, CAR +7",
    "habilidades": "Atletismo +8, Intimidación +7",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Aura de odio",
        "d": "Aliados a 10 pies ganan su bonificador CAR (+4) a tiradas de daño con armas."
      },
      {
        "n": "Aura de miedo",
        "d": "Criaturas enemigas a 10 pies: TS SAB CD 15 o asustadas mientras permanezcan en el aura."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques."
      },
      {
        "n": "Espada larga oscura",
        "d": "+8, 5 pies. 9 (1d8+5) cortante + 9 (2d8) necrótico."
      },
      {
        "n": "Smite oscuro",
        "d": "Como parte de un ataque: gasta un conjuro para infligir +18 (4d8) necrótico adicional. El objetivo TS CON CD 15 o queda asustado 1 minuto."
      },
      {
        "n": "Conjuros (CAR CD 15)",
        "d": "Nv1(4): infligir heridas, mando. Nv2(3): oscuridad, zona de verdad negra. Nv3(3): animar muertos, maldición."
      }
    ],
    "reacciones": [
      {
        "n": "Desviar golpe divino",
        "d": "Cuando un aliado a 5 pies es golpeado: ese ataque le golpea a él en su lugar y recibe la mitad del daño."
      }
    ]
  },
  {
    "name": "Peryton",
    "cr": 2,
    "xp": 450,
    "type": "monstruo",
    "ca": 13,
    "pg": 33,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "20 pies, vuela 60 pies",
    "sentidos": "PP 13",
    "fue": 16,
    "des": 12,
    "con": 13,
    "int": 9,
    "sab": 12,
    "car": 10,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Sombra de humano",
        "d": "Su sombra siempre tiene forma humanoide, independientemente de su posición. Criaturas que lo vean por primera vez: TS SAB CD 10 o pierden 1 acción en confusión."
      },
      {
        "n": "Buceo mortal",
        "d": "Si cae al menos 20 pies y ataca: +9 (2d8) daño extra en ese ataque."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un ciervo y dos alas."
      },
      {
        "n": "Gore",
        "d": "+5, 5 pies. 7 (1d8+3) perforante."
      },
      {
        "n": "Ala",
        "d": "+5, 5 pies. 5 (1d4+3) contundente."
      }
    ]
  },
  {
    "name": "Serpiente Gigante Constrictora",
    "cr": 2,
    "xp": 450,
    "type": "monstruo",
    "ca": 12,
    "pg": 60,
    "size": "E",
    "entornos": [
      "bosque",
      "pantano",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Bestia",
    "alineacion": "Sin alineación",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión ciega 10 pies, PP 11",
    "fue": 19,
    "des": 14,
    "con": 12,
    "int": 1,
    "sab": 10,
    "car": 3,
    "tps": "—",
    "habilidades": "Percepción +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Constricción letal",
        "d": "Criatura aprehendida al inicio del turno de la serpiente: 17 (2d10+6) contundente automático (sin tirada de ataque). La TS para escapar es FUE o DES CD 16."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+6, 10 pies. 11 (2d6+4) perforante."
      },
      {
        "n": "Constricción",
        "d": "+6, 5 pies. 13 (2d8+4) contundente. Aprehende (escapar CD 16) y restringe."
      }
    ]
  },
  {
    "name": "Enjambre de Ratas",
    "cr": 0.25,
    "xp": 50,
    "type": "monstruo",
    "ca": 10,
    "pg": 24,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Bestia (enjambre)",
    "alineacion": "Sin alineación",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión oscuridad 30 pies, PP 10",
    "fue": 9,
    "des": 11,
    "con": 9,
    "int": 2,
    "sab": 10,
    "car": 3,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Encantado, asustado, paralizado, petrificado, aprehendido, derribado; resist. contundente/perforante/cortante",
    "rasgos": [
      {
        "n": "Forma de enjambre",
        "d": "Puede moverse a través del espacio de criaturas enemigas y ocupar su espacio. Si termina turno en espacio de criatura: esa criatura queda acosada (desventaja en ataques que no sean contra el enjambre)."
      },
      {
        "n": "Resistencia a no-mágico",
        "d": "Resist. a daño de armas no mágicas."
      }
    ],
    "acciones": [
      {
        "n": "Mordiscos",
        "d": "+2, 0 pies (ocupa el espacio). 7 (2d6) perforante, o 3 (1d6) si tiene la mitad de HP o menos. TS CON CD 9 o enfermedad (fiebre: desventaja en todas las tiradas 24h)."
      }
    ]
  },
  {
    "name": "Galeb Duhr",
    "cr": 6,
    "xp": 2300,
    "type": "constructo",
    "ca": 16,
    "pg": 85,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "guardian",
    "tipo_str": "Mediana Elemental",
    "alineacion": "Neutral",
    "vel": "15 pies (30 rodando)",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 20,
    "des": 14,
    "con": 20,
    "int": 9,
    "sab": 12,
    "car": 11,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "Veneno, psíquico; resist. no mágico",
    "rasgos": [
      {
        "n": "Falsa apariencia",
        "d": "Inmóvil parece roca normal. PP CD 20 para detectarlo."
      },
      {
        "n": "Animar rocas (1/día)",
        "d": "Anima hasta dos rocas grandes adyacentes como galeb duhr menores (estadísticas reducidas) durante 1 hora."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes de roca."
      },
      {
        "n": "Golpe de roca",
        "d": "+8, 5 pies. 21 (3d10+5) contundente."
      },
      {
        "n": "Rodada (solo sobre terreno llano)",
        "d": "Se mueve hasta 30 pies en línea recta aplastando todo. Criaturas en la línea: TS DES CD 16 o 21 (3d10+5) contundente + derriba."
      }
    ]
  },
  {
    "name": "Golem de Hierro",
    "cr": 16,
    "xp": 15000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "constructo",
    "ca": 20,
    "pg": 210,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Grande Constructo",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 10",
    "fue": 24,
    "des": 9,
    "con": 20,
    "int": 3,
    "sab": 11,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico; todo daño mágico y no mágico (excepto ácido y radiante)",
    "rasgos": [
      {
        "n": "Inmunidad casi total",
        "d": "Inmune a todos los daños excepto ácido (que lo ralentiza 1 turno) y radiante. Los conjuros de nivel 6 o inferior fallan automáticamente contra él."
      },
      {
        "n": "Absorber fuego",
        "d": "Si recibe daño de fuego: recupera HP iguales al daño recibido y su próximo ataque inflige +3d6 fuego."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Espada de hierro",
        "d": "+13, 10 pies. 24 (3d10+8) cortante."
      },
      {
        "n": "Aliento venenoso (Rec. 6)",
        "d": "Cono 15 pies: TS CON CD 19. Fallo: 45 (10d8) veneno + envenenado 1 hora. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Un gólem creado para proteger una fortaleza que ya no existe. Sigue cumpliendo su última orden: no dejar salir a nadie.",
    "porQueEsReto": "Inmune a casi todo daño. Los conjuros de nivel 6 o inferior no le afectan. Solo ácido y radiante le dañan, forzando al grupo a replantear todo su arsenal."
  },
  {
    "name": "Hombre Lagarto",
    "cr": 0.5,
    "xp": 100,
    "type": "humanoide",
    "ca": 15,
    "pg": 22,
    "size": "M",
    "entornos": [
      "pantano",
      "bosque",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (hombre lagarto)",
    "alineacion": "Neutral",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "PP 12",
    "fue": 15,
    "des": 10,
    "con": 13,
    "int": 7,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +4, Supervivencia +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Aguantar respiración",
        "d": "Puede aguantar la respiración 15 minutos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques: uno de mordisco y uno de garra o lanza."
      },
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 5 (1d6+2) perforante."
      },
      {
        "n": "Garra",
        "d": "+4, 5 pies. 4 (1d4+2) cortante."
      },
      {
        "n": "Lanza pesada",
        "d": "+4, 5/20 pies. 5 (1d6+2) perforante."
      }
    ]
  },
  {
    "name": "Rey Lagarto",
    "cr": 4,
    "xp": 1100,
    "type": "humanoide",
    "ca": 15,
    "pg": 78,
    "size": "M",
    "entornos": [
      "pantano",
      "bosque",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (hombre lagarto)",
    "alineacion": "Neutral",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "PP 13",
    "fue": 17,
    "des": 10,
    "con": 16,
    "int": 11,
    "sab": 14,
    "car": 11,
    "tps": "—",
    "habilidades": "Percepción +5, Sigilo +4, Supervivencia +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Aguantar respiración",
        "d": "Puede aguantar la respiración 15 minutos."
      },
      {
        "n": "Fauces poderosas",
        "d": "Al reducir a 0 HP con mordisco: puede usar acción bonus para morder de nuevo a otro objetivo."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques: mordisco + garra + cola."
      },
      {
        "n": "Mordisco real",
        "d": "+5, 5 pies. 9 (1d12+3) perforante."
      },
      {
        "n": "Garra",
        "d": "+5, 5 pies. 6 (1d6+3) cortante."
      },
      {
        "n": "Golpe de cola",
        "d": "+5, 10 pies. 7 (1d8+3) contundente. TS FUE CD 13 o derriba."
      }
    ]
  },
  {
    "name": "Chamán Lagarto",
    "cr": 2,
    "xp": 450,
    "type": "humanoide",
    "ca": 13,
    "pg": 27,
    "size": "M",
    "entornos": [
      "pantano",
      "bosque",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (hombre lagarto)",
    "alineacion": "Neutral",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "PP 13",
    "fue": 15,
    "des": 10,
    "con": 13,
    "int": 10,
    "sab": 15,
    "car": 11,
    "tps": "—",
    "habilidades": "Medicina +4, Percepción +4, Religión +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Aguantar respiración",
        "d": "Puede aguantar la respiración 15 minutos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques."
      },
      {
        "n": "Macana ritual",
        "d": "+4, 5 pies. 5 (1d6+2) contundente."
      },
      {
        "n": "Conjuros (SAB CD 12)",
        "d": "A voluntad: veneno rociado (2d12 ácido). 3/día: curar heridas, plaga de insectos (menor: 2d4 a un objetivo), osificación menor (TS CON CD 12 o velocidad -10 pies 1 minuto). 1/día: llamar relámpago."
      }
    ]
  },
  {
    "name": "Sahuagin",
    "cr": 0.5,
    "xp": 100,
    "type": "humanoide",
    "ca": 12,
    "pg": 22,
    "size": "M",
    "entornos": [
      "pantano",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (sahuagin)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, nada 40 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 10",
    "fue": 13,
    "des": 11,
    "con": 12,
    "int": 12,
    "sab": 13,
    "car": 9,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Frenesí de sangre",
        "d": "Ventaja en ataques contra criaturas que tengan menos de sus HP máx."
      },
      {
        "n": "Respiración acuática",
        "d": "Solo puede respirar bajo el agua."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques: garra + lanza o dos garras."
      },
      {
        "n": "Garra",
        "d": "+3, 5 pies. 3 (1d4+1) cortante."
      },
      {
        "n": "Lanza",
        "d": "+3, 5 pies o 20/60 pies. 4 (1d6+1) perforante."
      }
    ]
  },
  {
    "name": "Barón Sahuagin",
    "cr": 5,
    "xp": 1800,
    "type": "humanoide",
    "ca": 16,
    "pg": 76,
    "size": "G",
    "entornos": [
      "pantano",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Grande Humanoide (sahuagin)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, nada 50 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 12",
    "fue": 19,
    "des": 15,
    "con": 16,
    "int": 14,
    "sab": 13,
    "car": 17,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Frenesí de sangre",
        "d": "Ventaja en ataques contra criaturas con menos de sus HP máx."
      },
      {
        "n": "Magia innata (CAR CD 14)",
        "d": "3/día: encantar persona (solo sahuagin y criaturas acuáticas). 1/día: dominar a bestia (acuática)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Cuatro ataques: dos lanzas + dos garras."
      },
      {
        "n": "Lanza mortal",
        "d": "+6, 5 pies. 11 (2d6+4) perforante."
      },
      {
        "n": "Garra brutal",
        "d": "+6, 5 pies. 9 (2d4+4) cortante."
      }
    ]
  },
  {
    "name": "Troglodita",
    "cr": 0.25,
    "xp": 50,
    "type": "humanoide",
    "ca": 11,
    "pg": 13,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (troglodita)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 9",
    "fue": 14,
    "des": 10,
    "con": 14,
    "int": 6,
    "sab": 10,
    "car": 6,
    "tps": "—",
    "habilidades": "Sigilo +2",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Hedor de troglodita",
        "d": "Criatura no-troglodita a 5 pies al inicio de su turno: TS CON CD 12 o envenenada hasta inicio de su siguiente turno. Los trogloditas son inmunes."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 4 (1d4+2) perforante."
      },
      {
        "n": "Garra",
        "d": "+4, 5 pies. 4 (1d4+2) cortante."
      }
    ]
  },
  {
    "name": "Doppelganger",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 14,
    "pg": 52,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Monstruosidad (cambiaformas)",
    "alineacion": "Neutral",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 11,
    "des": 18,
    "con": 14,
    "int": 11,
    "sab": 12,
    "car": 14,
    "tps": "—",
    "habilidades": "Engaño +6, Perspicacia +3",
    "inmunidades": "Encantado",
    "rasgos": [
      {
        "n": "Cambiaformas",
        "d": "Puede transformarse en cualquier humanoide de talla Mediana o Pequeña que haya visto, o volver a su forma verdadera. Sus estadísticas no cambian."
      },
      {
        "n": "Lectura de mentes ambigua",
        "d": "Puede leer pensamientos superficiales de criaturas a 60 pies a voluntad. Obtiene ventaja en Engaño, Perspicacia y Persuasión contra criaturas cuya mente haya leído."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de garras."
      },
      {
        "n": "Garras",
        "d": "+6, 5 pies. 7 (1d6+4) cortante."
      },
      {
        "n": "Leer mente",
        "d": "Lee pensamientos superficiales de una criatura a 60 pies. Sabe cuál es su aliado más cercano y sus intenciones inmediatas."
      }
    ]
  },
  {
    "name": "Mephit de Magma",
    "cr": 0.5,
    "xp": 100,
    "type": "elemental",
    "ca": 11,
    "pg": 22,
    "size": "P",
    "entornos": [
      "mazmorra",
      "infernal"
    ],
    "role": "tropa",
    "tipo_str": "Pequeña Elemental",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, vuela 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 10,
    "des": 12,
    "con": 10,
    "int": 7,
    "sab": 11,
    "car": 10,
    "tps": "—",
    "habilidades": "Sigilo +3",
    "inmunidades": "Fuego, veneno",
    "rasgos": [
      {
        "n": "Muerte explosiva",
        "d": "Al morir explota: todos a 5 pies TS DES CD 11 o 7 (2d6) fuego."
      },
      {
        "n": "Forma de lava",
        "d": "Puede moverse a través de grietas de 1 pulgada sin dificultad."
      }
    ],
    "acciones": [
      {
        "n": "Garras ígneas",
        "d": "+3, 5 pies. 3 (1d4+1) cortante + 2 (1d4) fuego."
      },
      {
        "n": "Escupir lava (Rec. 6)",
        "d": "Criatura a 30 pies: TS DES CD 11. Fallo: 7 (2d6) fuego. Éxito: mitad."
      }
    ]
  },
  {
    "name": "Mephit de Humo",
    "cr": 0.25,
    "xp": 50,
    "type": "elemental",
    "ca": 12,
    "pg": 10,
    "size": "P",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Pequeña Elemental",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, vuela 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 6,
    "des": 14,
    "con": 12,
    "int": 10,
    "sab": 10,
    "car": 11,
    "tps": "—",
    "habilidades": "Percepción +2, Sigilo +4",
    "inmunidades": "Fuego, veneno; resist. relámpago",
    "rasgos": [
      {
        "n": "Nube de humo (1/día)",
        "d": "Exhala humo opaco en radio 20 pies. Criaturas en el humo: completamente oscurecidas 1 minuto (viento dispersa en 1 turno)."
      },
      {
        "n": "Muerte en humo",
        "d": "Al morir: nube de humo en radio 5 pies que dura 1 minuto."
      }
    ],
    "acciones": [
      {
        "n": "Garras de humo",
        "d": "+4, 5 pies. 4 (1d4+2) cortante."
      },
      {
        "n": "Aliento tóxico (Rec. 6)",
        "d": "Cono 15 pies: TS CON CD 10. Fallo: 4 (1d8) veneno + envenenado hasta fin del siguiente turno."
      }
    ]
  },
  {
    "name": "Will-o-Wisp",
    "cr": 2,
    "xp": 450,
    "type": "muerto",
    "ca": 19,
    "pg": 22,
    "size": "P",
    "entornos": [
      "pantano",
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Pequeña No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "50 pies (vuela)",
    "sentidos": "Visión oscuridad 120 pies, PP 12",
    "fue": 1,
    "des": 28,
    "con": 10,
    "int": 13,
    "sab": 14,
    "car": 11,
    "tps": "—",
    "habilidades": "Arcanos +3, Percepción +4",
    "inmunidades": "Relámpago, veneno; resist. ácido/fuego/frío/no mágico; incorpóreo",
    "rasgos": [
      {
        "n": "Consumir vida",
        "d": "Al reducir a 0 HP a criatura: recupera 10 (3d6) HP."
      },
      {
        "n": "Luz efímera",
        "d": "Puede encenderse u oscurecerse como acción bonus. Cuando brilla: luz brillante 5 pies, tenue 10 pies. Cuando oscuro: invisible."
      },
      {
        "n": "Forma incorpórea",
        "d": "Puede moverse a través de objetos y criaturas (cuesta extra). Si termina dentro: 5 de fuerza."
      }
    ],
    "acciones": [
      {
        "n": "Descarga eléctrica",
        "d": "+4, 5 pies. 10 (3d6) relámpago."
      }
    ]
  },
  {
    "name": "Ogro Zombi",
    "cr": 2,
    "xp": 450,
    "type": "muerto",
    "ca": 8,
    "pg": 85,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Grande No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 8",
    "fue": 19,
    "des": 6,
    "con": 18,
    "int": 3,
    "sab": 6,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno",
    "rasgos": [
      {
        "n": "Tenacidad no-muerta",
        "d": "Al caer a 0 HP: TS CON CD 5+daño recibido. Si supera, queda a 1 HP. No funciona con daño radiante o golpe de gracia."
      },
      {
        "n": "Lento pero imparable",
        "d": "No puede ser ralentizado por hechizos de movimiento. Su velocidad no puede reducirse por magia."
      }
    ],
    "acciones": [
      {
        "n": "Aplastamiento",
        "d": "+6, 5 pies. 13 (2d8+4) contundente. TS FUE CD 14 o derriba."
      }
    ]
  },
  {
    "name": "Caballero de la Muerte",
    "cr": 17,
    "xp": 18000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "muerto",
    "ca": 20,
    "pg": 180,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior",
      "ciudad"
    ],
    "role": "jefe",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 11",
    "fue": 20,
    "des": 11,
    "con": 20,
    "int": 12,
    "sab": 16,
    "car": 18,
    "tps": "DES +6, SAB +9, CAR +10",
    "habilidades": "Atletismo +11, Percepción +9",
    "inmunidades": "Veneno, frío, necrótico; resist. no mágico no plateado",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede superarla."
      },
      {
        "n": "Aura de odio divino",
        "d": "Criaturas buenas a 30 pies: desventaja en TS. Aliados a 30 pies: +4 daño en sus ataques."
      },
      {
        "n": "Rechazo de turno",
        "d": "Inmune a Turno de No-muertos y Turno de Profanos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Cuatro ataques."
      },
      {
        "n": "Espada maldita",
        "d": "+11, 10 pies. 13 (2d6+6) cortante + 18 (4d8) necrótico."
      },
      {
        "n": "Smite oscuro divino",
        "d": "Gasta ranura de conjuro (nivel 1-5): +1d8 necrótico por nivel de la ranura."
      },
      {
        "n": "Conjuros (CAR CD 18)",
        "d": "Nv1(4): castigo divino oscuro. Nv2(3): oscuridad. Nv3(3): animar muertos. Nv4(3): marchitar. Nv5(2): contagio."
      }
    ],
    "reacciones": [
      {
        "n": "Retribución divina oscura",
        "d": "Cuando golpeado: 11 (2d10) necrótico al atacante."
      }
    ],
    "descripcionBoss": "Un paladín que cayó tan bajo que la muerte misma le rechazó. Ahora sirve a dioses que no tienen nombre en ningún panteón mortal.",
    "porQueEsReto": "CA 20, cuatro ataques con necrótico masivo, aura que debilita TS de todo el grupo, y retribución automática al golpearle. Resistencias legendarias complican cualquier plan."
  },
  {
    "name": "Nothic",
    "cr": 2,
    "xp": 450,
    "type": "aberracion",
    "ca": 15,
    "pg": 45,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Aberración",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión verdadera 120 pies, PP 14",
    "fue": 14,
    "des": 16,
    "con": 16,
    "int": 13,
    "sab": 10,
    "car": 8,
    "tps": "—",
    "habilidades": "Arcanos +3, Perspicacia +4, Percepción +4, Sigilo +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Percepción anímica",
        "d": "Puede percibir la presencia de criaturas invisibles o en el Plano Etéreo a 30 pies."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de garras."
      },
      {
        "n": "Garra",
        "d": "+4, 5 pies. 6 (1d6+3) cortante."
      },
      {
        "n": "Mirada desgarradora",
        "d": "+4 (SAB), rango 30 pies. 10 (3d6) psíquico. TS SAB CD 12: mitad. El nothic aprende uno de los secretos del objetivo (el DM elige)."
      }
    ]
  },
  {
    "name": "Cloaker",
    "cr": 8,
    "xp": 3900,
    "type": "aberracion",
    "ca": 14,
    "pg": 78,
    "size": "G",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Aberración",
    "alineacion": "Caótico Neutral",
    "vel": "10 pies, vuela 40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 13",
    "fue": 17,
    "des": 15,
    "con": 15,
    "int": 13,
    "sab": 12,
    "car": 14,
    "tps": "—",
    "habilidades": "Sigilo +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Falsa apariencia",
        "d": "Inmóvil pegado al techo parece una capa oscura. PP Percepción CD 20 para detectarlo."
      },
      {
        "n": "Luz dañina",
        "d": "En luz brillante: tiene desventaja en ataques y tiradas de habilidad."
      },
      {
        "n": "Reacciones múltiples",
        "d": "Puede usar hasta 3 reacciones por ronda, pero solo una por turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y una cola, o usa Moan."
      },
      {
        "n": "Mordisco",
        "d": "+6, 5 pies. 15 (2d10+4) perforante. Si impacta: envuelve al objetivo. Envuelto: ciego, restringido, +10 (3d6) ácido/turno. Escapar: FUE o DES CD 15."
      },
      {
        "n": "Cola",
        "d": "+6, 10 pies. 7 (1d6+4) cortante."
      },
      {
        "n": "Moan",
        "d": "Criaturas a 60 pies: TS SAB CD 13 o asustadas hasta inicio del siguiente turno del cloaker."
      }
    ]
  },
  {
    "name": "Dragón Negro Adulto",
    "cr": 14,
    "xp": 11500,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "dragon",
    "ca": 19,
    "pg": 195,
    "size": "E",
    "entornos": [
      "pantano",
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Dragón",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, nada 40 pies, vuela 80 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 22",
    "fue": 23,
    "des": 14,
    "con": 21,
    "int": 14,
    "sab": 13,
    "car": 17,
    "tps": "DES +7, CON +10, SAB +6, CAR +8",
    "habilidades": "Percepción +11, Sigilo +7",
    "inmunidades": "Ácido",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede superarla."
      },
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      },
      {
        "n": "Aura corrosiva",
        "d": "En el pantano que habita: el agua y superficies en radio 60 pies son ligeramente ácidas. Criaturas que empiecen su turno en contacto con ellas: 5 ácido."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras o usa Presencia Aterradora."
      },
      {
        "n": "Mordisco",
        "d": "+12, 10 pies. 17 (2d10+6) perforante + 4 (1d8) ácido."
      },
      {
        "n": "Garra",
        "d": "+12, 5 pies. 13 (2d6+6) cortante."
      },
      {
        "n": "Cola",
        "d": "+12, 15 pies. 15 (2d8+6) contundente."
      },
      {
        "n": "Presencia aterradora",
        "d": "Todos a 120 pies: TS SAB CD 16 o asustados 1 minuto."
      },
      {
        "n": "Aliento de ácido (Rec. 5-6)",
        "d": "Línea 60 pies × 5 pies. TS DES CD 18: 54 (12d8) ácido. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Lleva tres siglos pudriendo el pantano desde dentro. Cada árbol muerto, cada río negro, cada aldea abandonada: obra suya.",
    "porQueEsReto": "Resistencia legendaria 3 veces, presencia aterradora para todo el grupo, 195 HP, y su ácido disuelve armaduras (reduce CA 1 punto acumulable hasta descanso largo)."
  },
  {
    "name": "Gorgona",
    "cr": 5,
    "xp": 1800,
    "type": "monstruo",
    "ca": 19,
    "pg": 114,
    "size": "G",
    "entornos": [
      "exterior",
      "bosque"
    ],
    "role": "guardian",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 20,
    "des": 11,
    "con": 18,
    "int": 2,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "Veneno, petrificado",
    "rasgos": [
      {
        "n": "Pisotear",
        "d": "Si el objetivo cae derribado adyacente: puede usar acción bonus para pisotear (15 (2d10+4) contundente, TS FUE CD 14 o derribado de nuevo)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de cornada."
      },
      {
        "n": "Cornada",
        "d": "+8, 5 pies. 18 (2d12+5) perforante. TS FUE CD 16 o derriba."
      },
      {
        "n": "Aliento de piedra (Rec. 5-6)",
        "d": "Cono 30 pies. TS CON CD 13. Fallo: restringida. Fallo 2° consecutivo: petrificada permanentemente (salvo conjuro)."
      }
    ]
  },
  {
    "name": "Yuan-ti Sangre Pura",
    "cr": 1,
    "xp": 200,
    "type": "humanoide",
    "ca": 11,
    "pg": 40,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (yuan-ti)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 11,
    "des": 12,
    "con": 11,
    "int": 13,
    "sab": 12,
    "car": 14,
    "tps": "—",
    "habilidades": "Engaño +4, Sigilo +3",
    "inmunidades": "Veneno; inmune al hechizo encantar",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      },
      {
        "n": "Cambiaformas limitado",
        "d": "Puede transformarse en serpiente Mediana o volver a su forma humana. Stats iguales."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques: espada corta y mordisco de serpiente."
      },
      {
        "n": "Espada corta",
        "d": "+3, 5 pies. 4 (1d6+1) perforante."
      },
      {
        "n": "Mordisco de serpiente",
        "d": "+3, 5 pies. 1 perforante + 7 (2d6) veneno (CD 11 CON: mitad)."
      },
      {
        "n": "Conjuros (CAR CD 12)",
        "d": "A voluntad: animal friendship (solo serpientes), veneno rociado. 3/día: encantar persona, oscuridad."
      }
    ]
  },
  {
    "name": "Yuan-ti Malison",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 12,
    "pg": 66,
    "size": "M",
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Monstruosidad (yuan-ti)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 16,
    "des": 14,
    "con": 13,
    "int": 14,
    "sab": 12,
    "car": 16,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +4",
    "inmunidades": "Veneno; inmune encantado",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques: cimitarra y mordisco o constrictor."
      },
      {
        "n": "Cimitarra",
        "d": "+5, 5 pies. 6 (1d6+3) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 5 (1d4+3) perforante + 7 (2d6) veneno (CD 12: mitad)."
      },
      {
        "n": "Constricción (tipo constrictor)",
        "d": "+5, 5 pies. 10 (2d6+3) contundente. Aprehende (escapar CD 14)."
      }
    ]
  },
  {
    "name": "Pesadilla",
    "cr": 3,
    "xp": 700,
    "type": "infernal",
    "ca": 13,
    "pg": 68,
    "size": "G",
    "entornos": [
      "infernal",
      "exterior",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Infernal",
    "alineacion": "Neutral Malvado",
    "vel": "60 pies, vuela 90 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 18,
    "des": 15,
    "con": 16,
    "int": 10,
    "sab": 13,
    "car": 15,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Fuego",
    "rasgos": [
      {
        "n": "Casco ígnea",
        "d": "Criatura que entre en su espacio o golpee a 5 pies: 7 (2d6) fuego."
      },
      {
        "n": "Montura infernal",
        "d": "Jinete inmune al fuego de la pesadilla mientras esté montado."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques de casco."
      },
      {
        "n": "Casco ardiente",
        "d": "+6, 5 pies. 13 (2d8+4) contundente + 7 (2d6) fuego."
      },
      {
        "n": "Paso etéreo",
        "d": "Se traslada con su jinete al Plano Etéreo y viceversa."
      }
    ]
  },
  {
    "name": "Kenku",
    "cr": 0.25,
    "xp": 50,
    "type": "humanoide",
    "ca": 13,
    "pg": 13,
    "size": "P",
    "entornos": [
      "ciudad",
      "mazmorra",
      "bosque"
    ],
    "role": "tropa",
    "tipo_str": "Pequeña Humanoide (kenku)",
    "alineacion": "Caótico Neutral",
    "vel": "30 pies",
    "sentidos": "PP 14",
    "fue": 10,
    "des": 16,
    "con": 10,
    "int": 11,
    "sab": 10,
    "car": 10,
    "tps": "—",
    "habilidades": "Engaño +4, Percepción +4, Sigilo +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Imitación",
        "d": "Puede copiar con perfección cualquier sonido o voz oída. TS Perspicacia CD 14 para detectar."
      },
      {
        "n": "Emboscador",
        "d": "Ventaja en ataques contra criaturas sorprendidas en el primer turno."
      }
    ],
    "acciones": [
      {
        "n": "Cimitarra",
        "d": "+5, 5 pies. 6 (1d6+3) cortante."
      },
      {
        "n": "Arco corto",
        "d": "+5, 80/320 pies. 6 (1d6+3) perforante."
      }
    ]
  },
  {
    "name": "Gárgola",
    "cr": 2,
    "xp": 450,
    "type": "elemental",
    "ca": 15,
    "pg": 52,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "exterior"
    ],
    "role": "guardian",
    "tipo_str": "Mediana Elemental",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, vuela 60 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 15,
    "des": 11,
    "con": 16,
    "int": 6,
    "sab": 11,
    "car": 7,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico; resist. no mágico no adamantino",
    "rasgos": [
      {
        "n": "Falsa apariencia",
        "d": "Inmóvil parece estatua de piedra. PP CD 15 para detectarla."
      },
      {
        "n": "Forma pétrea",
        "d": "Resistencia al daño contundente, incluido mágico."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras."
      },
      {
        "n": "Garra",
        "d": "+4, 5 pies. 5 (1d6+2) cortante."
      },
      {
        "n": "Mordisco de piedra (Rec. 5-6)",
        "d": "+4, 5 pies. 12 (2d8+3) perforante. TS FUE CD 12 o aprehendido."
      }
    ]
  },
  {
    "name": "Espantapájaros",
    "cr": 1,
    "xp": 200,
    "type": "constructo",
    "ca": 11,
    "pg": 36,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Constructo",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 11,
    "des": 13,
    "con": 11,
    "int": 10,
    "sab": 10,
    "car": 14,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, psíquico",
    "rasgos": [
      {
        "n": "Falsa apariencia",
        "d": "Inmóvil parece un espantapájaros ordinario. PP CD 18 para detectarlo."
      },
      {
        "n": "Mirada aterradora",
        "d": "Criatura a 30 pies que lo vea: TS SAB CD 11 o asustada 1 turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras."
      },
      {
        "n": "Garra ígnea",
        "d": "+3, 5 pies. 6 (2d4+1) cortante + 3 (1d6) fuego."
      },
      {
        "n": "Visaje aterrador",
        "d": "Criatura a 30 pies: TS SAB CD 11. Fallo: 5 (2d4) psíquico + asustada 1 minuto."
      }
    ]
  },
  {
    "name": "Hombre Rata",
    "cr": 2,
    "xp": 450,
    "type": "humanoide",
    "ca": 12,
    "pg": 33,
    "size": "P",
    "entornos": [
      "ciudad",
      "mazmorra",
      "bosque"
    ],
    "role": "amenaza",
    "tipo_str": "Pequeña Humanoide (cambiaformas)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, nada 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 10,
    "des": 15,
    "con": 12,
    "int": 11,
    "sab": 10,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +4, Sigilo +4",
    "inmunidades": "Resist. no mágico no plateado",
    "rasgos": [
      {
        "n": "Cambiaformas",
        "d": "Puede transformarse en rata Pequeña, en híbrido rata-humano o en forma humana."
      },
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción por olfato."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque (híbrido)",
        "d": "Un mordisco y una daga."
      },
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 4 (1d4+2) perforante. TS CON CD 11 o lycantropía (wererat)."
      },
      {
        "n": "Daga",
        "d": "+4, 5/20 pies. 4 (1d4+2) perforante."
      }
    ]
  },
  {
    "name": "Cubo Gelatinoso",
    "cr": 2,
    "xp": 450,
    "type": "monstruo",
    "ca": 6,
    "pg": 84,
    "size": "E",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Ooze",
    "alineacion": "Sin alineación",
    "vel": "15 pies",
    "sentidos": "Visión ciega 60 pies, PP 8",
    "fue": 14,
    "des": 3,
    "con": 20,
    "int": 1,
    "sab": 6,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Ciego, encantado, asustado, agotado; resist. ácido",
    "rasgos": [
      {
        "n": "Transparente",
        "d": "PP CD 15 para detectar el cubo inmóvil. Criaturas que no lo detecten pueden caminar dentro."
      },
      {
        "n": "Arrastre ácido",
        "d": "Criatura engullida: cegada, restringida, 21 (6d6) ácido inicio de cada turno del cubo. Escapar: FUE CD 12."
      }
    ],
    "acciones": [
      {
        "n": "Pseudópodo",
        "d": "+4, 5 pies. 10 (3d6) ácido. TS DES CD 12 o engullido."
      },
      {
        "n": "Engullir",
        "d": "Objetivo derribado/restringido a 5 pies: TS DES CD 12 o engullido (sin tirada de ataque)."
      }
    ]
  },
  {
    "name": "Mouther Balbuceante",
    "cr": 2,
    "xp": 450,
    "type": "aberracion",
    "ca": 9,
    "pg": 67,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Aberración",
    "alineacion": "Neutral",
    "vel": "10 pies, nada 10 pies",
    "sentidos": "Visión ciega 30 pies, PP 10",
    "fue": 10,
    "des": 8,
    "con": 16,
    "int": 3,
    "sab": 10,
    "car": 6,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Asustado, aprehendido, derribado; resist. ácido",
    "rasgos": [
      {
        "n": "Caos aberrante",
        "d": "Criatura adyacente al inicio de su turno: TS SAB CD 10 o pierde concentración y no puede usar reacciones 1 turno."
      },
      {
        "n": "Suelo baboso",
        "d": "Su espacio y adyacentes son terreno difícil hasta su siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Mordiscos",
        "d": "+2, 5 pies. 17 (5d6) perforante. TS CON CD 13 o sangrado: 3 (1d6) perforante/turno hasta curación (acumulable)."
      }
    ]
  },
  {
    "name": "Cráneo en Llamas",
    "cr": 4,
    "xp": 1100,
    "type": "muerto",
    "ca": 13,
    "pg": 40,
    "size": "P",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Pequeña No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "0 pies, vuela 40 pies",
    "sentidos": "Visión ciega 60 pies, PP 10",
    "fue": 1,
    "des": 17,
    "con": 14,
    "int": 11,
    "sab": 10,
    "car": 11,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno, frío, necrótico, relámpago; resist. no mágico",
    "rasgos": [
      {
        "n": "Regeneración ígnea",
        "d": "Recupera 10 HP inicio de turno. No regenera si recibe daño radiante o agua bendita. A 0 HP sin esos daños: regresa con 1 HP en 1 hora."
      },
      {
        "n": "Iluminación",
        "d": "Emite luz brillante 15 pies, tenue 15 más."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres conjuros: misil mágico (3 dardos de 1d4+1 fuego cada uno)."
      },
      {
        "n": "Conjuros (INT CD 13)",
        "d": "A voluntad: escudo. 3/día: bola de fuego (8d6, CD 13). 1/día: fragmento de fuego (5d6, área de explosión CD 13)."
      }
    ]
  },
  {
    "name": "Revenant",
    "cr": 5,
    "xp": 1800,
    "type": "muerto",
    "ca": 13,
    "pg": 136,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 18,
    "des": 14,
    "con": 18,
    "int": 13,
    "sab": 16,
    "car": 18,
    "tps": "FUE +7, CON +7, SAB +6, CAR +7",
    "habilidades": "Atletismo +7, Intimidación +7, Percepción +6",
    "inmunidades": "Veneno; resist. no mágico no plateado",
    "rasgos": [
      {
        "n": "Implacable",
        "d": "Si cae a 0 HP: regresa en 1d4h con 1 HP. Solo muere permanente si su objetivo de venganza muere primero."
      },
      {
        "n": "Sentido del objetivo",
        "d": "Conoce dirección y distancia exacta a su objetivo en cualquier plano."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos puños."
      },
      {
        "n": "Puño vengativo",
        "d": "+7, 5 pies. 11 (2d6+4) contundente. TS CON CD 14 o aturdido hasta fin del siguiente turno."
      },
      {
        "n": "Agarre espectral (Rec. 5-6)",
        "d": "Aprehende objetivo a 5 pies (escapar FUE CD 14). Mientras aprehendido: paralizado."
      }
    ]
  },
  {
    "name": "Dragón Joven de Latón",
    "cr": 4,
    "xp": 1100,
    "type": "dragon",
    "ca": 17,
    "pg": 110,
    "size": "G",
    "entornos": [
      "exterior",
      "bosque",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Caótico Bueno",
    "vel": "40 pies, excava 20 pies, vuela 80 pies",
    "sentidos": "Ceguera 10 pies, oscuridad 60 pies, PP 14",
    "fue": 17,
    "des": 10,
    "con": 15,
    "int": 12,
    "sab": 11,
    "car": 15,
    "tps": "DES +2, CON +4, SAB +2, CAR +4",
    "habilidades": "Percepción +4, Persuasión +4, Sigilo +2",
    "inmunidades": "Fuego",
    "rasgos": [
      {
        "n": "Parlanchín",
        "d": "Puede enredar a un humanoide en charla (TS Perspicacia CD 14): ese objetivo tiene desventaja en el primer ataque contra el dragón."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+5, 10 pies. 14 (2d10+3) perforante."
      },
      {
        "n": "Garra",
        "d": "+5, 5 pies. 10 (2d6+3) cortante."
      },
      {
        "n": "Aliento dual (Rec. 5-6)",
        "d": "Elige: Fuego (línea 40×5 pies, TS DES CD 13: 42 (12d6)) O Sueño (cono 30 pies, TS CON CD 13 o dormido 5 minutos)."
      }
    ]
  },
  {
    "name": "Dragón Joven de Cobre",
    "cr": 5,
    "xp": 1800,
    "type": "dragon",
    "ca": 17,
    "pg": 119,
    "size": "G",
    "entornos": [
      "bosque",
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Caótico Bueno",
    "vel": "40 pies, trepa 40 pies, vuela 80 pies",
    "sentidos": "Ceguera 10 pies, oscuridad 60 pies, PP 16",
    "fue": 17,
    "des": 12,
    "con": 15,
    "int": 14,
    "sab": 11,
    "car": 15,
    "tps": "DES +3, CON +4, SAB +2, CAR +4",
    "habilidades": "Engaño +4, Percepción +6, Sigilo +3",
    "inmunidades": "Ácido",
    "rasgos": [
      {
        "n": "Paso lento",
        "d": "Al impactar: puede aplicar Paso Lento (TS DES CD 13) para reducir velocidad del objetivo a 0 hasta su siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+5, 10 pies. 12 (2d8+3) perforante."
      },
      {
        "n": "Garra",
        "d": "+5, 5 pies. 10 (2d6+3) cortante."
      },
      {
        "n": "Aliento dual (Rec. 5-6)",
        "d": "Elige: Ácido (línea 40 pies, TS DES CD 13: 40 (9d8)) O Parálisis (cono 30 pies, TS CON CD 13 o paralizado hasta fin del siguiente turno del dragón)."
      }
    ]
  },
  {
    "name": "Hombre Tigre",
    "cr": 5,
    "xp": 1800,
    "type": "humanoide",
    "ca": 12,
    "pg": 120,
    "size": "M",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (cambiaformas)",
    "alineacion": "Neutral",
    "vel": "30 pies (40 tigre)",
    "sentidos": "Visión oscuridad 60 pies, PP 15",
    "fue": 17,
    "des": 15,
    "con": 17,
    "int": 10,
    "sab": 13,
    "car": 11,
    "tps": "FUE +5, DES +4, SAB +3",
    "habilidades": "Percepción +5, Sigilo +4",
    "inmunidades": "Resist. no mágico no plateado",
    "rasgos": [
      {
        "n": "Cambiaformas",
        "d": "Puede transformarse en tigre Grande, híbrido o forma humana."
      },
      {
        "n": "Zarpazo derribador",
        "d": "En tigre o híbrido: si ambas garras impactan al mismo objetivo: TS FUE CD 13 o derriba."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos zarpazos."
      },
      {
        "n": "Mordisco",
        "d": "+5, 5 pies. 8 (1d10+3) perforante. TS CON CD 13 o lycantropía."
      },
      {
        "n": "Zarpazo",
        "d": "+5, 5 pies. 7 (1d8+3) cortante."
      }
    ]
  },
  {
    "name": "Acechador Invisible",
    "cr": 6,
    "xp": 2300,
    "type": "elemental",
    "ca": 14,
    "pg": 104,
    "size": "M",
    "entornos": [
      "ciudad",
      "mazmorra",
      "exterior",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Elemental",
    "alineacion": "Neutral",
    "vel": "50 pies, vuela 50 pies",
    "sentidos": "Visión ciega 60 pies, PP 11",
    "fue": 16,
    "des": 19,
    "con": 14,
    "int": 10,
    "sab": 15,
    "car": 11,
    "tps": "—",
    "habilidades": "Percepción +8, Sigilo +10",
    "inmunidades": "Veneno; resist. no mágico",
    "rasgos": [
      {
        "n": "Permanentemente invisible",
        "d": "Solo visible con Ver Invisible o Vista Verdadera."
      },
      {
        "n": "Rastreador implacable",
        "d": "Conoce la dirección y distancia de su objetivo asignado en cualquier plano."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes."
      },
      {
        "n": "Golpe aéreo",
        "d": "+6, 5 pies. 10 (2d6+3) contundente. Al estar invisible: ventaja en el ataque y el objetivo tiene desventaja en la TS."
      }
    ]
  },
  {
    "name": "Gigante de Escarcha",
    "cr": 8,
    "xp": 3900,
    "type": "gigante",
    "ca": 15,
    "pg": 138,
    "size": "E",
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "role": "guardian",
    "tipo_str": "Enorme Gigante",
    "alineacion": "Neutral Malvado",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 23,
    "des": 9,
    "con": 21,
    "int": 9,
    "sab": 10,
    "car": 12,
    "tps": "CON +8, CAR +4",
    "habilidades": "Atletismo +9, Percepción +3",
    "inmunidades": "Frío",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos hachas de batalla."
      },
      {
        "n": "Hacha de batalla",
        "d": "+9, 10 pies. 25 (3d12+6) cortante + 7 (2d6) frío."
      },
      {
        "n": "Lanzar roca",
        "d": "+9, 60/240 pies. 28 (4d10+6) contundente."
      }
    ]
  },
  {
    "name": "Gigante de Fuego",
    "cr": 9,
    "xp": 5000,
    "type": "gigante",
    "ca": 18,
    "pg": 162,
    "size": "E",
    "entornos": [
      "mazmorra",
      "infernal"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Gigante",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "PP 10",
    "fue": 25,
    "des": 9,
    "con": 23,
    "int": 10,
    "sab": 14,
    "car": 13,
    "tps": "DES +3, CON +9, SAB +5, CAR +5",
    "habilidades": "Atletismo +11, Percepción +5",
    "inmunidades": "Fuego",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos espadas."
      },
      {
        "n": "Espada ígnea",
        "d": "+11, 10 pies. 28 (6d6+7) cortante + 7 (2d6) fuego."
      },
      {
        "n": "Lanzar roca ardiente",
        "d": "+11, 60/240 pies. 29 (4d10+7) contundente + 7 (2d6) fuego."
      }
    ]
  },
  {
    "name": "Gigante de Nube",
    "cr": 9,
    "xp": 5000,
    "type": "gigante",
    "ca": 14,
    "pg": 200,
    "size": "E",
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Gigante",
    "alineacion": "Neutral",
    "vel": "40 pies, vuela 40 pies",
    "sentidos": "PP 16",
    "fue": 27,
    "des": 10,
    "con": 22,
    "int": 12,
    "sab": 16,
    "car": 16,
    "tps": "CON +9, SAB +6, CAR +6",
    "habilidades": "Perspicacia +6, Percepción +6, Persuasión +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción por olfato."
      },
      {
        "n": "Magia innata (CAR CD 14)",
        "d": "A voluntad: detectar magia, niebla. 3/día: levitar. 1/día: control del tiempo, volar."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos espadas de bastardo."
      },
      {
        "n": "Espada de bastardo",
        "d": "+12, 10 pies. 21 (3d8+8) cortante."
      },
      {
        "n": "Lanzar roca",
        "d": "+12, 60/240 pies. 30 (4d10+8) contundente."
      }
    ]
  },
  {
    "name": "Dragón Joven de Plata",
    "cr": 9,
    "xp": 5000,
    "type": "dragon",
    "ca": 18,
    "pg": 168,
    "size": "G",
    "entornos": [
      "exterior",
      "ciudad",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Legal Bueno",
    "vel": "40 pies, vuela 80 pies",
    "sentidos": "Ceguera 30 pies, oscuridad 120 pies, PP 18",
    "fue": 23,
    "des": 10,
    "con": 21,
    "int": 14,
    "sab": 11,
    "car": 19,
    "tps": "DES +4, CON +9, SAB +4, CAR +8",
    "habilidades": "Arcanos +6, Historia +6, Percepción +8, Sigilo +4",
    "inmunidades": "Frío",
    "rasgos": [
      {
        "n": "Cambiaformas",
        "d": "Puede transformarse en humanoide o bestia de CR igual o menor."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+11, 10 pies. 14 (2d10+3) perforante + 4 (1d8) frío."
      },
      {
        "n": "Garra",
        "d": "+11, 5 pies. 10 (2d6+3) cortante."
      },
      {
        "n": "Aliento dual (Rec. 5-6)",
        "d": "Elige: Frío (cono 60 pies, TS CON CD 17: 54 (12d8)) O Parálisis (cono 30 pies, TS CON CD 17 o paralizado hasta fin del siguiente turno)."
      }
    ]
  },
  {
    "name": "Dragón Adulto Verde",
    "cr": 15,
    "xp": 13000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "dragon",
    "ca": 19,
    "pg": 207,
    "size": "E",
    "entornos": [
      "bosque",
      "pantano",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Dragón",
    "alineacion": "Legal Malvado",
    "vel": "40 pies, nada 40 pies, vuela 80 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 21",
    "fue": 23,
    "des": 12,
    "con": 21,
    "int": 18,
    "sab": 15,
    "car": 17,
    "tps": "DES +6, CON +10, INT +9, SAB +7, CAR +8",
    "habilidades": "Engaño +8, Percepción +12, Sigilo +6",
    "inmunidades": "Veneno",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede superarla."
      },
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras o Presencia Aterradora."
      },
      {
        "n": "Mordisco",
        "d": "+13, 10 pies. 17 (2d10+6) perforante + 7 (2d6) veneno."
      },
      {
        "n": "Garra",
        "d": "+13, 5 pies. 13 (2d6+6) cortante."
      },
      {
        "n": "Presencia aterradora",
        "d": "Todos a 120 pies: TS SAB CD 16 o asustados 1 minuto."
      },
      {
        "n": "Aliento de gas venenoso (Rec. 5-6)",
        "d": "Cono 60 pies. TS CON CD 18: 56 (16d6) veneno. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Lleva cinco siglos tejiendo su influencia en el bosque. Cada árbol conoce su nombre. Los druidas son sus espías involuntarios.",
    "porQueEsReto": "Gas veneno en cono de 60 pies (56 daño), Presencia aterradora radio 120, y su INT 18 hace que anticipe exactamente los movimientos del grupo."
  },
  {
    "name": "Dragón Adulto Rojo",
    "cr": 17,
    "xp": 18000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "dragon",
    "ca": 19,
    "pg": 256,
    "size": "E",
    "entornos": [
      "mazmorra",
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Dragón",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, trepa 40 pies, vuela 80 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 21",
    "fue": 27,
    "des": 10,
    "con": 25,
    "int": 16,
    "sab": 13,
    "car": 21,
    "tps": "DES +6, CON +13, SAB +7, CAR +11",
    "habilidades": "Percepción +13, Sigilo +6",
    "inmunidades": "Fuego",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede superarla."
      },
      {
        "n": "Calor abrasador",
        "d": "Criaturas a 5 pies: 7 (2d6) fuego al inicio de su turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras o Presencia Aterradora."
      },
      {
        "n": "Mordisco",
        "d": "+14, 10 pies. 19 (2d10+8) perforante + 7 (2d6) fuego."
      },
      {
        "n": "Garra",
        "d": "+14, 5 pies. 15 (2d6+8) cortante."
      },
      {
        "n": "Presencia aterradora",
        "d": "Todos a 120 pies: TS SAB CD 19 o asustados 1 minuto."
      },
      {
        "n": "Aliento de fuego (Rec. 5-6)",
        "d": "Cono 90 pies. TS DES CD 21: 91 (26d6) fuego. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Cuatro reinos le pagan tributo. Tres que no le pagaban ya no existen.",
    "porQueEsReto": "91 daño de fuego en cono de 90 pies. Presencia aterradora radio 120. Calor pasivo que daña cada turno de melé."
  },
  {
    "name": "Dragón Adulto Azul",
    "cr": 16,
    "xp": 15000,
    "isBoss": true,
    "nivelMin": 10,
    "nivelMax": 10,
    "type": "dragon",
    "ca": 19,
    "pg": 225,
    "size": "E",
    "entornos": [
      "exterior",
      "mazmorra",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Dragón",
    "alineacion": "Legal Malvado",
    "vel": "40 pies, excava 20 pies, vuela 80 pies",
    "sentidos": "Ceguera 60 pies, oscuridad 120 pies, PP 19",
    "fue": 25,
    "des": 10,
    "con": 23,
    "int": 16,
    "sab": 15,
    "car": 19,
    "tps": "DES +6, CON +11, SAB +7, CAR +9",
    "habilidades": "Percepción +12, Sigilo +5",
    "inmunidades": "Relámpago",
    "rasgos": [
      {
        "n": "Resistencia legendaria (3/día)",
        "d": "Si falla una TS puede superarla."
      },
      {
        "n": "Guarida eléctrica",
        "d": "En su guarida: armaduras metálicas TS CON CD 15 al inicio del turno o 7 (2d6) relámpago."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco + dos garras o Presencia Aterradora."
      },
      {
        "n": "Mordisco",
        "d": "+12, 10 pies. 16 (2d10+5) perforante + 11 (2d10) relámpago."
      },
      {
        "n": "Garra",
        "d": "+12, 5 pies. 12 (2d6+5) cortante."
      },
      {
        "n": "Presencia aterradora",
        "d": "Todos a 120 pies: TS SAB CD 17 o asustados 1 minuto."
      },
      {
        "n": "Aliento de relámpago (Rec. 5-6)",
        "d": "Línea 90×5 pies. TS DES CD 19: 88 (16d10) relámpago. Éxito: mitad."
      }
    ],
    "descripcionBoss": "Una tormenta perpetua marca su territorio en 50 millas a la redonda. Los viajeros reconocen el olor a ozono que precede a su llegada.",
    "porQueEsReto": "88 daño de relámpago en línea de 90 pies atraviesa formaciones enteras. Su guarida penaliza armaduras metálicas. 225 HP con 3 resistencias legendarias."
  },
  {
    "name": "Elemental de Fuego",
    "cr": 5,
    "xp": 1800,
    "type": "elemental",
    "ca": 13,
    "pg": 102,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Elemental",
    "alineacion": "Neutral",
    "vel": "50 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 10,
    "des": 17,
    "con": 16,
    "int": 6,
    "sab": 10,
    "car": 7,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Fuego, veneno; inmune agarrado, paralizado, derribado, inconsciente",
    "rasgos": [
      {
        "n": "Forma de fuego",
        "d": "Puede entrar en el espacio de otra criatura. La primera vez que entra ahí en su turno: 5 de fuego a esa criatura. Puede incendiar objetos inflamables no portados."
      },
      {
        "n": "Vulnerabilidad al agua",
        "d": "Si recibe daño de agua o se sumerge: 1 de frío por cada 5 pies recorridos o sumergido."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos toques."
      },
      {
        "n": "Toque",
        "d": "+6, 5 pies. 10 (2d6+3) fuego. Si el objetivo es inflamable: arde."
      }
    ]
  },
  {
    "name": "Elemental de Agua",
    "cr": 5,
    "xp": 1800,
    "type": "elemental",
    "ca": 14,
    "pg": 114,
    "size": "G",
    "entornos": [
      "pantano",
      "exterior",
      "cualquiera"
    ],
    "role": "guardian",
    "tipo_str": "Grande Elemental",
    "alineacion": "Neutral",
    "vel": "30 pies, nada 90 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 18,
    "des": 14,
    "con": 18,
    "int": 5,
    "sab": 10,
    "car": 8,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno; inmune agarrado, paralizado, derribado, inconsciente",
    "rasgos": [
      {
        "n": "Forma de agua",
        "d": "Puede entrar en el espacio de otra criatura y quedarse. Al salir del espacio de una hostil que no haya usado su reacción: provoca ataque de oportunidad con desventaja."
      },
      {
        "n": "Congelación",
        "d": "Si recibe daño de frío: velocidad reducida 20 pies hasta el final de su siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes."
      },
      {
        "n": "Golpe",
        "d": "+7, 5 pies. 13 (2d8+4) contundente. Mediano o menor: aprehendido (CD 14) y engullido — restringido, sin poder respirar salvo que respire agua."
      }
    ]
  },
  {
    "name": "Elemental de Tierra",
    "cr": 5,
    "xp": 1800,
    "type": "elemental",
    "ca": 17,
    "pg": 126,
    "size": "G",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "guardian",
    "tipo_str": "Grande Elemental",
    "alineacion": "Neutral",
    "vel": "30 pies, excava 30 pies",
    "sentidos": "Visión ciega 60 pies, PP 10",
    "fue": 20,
    "des": 8,
    "con": 20,
    "int": 5,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno; vulnerable trueno; inmune agarrado, paralizado, derribado, inconsciente",
    "rasgos": [
      {
        "n": "Excavación de tierra",
        "d": "Puede excavar por tierra u obra de piedra no trabajada sin alterar el material."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes."
      },
      {
        "n": "Golpe",
        "d": "+8, 5 pies. 14 (2d8+5) contundente."
      }
    ]
  },
  {
    "name": "Elemental de Aire",
    "cr": 5,
    "xp": 1800,
    "type": "elemental",
    "ca": 15,
    "pg": 90,
    "size": "G",
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Elemental",
    "alineacion": "Neutral",
    "vel": "10 pies, vuela 90 pies (sobrevuela)",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 14,
    "des": 20,
    "con": 14,
    "int": 6,
    "sab": 10,
    "car": 6,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Rayo, veneno; inmune agarrado, paralizado, derribado, inconsciente",
    "rasgos": [
      {
        "n": "Forma aérea",
        "d": "Puede entrar en el espacio de otra criatura y quedarse. Pasa por huecos de al menos 1 pulgada sin apretarse."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes."
      },
      {
        "n": "Golpe",
        "d": "+8, 5 pies. 14 (2d8+5) contundente."
      },
      {
        "n": "Torbellino (1/turno)",
        "d": "Si se mueve 20+ pies en línea recta hacia una criatura Grande o menor y entra en su espacio: TS FUE CD 13 o 15 (3d8+2) contundente, lanzada 20 pies al azar y derribada. Éxito: mitad, sin derribo."
      }
    ]
  },
  {
    "name": "Quimera",
    "cr": 6,
    "xp": 2300,
    "type": "monstruo",
    "ca": 14,
    "pg": 114,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, vuela 60 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 16",
    "fue": 19,
    "des": 11,
    "con": 19,
    "int": 3,
    "sab": 14,
    "car": 10,
    "tps": "—",
    "habilidades": "Percepción +6",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Mordisco, cuernos y garras; o aliento de fuego en vez de mordisco."
      },
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 10 (1d10+5) perforante."
      },
      {
        "n": "Cuernos",
        "d": "+7, 5 pies. 9 (1d6+5) contundente."
      },
      {
        "n": "Garras",
        "d": "+7, 5 pies. 11 (2d6+4) cortante."
      },
      {
        "n": "Aliento de fuego (Rec. 5-6)",
        "d": "Cono 15 pies. TS DES CD 15: 31 (7d8) fuego. Mitad si supera."
      }
    ]
  },
  {
    "name": "Cocodrilo Gigante",
    "cr": 5,
    "xp": 1800,
    "type": "bestia",
    "ca": 14,
    "pg": 85,
    "size": "G",
    "entornos": [
      "pantano"
    ],
    "role": "guardian",
    "tipo_str": "Grande Bestia",
    "alineacion": "Sin alineación",
    "vel": "30 pies, nada 50 pies",
    "sentidos": "PP 10",
    "fue": 21,
    "des": 9,
    "con": 17,
    "int": 2,
    "sab": 10,
    "car": 7,
    "tps": "—",
    "habilidades": "Sigilo +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Aguanta la respiración",
        "d": "Puede contener la respiración 30 minutos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y un coletazo, solo si no tiene a nadie aprehendido."
      },
      {
        "n": "Mordisco",
        "d": "+8, 5 pies. 21 (3d10+5) perforante. Mediano o menor: aprehendido (CD 16), restringido mientras dure."
      },
      {
        "n": "Coletazo",
        "d": "+8, 10 pies (no si tiene a alguien aprehendido). 14 (2d8+5) contundente."
      }
    ]
  },
  {
    "name": "Roper",
    "cr": 5,
    "xp": 1800,
    "type": "monstruo",
    "ca": 20,
    "pg": 93,
    "size": "G",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Neutral Malvado",
    "vel": "10 pies, trepa 10 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 16",
    "fue": 18,
    "des": 8,
    "con": 17,
    "int": 7,
    "sab": 16,
    "car": 6,
    "tps": "—",
    "habilidades": "Sigilo +5, Percepción +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Apariencia falsa",
        "d": "Mientras esté inmóvil, indistinguible de una formación rocosa."
      },
      {
        "n": "Trepa paredes",
        "d": "Trepa sin tirada, incluso boca abajo."
      },
      {
        "n": "Zarcillos (hasta 6)",
        "d": "Puede atacar a distancia con zarcillos pegajosos en vez de acercarse. Cada zarcillo: CA 20, 4 HP, inmune veneno y psíquico, vulnerable fuego; se destruye con 4+ de daño cortante."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 22 (4d8+4) perforante."
      },
      {
        "n": "Zarcillo",
        "d": "+7, alcance 50 pies. Grande o menor: aprehendido (CD 15), restringido y arrastrado 25 pies hacia el roper al inicio de cada uno de los turnos de este + 7 (2d6) daño mientras siga agarrado."
      }
    ]
  },
  {
    "name": "Gorila Gigante",
    "cr": 7,
    "xp": 2900,
    "type": "bestia",
    "ca": 12,
    "pg": 157,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Bestia",
    "alineacion": "Sin alineación",
    "vel": "40 pies, trepa 40 pies",
    "sentidos": "PP 14",
    "fue": 23,
    "des": 14,
    "con": 18,
    "int": 7,
    "sab": 12,
    "car": 7,
    "tps": "—",
    "habilidades": "Atletismo +9, Percepción +4",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos puñetazos."
      },
      {
        "n": "Puñetazo",
        "d": "+9, 10 pies. 22 (3d10+6) contundente."
      },
      {
        "n": "Roca",
        "d": "+9, 50/100 pies. 30 (7d6+6) contundente."
      }
    ]
  },
  {
    "name": "Diablo de Cadenas",
    "cr": 8,
    "xp": 3900,
    "type": "infernal",
    "ca": 16,
    "pg": 85,
    "size": "M",
    "entornos": [
      "infernal",
      "mazmorra",
      "ciudad"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 14",
    "fue": 18,
    "des": 15,
    "con": 18,
    "int": 11,
    "sab": 12,
    "car": 14,
    "tps": "DES +5, SAB +4, CAR +5",
    "habilidades": "Engaño +5, Perspicacia +4, Percepción +4",
    "inmunidades": "Fuego, veneno; resist. frío, no mágico",
    "rasgos": [
      {
        "n": "Visión del diablo",
        "d": "Ve con normalidad a través de oscuridad mágica y no mágica."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Cuatro ataques con sus cadenas animadas."
      },
      {
        "n": "Cadena animada",
        "d": "+7, alcance 10 pies. 7 (1d6+4) perforante. El objetivo queda restringido (CD 14 para escapar) hasta el final del siguiente turno del diablo, salvo que este use esa cadena contra otro objetivo antes."
      }
    ]
  },
  {
    "name": "Diablo Óseo",
    "cr": 9,
    "xp": 5000,
    "type": "infernal",
    "ca": 19,
    "pg": 142,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Grande Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "40 pies, vuela 40 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 12",
    "fue": 18,
    "des": 16,
    "con": 18,
    "int": 13,
    "sab": 14,
    "car": 16,
    "tps": "DES +7, CON +8, SAB +6",
    "habilidades": "Engaño +7, Perspicacia +6",
    "inmunidades": "Fuego, veneno; resist. frío, no mágico",
    "rasgos": [
      {
        "n": "Visión del diablo",
        "d": "Ve con normalidad a través de oscuridad mágica y no mágica."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un aguijón y dos garras."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 11 (2d6+4) cortante."
      },
      {
        "n": "Aguijón",
        "d": "+7, 10 pies. 10 (1d8+4) perforante + 17 (5d6) veneno. TS CON CD 14: mitad del veneno."
      }
    ]
  },
  {
    "name": "Golem de Carne",
    "cr": 5,
    "xp": 1800,
    "type": "constructo",
    "ca": 9,
    "pg": 93,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "guardian",
    "tipo_str": "Grande Constructo",
    "alineacion": "Sin alineación",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 19,
    "des": 9,
    "con": 18,
    "int": 6,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Rayo, veneno, encantado, agotamiento, asustado, paralizado",
    "rasgos": [
      {
        "n": "Furia",
        "d": "Al empezar su turno con la mitad de HP o menos: tira 1d6. Con un 6, entra en furia y ataca a la criatura más cercana hasta quedar a 0 HP o ser calmado por su creador (a 60 pies, TS CAR CD 15)."
      },
      {
        "n": "Aversión al fuego",
        "d": "Si recibe daño de fuego: desventaja en ataques y pruebas hasta el final de su siguiente turno."
      },
      {
        "n": "Absorción de rayo",
        "d": "Si recibiría daño de rayo: en su lugar recupera esos HP."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes."
      },
      {
        "n": "Golpe",
        "d": "+6, 5 pies. 13 (2d8+4) contundente."
      }
    ]
  },
  {
    "name": "Hezrou (Demonio)",
    "cr": 8,
    "xp": 3900,
    "type": "infernal",
    "ca": 16,
    "pg": 136,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Infernal (demonio)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 11",
    "fue": 19,
    "des": 17,
    "con": 20,
    "int": 5,
    "sab": 12,
    "car": 13,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Veneno; resist. frío, fuego, relámpago, no mágico",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      },
      {
        "n": "Hedor",
        "d": "Criatura que empiece su turno a 10 pies: TS CON CD 15 o envenenada hasta el inicio de su siguiente turno. Éxito: inmune a este hedor 24h."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+8, 5 pies. 16 (2d10+5) perforante."
      },
      {
        "n": "Garra",
        "d": "+8, 5 pies. 11 (2d6+4) cortante."
      }
    ]
  },
  {
    "name": "Xorn",
    "cr": 5,
    "xp": 1800,
    "type": "elemental",
    "ca": 19,
    "pg": 73,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Elemental",
    "alineacion": "Neutral",
    "vel": "20 pies, excava 20 pies",
    "sentidos": "Visión oscuridad 60 pies, Vibración 60 pies, PP 14",
    "fue": 17,
    "des": 10,
    "con": 22,
    "int": 11,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "Percepción +4, Sigilo +4",
    "inmunidades": "Resist. cortante y perforante no mágicos",
    "rasgos": [
      {
        "n": "Excavación de tierra",
        "d": "Puede excavar por tierra u obra de piedra no trabajada sin alterar el material."
      },
      {
        "n": "Camuflaje pétreo",
        "d": "Ventaja en Sigilo en terreno rocoso."
      },
      {
        "n": "Sentido del tesoro",
        "d": "Detecta metales y gemas preciosas a 60 pies a través de roca sólida."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y tres garras."
      },
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 17 (3d8+4) perforante."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 6 (1d6+3) cortante."
      }
    ]
  },
  {
    "name": "Aparecido (Wraith)",
    "cr": 5,
    "xp": 1800,
    "type": "muerto",
    "ca": 13,
    "pg": 67,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "0 pies, vuela 60 pies (sobrevuela)",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 6,
    "des": 16,
    "con": 16,
    "int": 12,
    "sab": 14,
    "car": 15,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Necrótico, veneno; resist. ácido, frío, fuego, relámpago, trueno, no mágico",
    "rasgos": [
      {
        "n": "Movimiento incorpóreo",
        "d": "Se mueve a través de objetos y criaturas como terreno difícil. Recibe 5 de fuerza si termina su turno dentro de un objeto."
      },
      {
        "n": "Sensibilidad solar",
        "d": "Desventaja en ataques y Percepción con vista en luz solar."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos drenajes de vida."
      },
      {
        "n": "Drenaje de vida",
        "d": "+6, 5 pies. 21 (4d8+3) necrótico. HP máx del objetivo reducido en la misma cantidad. El aparecido recupera esos HP."
      }
    ]
  },
  {
    "name": "Montículo Ambulante",
    "cr": 5,
    "xp": 1800,
    "type": "monstruo",
    "ca": 15,
    "pg": 136,
    "size": "G",
    "entornos": [
      "pantano",
      "bosque"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Planta",
    "alineacion": "Sin alineación",
    "vel": "20 pies, nada 20 pies",
    "sentidos": "Visión ciega 60 pies, PP 10",
    "fue": 18,
    "des": 8,
    "con": 16,
    "int": 5,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "Sigilo +2",
    "inmunidades": "Relámpago; resist. frío, fuego; inmune sordo, cegado",
    "rasgos": [
      {
        "n": "Absorción de rayo",
        "d": "Si recibiría daño de rayo: en su lugar recupera esos HP."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes."
      },
      {
        "n": "Golpe",
        "d": "+7, 5 pies. 13 (2d8+4) contundente. Si ambos golpes impactan al mismo objetivo Mediano o menor: aprehendido (CD 14), restringido, y puede empezar a asfixiarlo (13 (2d8+4) contundente al inicio de cada uno de sus turnos)."
      }
    ]
  },
  {
    "name": "Salamandra",
    "cr": 5,
    "xp": 1800,
    "type": "elemental",
    "ca": 15,
    "pg": 90,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra",
      "exterior"
    ],
    "role": "tropa",
    "tipo_str": "Grande Elemental",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 18,
    "des": 14,
    "con": 15,
    "int": 11,
    "sab": 10,
    "car": 12,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Fuego",
    "rasgos": [
      {
        "n": "Cuerpo ardiente",
        "d": "Criatura que la toque o la golpee cuerpo a cuerpo estando adyacente: 7 (2d6) fuego."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un ataque de lanza y un coletazo."
      },
      {
        "n": "Lanza",
        "d": "+7, 5 pies (o 20/60 arrojada). 11 (2d6+4) perforante + 7 (2d6) fuego."
      },
      {
        "n": "Coletazo",
        "d": "+7, 10 pies. 11 (2d8+4) contundente. Mediano o menor: aprehendido (CD 14), restringido mientras dure."
      }
    ]
  },
  {
    "name": "Bruja de la Noche (Night Hag)",
    "cr": 5,
    "xp": 1800,
    "type": "infernal",
    "ca": 17,
    "pg": 112,
    "size": "M",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Mediana Infernal",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 15",
    "fue": 18,
    "des": 15,
    "con": 16,
    "int": 16,
    "sab": 14,
    "car": 16,
    "tps": "—",
    "habilidades": "Engaño +6, Perspicacia +5, Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Cambiar de forma",
        "d": "A voluntad: se transforma en Bestia o Humanoide de CR 4 o menos. Solo cambian tamaño y velocidad. Acción para volver a su forma real."
      },
      {
        "n": "Etérea",
        "d": "A voluntad: pasa al Plano Etéreo y vuelve."
      },
      {
        "n": "Conjuros innatos (CAR)",
        "d": "A voluntad: detectar magia, misil mágico. 1/día: cambio de plano (solo ella), rayo debilitador."
      }
    ],
    "acciones": [
      {
        "n": "Garras",
        "d": "+7, 5 pies. 13 (2d6+4) cortante."
      }
    ]
  },
  {
    "name": "Gladiador",
    "cr": 5,
    "xp": 1800,
    "type": "pnj",
    "ca": 16,
    "pg": 112,
    "size": "M",
    "entornos": [
      "ciudad",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Humanoide (cualquier raza)",
    "alineacion": "Cualquiera",
    "vel": "30 pies",
    "sentidos": "PP 11",
    "fue": 18,
    "des": 15,
    "con": 16,
    "int": 10,
    "sab": 12,
    "car": 15,
    "tps": "FUE +7, DES +5, CON +6",
    "habilidades": "Atletismo +7, Intimidación +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Valentía",
        "d": "Ventaja en TS contra asustado."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Tres ataques con lanza, o dos con lanza y un golpe de escudo."
      },
      {
        "n": "Lanza",
        "d": "+7, 5 pies (o 20/60 arrojada). 9 (1d6+6) perforante, o 11 (1d8+6) a dos manos."
      },
      {
        "n": "Golpe de escudo",
        "d": "+7, 5 pies. 5 (1d4+3) contundente. TS FUE CD 15 o derriba."
      }
    ],
    "reacciones": [
      {
        "n": "Parada",
        "d": "Cuando recibe un ataque cuerpo a cuerpo que le impactaría: +2 a la CA contra ese ataque, pudiendo hacer que falle."
      }
    ]
  },
  {
    "name": "Vrock (Demonio Buitre)",
    "cr": 6,
    "xp": 2300,
    "type": "infernal",
    "ca": 15,
    "pg": 104,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Infernal (demonio)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, vuela 60 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 15",
    "fue": 17,
    "des": 15,
    "con": 20,
    "int": 8,
    "sab": 13,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "Veneno; resist. frío, fuego, relámpago, no mágico",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras."
      },
      {
        "n": "Garra",
        "d": "+6, 5 pies. 10 (2d6+3) cortante."
      },
      {
        "n": "Chillido (Rec. 5-6)",
        "d": "Todos a 120 pies que no sean demonios: TS SAB CD 15 o aturdidos hasta el final del siguiente turno del vrock."
      },
      {
        "n": "Esporas (tras Chillido)",
        "d": "Todos a 15 pies: TS CON CD 15 o envenenados, 5 (1d10) veneno al final de cada uno de sus turnos hasta que alguien limpie las esporas con una acción."
      }
    ]
  },
  {
    "name": "Naga Guardiana",
    "cr": 10,
    "xp": 5900,
    "type": "monstruo",
    "ca": 18,
    "pg": 127,
    "size": "G",
    "entornos": [
      "mazmorra",
      "cualquiera"
    ],
    "role": "guardian",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Legal Bueno",
    "vel": "40 pies",
    "sentidos": "Visión veraz 120 pies, PP 14",
    "fue": 19,
    "des": 18,
    "con": 17,
    "int": 16,
    "sab": 19,
    "car": 18,
    "tps": "INT +7, SAB +8, CAR +8",
    "habilidades": "Arcanos +7, Historia +7",
    "inmunidades": "Veneno; inmune encantado, paralizado, envenenado",
    "rasgos": [
      {
        "n": "Renacer",
        "d": "Si muere, renace en 1d6 días con todos sus HP, salvo que sus restos sean rociados con agua bendita."
      },
      {
        "n": "Conjuros (SAB CD 17, +9)",
        "d": "A voluntad: reparar, taumaturgia. 3/día: detectar pensamientos, mano de mago, situar objeto. 2/día: disipar magia, lenguas. 1/día: augurio, cambio de plano."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+9, 5 pies. 8 (1d6+5) perforante + 31 (7d8) veneno. TS CON CD 16: mitad."
      },
      {
        "n": "Escupir veneno",
        "d": "Alcance 15 pies. TS CON CD 16: 22 (4d10) veneno y cegado 1 minuto. Éxito: mitad, sin ceguera."
      }
    ]
  },
  {
    "name": "Behir",
    "cr": 11,
    "xp": 7200,
    "type": "monstruo",
    "ca": 17,
    "pg": 168,
    "size": "E",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Monstruosidad",
    "alineacion": "Neutral Malvado",
    "vel": "50 pies, trepa 50 pies",
    "sentidos": "Visión oscuridad 90 pies, PP 16",
    "fue": 23,
    "des": 16,
    "con": 18,
    "int": 7,
    "sab": 14,
    "car": 12,
    "tps": "—",
    "habilidades": "Percepción +6, Sigilo +7",
    "inmunidades": "Relámpago",
    "rasgos": [],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+10, 10 pies. 22 (3d10+6) perforante."
      },
      {
        "n": "Constricción",
        "d": "+10, 5 pies. 17 (2d10+6) contundente. Grande o menor: aprehendido (CD 16), restringido mientras dure."
      },
      {
        "n": "Tragar",
        "d": "Objetivo Grande o menor aprehendido por el behir: TS DES CD 16 o tragado — ciego, restringido, sin respirar, 21 (6d6) ácido al inicio de cada turno del behir. Si este recibe 30+ de daño en un turno de la criatura tragada: TS CON CD 14 o la regurgita."
      },
      {
        "n": "Aliento de relámpago (Rec. 5-6)",
        "d": "Línea 20×5 pies. TS DES CD 16: 66 (12d10) relámpago. Mitad si supera."
      }
    ]
  },
  {
    "name": "Gigante de Tormenta",
    "cr": 13,
    "xp": 10000,
    "type": "gigante",
    "ca": 16,
    "pg": 230,
    "size": "E",
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Enorme Gigante",
    "alineacion": "Legal Bueno",
    "vel": "50 pies, nada 50 pies",
    "sentidos": "PP 20",
    "fue": 29,
    "des": 14,
    "con": 20,
    "int": 16,
    "sab": 20,
    "car": 18,
    "tps": "DES +7, CON +10, SAB +10, CAR +9",
    "habilidades": "Arcanos +8, Atletismo +14, Historia +8, Percepción +10",
    "inmunidades": "Relámpago, trueno; resist. frío",
    "rasgos": [
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      },
      {
        "n": "Conjuros innatos (CAR CD 17)",
        "d": "A voluntad: detectar magia, levitar (solo él), caída de pluma (solo él). 1/día: control del agua, control del clima."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos espadas grandes."
      },
      {
        "n": "Espada grande",
        "d": "+14, 10 pies. 30 (6d6+9) cortante."
      },
      {
        "n": "Roca",
        "d": "+14, 60/240 pies. 32 (4d12+6) contundente."
      }
    ]
  },
  {
    "name": "Diablo de Púas",
    "cr": 5,
    "xp": 1800,
    "type": "infernal",
    "ca": 15,
    "pg": 110,
    "size": "M",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 15",
    "fue": 16,
    "des": 15,
    "con": 18,
    "int": 12,
    "sab": 14,
    "car": 14,
    "tps": "FUE +6, CON +7, SAB +5",
    "habilidades": "Engaño +5, Perspicacia +5, Percepción +5",
    "inmunidades": "Fuego, veneno; resist. frío, no mágico",
    "rasgos": [
      {
        "n": "Piel de púas",
        "d": "Criatura que lo toque o lo golpee cuerpo a cuerpo desde 5 pies: 3 (1d6) perforante."
      },
      {
        "n": "Visión del diablo",
        "d": "Ve con normalidad a través de oscuridad mágica y no mágica."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras y un coletazo."
      },
      {
        "n": "Garra",
        "d": "+6, 5 pies. 6 (1d6+3) perforante + 3 (1d6) veneno."
      },
      {
        "n": "Coletazo",
        "d": "+6, 10 pies. 7 (1d8+3) perforante."
      }
    ]
  },
  {
    "name": "Tiburón Gigante",
    "cr": 5,
    "xp": 1800,
    "type": "bestia",
    "ca": 13,
    "pg": 126,
    "size": "G",
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Bestia",
    "alineacion": "Sin alineación",
    "vel": "0 pies, nada 50 pies",
    "sentidos": "Visión ciega 60 pies, PP 14",
    "fue": 23,
    "des": 11,
    "con": 21,
    "int": 1,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Frenesí de sangre",
        "d": "Ventaja en ataques cuerpo a cuerpo contra cualquier criatura que no tenga todos sus HP."
      },
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción que dependa del olfato."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+9, 5 pies. 22 (3d10+6) perforante."
      }
    ]
  },
  {
    "name": "Dragón Joven Verde",
    "cr": 8,
    "xp": 3900,
    "type": "dragon",
    "ca": 18,
    "pg": 136,
    "size": "G",
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Legal Malvado",
    "vel": "40 pies, vuela 80 pies, nada 40 pies",
    "sentidos": "Visión oscuridad 120 pies, Visión ciega 30 pies, PP 17",
    "fue": 19,
    "des": 12,
    "con": 17,
    "int": 16,
    "sab": 13,
    "car": 15,
    "tps": "DES +4, CON +6, SAB +4, CAR +5",
    "habilidades": "Engaño +5, Percepción +7, Sigilo +4, Persuasión +5",
    "inmunidades": "Veneno",
    "rasgos": [
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+7, 10 pies. 15 (2d10+4) perforante + 3 (1d6) veneno."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 11 (2d6+4) cortante."
      },
      {
        "n": "Aliento venenoso (Rec. 5-6)",
        "d": "Cono 30 pies. TS CON CD 14: 42 (12d6) veneno. Mitad si supera."
      }
    ]
  },
  {
    "name": "Dragón Joven Azul",
    "cr": 9,
    "xp": 5000,
    "type": "dragon",
    "ca": 18,
    "pg": 152,
    "size": "G",
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Legal Malvado",
    "vel": "40 pies, excava 30 pies, vuela 80 pies",
    "sentidos": "Visión ciega 60 pies, Visión oscuridad 120 pies, PP 20",
    "fue": 21,
    "des": 10,
    "con": 19,
    "int": 16,
    "sab": 15,
    "car": 17,
    "tps": "DES +4, CON +8, SAB +6, CAR +7",
    "habilidades": "Percepción +10, Sigilo +4",
    "inmunidades": "Relámpago",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+9, 10 pies. 15 (2d10+4) perforante + 5 (1d10) relámpago."
      },
      {
        "n": "Garra",
        "d": "+9, 5 pies. 11 (2d6+4) cortante."
      },
      {
        "n": "Aliento de relámpago (Rec. 5-6)",
        "d": "Línea 90×5 pies. TS DES CD 17: 55 (10d10) relámpago. Mitad si supera."
      }
    ]
  },
  {
    "name": "Dragón Joven Rojo",
    "cr": 10,
    "xp": 5900,
    "type": "dragon",
    "ca": 18,
    "pg": 178,
    "size": "G",
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies, trepa 40 pies, vuela 80 pies",
    "sentidos": "Visión ciega 60 pies, Visión oscuridad 120 pies, PP 18",
    "fue": 23,
    "des": 10,
    "con": 21,
    "int": 14,
    "sab": 11,
    "car": 19,
    "tps": "DES +4, CON +9, SAB +4, CAR +8",
    "habilidades": "Percepción +8, Sigilo +4",
    "inmunidades": "Fuego",
    "rasgos": [],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+10, 10 pies. 17 (2d10+6) perforante + 3 (1d6) fuego."
      },
      {
        "n": "Garra",
        "d": "+10, 5 pies. 13 (2d6+6) cortante."
      },
      {
        "n": "Aliento de fuego (Rec. 5-6)",
        "d": "Cono 30 pies. TS DES CD 17: 56 (16d6) fuego. Mitad si supera."
      }
    ]
  },
  {
    "name": "Cornudo (Horned Devil)",
    "cr": 11,
    "xp": 7200,
    "type": "infernal",
    "ca": 18,
    "pg": 178,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "20 pies, vuela 60 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 17",
    "fue": 22,
    "des": 17,
    "con": 21,
    "int": 12,
    "sab": 16,
    "car": 17,
    "tps": "FUE +10, DES +7, SAB +7",
    "habilidades": "Percepción +7",
    "inmunidades": "Fuego, veneno; resist. frío, no mágico",
    "rasgos": [
      {
        "n": "Visión del diablo",
        "d": "Ve con normalidad a través de oscuridad mágica y no mágica."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos horquillas y un coletazo, o dos disparos de llama."
      },
      {
        "n": "Horquilla",
        "d": "+10, 10 pies. 15 (2d8+6) perforante."
      },
      {
        "n": "Coletazo",
        "d": "+10, 10 pies. 17 (2d10+6) perforante. Grande o menor: TS FUE CD 17 o derribado."
      },
      {
        "n": "Disparo de llama",
        "d": "+7 a distancia, 150 pies. 18 (4d8) fuego. Si el objetivo es inflamable: arde."
      }
    ]
  },
  {
    "name": "Remorhaz",
    "cr": 11,
    "xp": 7200,
    "type": "monstruo",
    "ca": 17,
    "pg": 195,
    "size": "E",
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "30 pies, excava 30 pies",
    "sentidos": "Visión oscuridad 60 pies, Vibración 60 pies, PP 14",
    "fue": 24,
    "des": 13,
    "con": 21,
    "int": 4,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Frío, fuego",
    "rasgos": [
      {
        "n": "Cuerpo ardiente",
        "d": "Criatura que lo toque o lo golpee cuerpo a cuerpo desde 5 pies: 10 (3d6) fuego."
      },
      {
        "n": "Desliz de hielo",
        "d": "Puede excavar por hielo a su velocidad normal, dejando un túnel."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+11, 10 pies. 40 (6d10+7) perforante + 10 (3d6) fuego. Grande o menor: aprehendido (CD 18), restringido; al inicio de cada turno del remorhaz, 21 (6d6) perforante + 10 (3d6) fuego mientras siga agarrado."
      }
    ]
  },
  {
    "name": "Efreeti",
    "cr": 11,
    "xp": 7200,
    "type": "elemental",
    "ca": 17,
    "pg": 200,
    "size": "G",
    "entornos": [
      "infernal",
      "exterior"
    ],
    "role": "lider",
    "tipo_str": "Grande Elemental",
    "alineacion": "Legal Malvado",
    "vel": "30 pies, vuela 60 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 12",
    "fue": 21,
    "des": 12,
    "con": 24,
    "int": 16,
    "sab": 15,
    "car": 16,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Fuego",
    "rasgos": [
      {
        "n": "Extinción elemental",
        "d": "Si muere, su cuerpo se desintegra en humo, dejando solo su equipo."
      },
      {
        "n": "Conjuros innatos (CAR CD 15)",
        "d": "A voluntad: detectar magia, invisibilidad (solo él). 1/día cada uno: conjurar elemental (solo de fuego), forma gaseosa, imagen mayor, cambio de plano, muro de fuego."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos cimitarras, o dos disparos de llama."
      },
      {
        "n": "Cimitarra",
        "d": "+9, 5 pies. 13 (2d6+6) cortante + 7 (2d6) fuego."
      },
      {
        "n": "Disparo de llama",
        "d": "+8 a distancia, 120 pies. 17 (5d6) fuego."
      }
    ]
  },
  {
    "name": "Djinni",
    "cr": 11,
    "xp": 7200,
    "type": "elemental",
    "ca": 17,
    "pg": 161,
    "size": "G",
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "role": "lider",
    "tipo_str": "Grande Elemental",
    "alineacion": "Caótico Bueno",
    "vel": "30 pies, vuela 90 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 13",
    "fue": 21,
    "des": 15,
    "con": 22,
    "int": 15,
    "sab": 16,
    "car": 20,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Resist. relámpago, trueno",
    "rasgos": [
      {
        "n": "Extinción elemental",
        "d": "Si muere, su cuerpo se desintegra en niebla, dejando solo su equipo."
      },
      {
        "n": "Conjuros innatos (CAR CD 17)",
        "d": "A voluntad: detectar el bien y el mal, detectar magia, onda atronadora. 1/día cada uno: crear comida y agua, forma gaseosa, invisibilidad (solo él), imagen mayor, cambio de plano, paso del viento."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos cimitarras, o una cimitarra y crear vientos."
      },
      {
        "n": "Cimitarra",
        "d": "+9, 5 pies. 11 (2d6+4) cortante + 3 (1d6) relámpago o trueno (a elección del djinni)."
      },
      {
        "n": "Torbellino (Rec. 4-6)",
        "d": "Solo si no tiene a nadie agarrado. Cada criatura en un radio de 10 pies: TS FUE CD 17 o agarrada, restringida y suspendida en el aire. El djinni puede mover el torbellino 30 pies; los agarrados sufren 3d8 contundente al inicio de sus turnos."
      }
    ]
  },
  {
    "name": "Nalfeshnee (Demonio Jabalí)",
    "cr": 13,
    "xp": 10000,
    "type": "infernal",
    "ca": 18,
    "pg": 184,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Infernal (demonio)",
    "alineacion": "Caótico Malvado",
    "vel": "20 pies, vuela 30 pies",
    "sentidos": "Visión veraz 120 pies, PP 11",
    "fue": 21,
    "des": 10,
    "con": 24,
    "int": 19,
    "sab": 12,
    "car": 15,
    "tps": "INT +8, SAB +5, CAR +6",
    "habilidades": "—",
    "inmunidades": "Veneno; resist. frío, fuego, relámpago, no mágico",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+11, 5 pies. 32 (5d10+5) perforante."
      },
      {
        "n": "Garra",
        "d": "+11, 5 pies. 12 (2d6+5) cortante."
      },
      {
        "n": "Teletransporte (Rec. 4-6)",
        "d": "Se teletransporta hasta 120 pies a un espacio desocupado que pueda ver, junto con su equipo."
      },
      {
        "n": "Aura de horror (Rec. 4-6)",
        "d": "Radio 15 pies. TS SAB CD 15 o asustado 1 minuto (repite la TS al final de cada turno). Mientras esté asustado así: desventaja en todos los ataques."
      }
    ]
  },
  {
    "name": "Otyugh",
    "cr": 5,
    "xp": 1800,
    "type": "aberracion",
    "ca": 14,
    "pg": 114,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad",
      "pantano"
    ],
    "role": "guardian",
    "tipo_str": "Grande Aberración",
    "alineacion": "Neutral",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 15",
    "fue": 16,
    "des": 11,
    "con": 19,
    "int": 6,
    "sab": 13,
    "car": 6,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Regeneración de miembros",
        "d": "Si pierde un tentáculo, le vuelve a crecer en 1d6+6 días salvo que reciba daño de ácido."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos tentáculos."
      },
      {
        "n": "Mordisco",
        "d": "+6, 5 pies. 12 (2d8+3) perforante. Mediano o menor: aprehendido (CD 13), restringido mientras dure."
      },
      {
        "n": "Tentáculo",
        "d": "+6, 10 pies. 7 (1d8+3) contundente. Mediano o menor: TS CON CD 12 o contrae fiebre inmunda (envenenado y debilitado hasta curarse)."
      }
    ]
  },
  {
    "name": "Guerrero Élite Drow",
    "cr": 5,
    "xp": 1800,
    "type": "pnj",
    "ca": 18,
    "pg": 65,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "tropa",
    "tipo_str": "Mediana Humanoide (elfo)",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 13",
    "fue": 13,
    "des": 18,
    "con": 14,
    "int": 11,
    "sab": 13,
    "car": 12,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +6",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Ascendencia feérica",
        "d": "Ventaja en TS contra encantado; inmune a dormir mágico."
      },
      {
        "n": "Sensibilidad a la luz solar",
        "d": "Desventaja en ataques y Percepción con vista bajo luz solar."
      },
      {
        "n": "Magia innata",
        "d": "1/día cada uno: luces danzantes, oscuridad, fuego feérico."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques con espada corta, o dos con ballesta de mano."
      },
      {
        "n": "Espada corta",
        "d": "+5, 5 pies. 6 (1d6+3) perforante + veneno (TS CON CD 13 o envenenado 1h; si falla por 5+, también inconsciente mientras dure)."
      },
      {
        "n": "Ballesta de mano",
        "d": "+5, alcance 30/120. 6 (1d6+3) perforante + el mismo veneno."
      }
    ]
  },
  {
    "name": "Hombre Oso",
    "cr": 5,
    "xp": 1800,
    "type": "humanoide",
    "ca": 10,
    "pg": 135,
    "size": "M",
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (metamorfo)",
    "alineacion": "Neutral Bueno",
    "vel": "30 pies",
    "sentidos": "PP 15",
    "fue": 19,
    "des": 10,
    "con": 17,
    "int": 11,
    "sab": 12,
    "car": 12,
    "tps": "—",
    "habilidades": "Percepción +5",
    "inmunidades": "Resist. cortante, perforante y contundente no mágico ni de plata",
    "rasgos": [
      {
        "n": "Metamorfo",
        "d": "Se transforma como acción entre humanoide, híbrido oso-humanoide y oso gigante. El equipo no fusionado no se transforma."
      },
      {
        "n": "Olfato agudo",
        "d": "Ventaja en Percepción que dependa del olfato."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque (híbrido)",
        "d": "Dos garras."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 13 (2d8+4) cortante."
      },
      {
        "n": "Mordisco (forma de oso)",
        "d": "+7, 5 pies. 15 (2d10+4) perforante. Si el objetivo es humanoide: TS CON CD 14 o queda maldito con licantropía de hombre oso."
      }
    ]
  },
  {
    "name": "Slaad Rojo",
    "cr": 5,
    "xp": 1800,
    "type": "aberracion",
    "ca": 14,
    "pg": 93,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Aberración",
    "alineacion": "Caótico Neutral",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 10",
    "fue": 16,
    "des": 10,
    "con": 17,
    "int": 4,
    "sab": 10,
    "car": 6,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Resist. ácido, frío, fuego, relámpago, trueno",
    "rasgos": [
      {
        "n": "Regeneración",
        "d": "Recupera 10 HP al inicio de su turno si tiene 1+ HP. No funciona el turno en que reciba daño de ácido."
      },
      {
        "n": "Salto",
        "d": "Salto largo hasta 30 pies, salto alto hasta 15 pies."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras y un mordisco."
      },
      {
        "n": "Garra",
        "d": "+6, 5 pies. 7 (1d6+4) cortante. Mediano o menor: TS CON CD 15 o queda implantado con un huevo de slaad (en 1d4 días eclosiona un renacuajo que devora al huésped)."
      },
      {
        "n": "Mordisco",
        "d": "+6, 5 pies. 4 (1d4+2) perforante."
      }
    ]
  },
  {
    "name": "Bodak",
    "cr": 6,
    "xp": 2300,
    "type": "muerto",
    "ca": 12,
    "pg": 58,
    "size": "M",
    "entornos": [
      "mazmorra",
      "infernal"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana No-muerto",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 14,
    "des": 14,
    "con": 16,
    "int": 10,
    "sab": 13,
    "car": 16,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Necrótico, veneno; resist. radiante",
    "rasgos": [
      {
        "n": "Sensibilidad a la luz solar",
        "d": "Desventaja en ataques y Percepción con vista bajo luz solar; 5 de radiante al inicio de su turno si está bajo el sol."
      },
      {
        "n": "Mirada de la muerte",
        "d": "Como acción adicional, una criatura a 30 pies que vea sus ojos: TS CON CD 13 o 21 (6d6) necrótico y su HP máx se reduce en esa cantidad hasta que descanse largo. Si esto lo reduce a 0, muere."
      }
    ],
    "acciones": [
      {
        "n": "Golpe",
        "d": "+4, 5 pies. 4 (1d6+1) contundente + 10 (3d6) necrótico."
      }
    ]
  },
  {
    "name": "Slaad Azul",
    "cr": 7,
    "xp": 2900,
    "type": "aberracion",
    "ca": 15,
    "pg": 123,
    "size": "G",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Aberración",
    "alineacion": "Caótico Neutral",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 11",
    "fue": 20,
    "des": 12,
    "con": 18,
    "int": 6,
    "sab": 13,
    "car": 8,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Resist. ácido, frío, fuego, relámpago, trueno",
    "rasgos": [
      {
        "n": "Regeneración",
        "d": "Recupera 10 HP al inicio de su turno si tiene 1+ HP. No funciona el turno en que reciba daño de ácido."
      },
      {
        "n": "Salto",
        "d": "Salto largo hasta 30 pies, salto alto hasta 15 pies."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras y un mordisco."
      },
      {
        "n": "Garra",
        "d": "+8, 5 pies. 10 (2d6+3) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+8, 5 pies. 5 (1d4+3) perforante + 10 (3d6) veneno. TS CON CD 15: mitad del veneno."
      }
    ]
  },
  {
    "name": "Slaad Verde",
    "cr": 8,
    "xp": 3900,
    "type": "aberracion",
    "ca": 16,
    "pg": 127,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "lider",
    "tipo_str": "Grande Aberración",
    "alineacion": "Caótico Neutral",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 14",
    "fue": 17,
    "des": 15,
    "con": 16,
    "int": 14,
    "sab": 12,
    "car": 12,
    "tps": "—",
    "habilidades": "Engaño +4, Percepción +4",
    "inmunidades": "Resist. ácido, frío, fuego, relámpago, trueno",
    "rasgos": [
      {
        "n": "Regeneración",
        "d": "Recupera 10 HP al inicio de su turno si tiene 1+ HP. No funciona el turno en que reciba daño de ácido."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      },
      {
        "n": "Salto",
        "d": "Salto largo hasta 30 pies, salto alto hasta 15 pies."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+7, 5 pies. 11 (2d6+4) perforante. Mediano o menor: TS CON CD 17 o queda implantado con un huevo de slaad."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 7 (1d4+4) cortante."
      }
    ]
  },
  {
    "name": "Sacerdotisa Drow de Lolth",
    "cr": 8,
    "xp": 3900,
    "type": "pnj",
    "ca": 16,
    "pg": 97,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Mediana Humanoide (elfo)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 19",
    "fue": 10,
    "des": 16,
    "con": 14,
    "int": 13,
    "sab": 20,
    "car": 16,
    "tps": "SAB +9, CAR +7",
    "habilidades": "Perspicacia +9, Percepción +9, Religión +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Ascendencia feérica",
        "d": "Ventaja en TS contra encantado; inmune a dormir mágico."
      },
      {
        "n": "Sensibilidad a la luz solar",
        "d": "Desventaja en ataques y Percepción con vista bajo luz solar."
      },
      {
        "n": "Magia innata",
        "d": "1/día cada uno: luces danzantes, oscuridad, fuego feérico."
      },
      {
        "n": "Lanzadora de conjuros (SAB, CD 17, +9)",
        "d": "Trucos a voluntad: orientación, veneno punzante. Prepara: mando, escudo de la fe; persona sujeta, arma espiritual; maldecir, disipar magia; guardián de la fe; contagio, plaga de insectos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos ataques con daga."
      },
      {
        "n": "Daga",
        "d": "+6, 5 pies o alcance 20/60. 4 (1d4+2) perforante + veneno (TS CON CD 13 o envenenado 1h; si falla por 5+, también inconsciente mientras dure)."
      }
    ]
  },
  {
    "name": "Golem de Arcilla",
    "cr": 9,
    "xp": 5000,
    "type": "constructo",
    "ca": 14,
    "pg": 133,
    "size": "G",
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "role": "guardian",
    "tipo_str": "Grande Constructo",
    "alineacion": "Sin alineación",
    "vel": "20 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 9",
    "fue": 20,
    "des": 9,
    "con": 18,
    "int": 3,
    "sab": 8,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Ácido, veneno, psíquico; encantado, agotamiento, asustado, paralizado, petrificado, envenenado",
    "rasgos": [
      {
        "n": "Absorción de ácido",
        "d": "Si recibiría daño de ácido: en su lugar recupera esos HP."
      },
      {
        "n": "Furia",
        "d": "Al empezar su turno con la mitad de HP o menos: tira 1d6. Con un 6, entra en furia y ataca a la criatura más cercana hasta quedar a 0 HP o ser calmado por su creador (a 60 pies, TS CAR CD 15)."
      },
      {
        "n": "Forma inmutable",
        "d": "Inmune a cualquier conjuro o efecto que altere su forma."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos golpes."
      },
      {
        "n": "Golpe",
        "d": "+8, 5 pies. 9 (2d6+2) contundente + 6 (1d12) ácido."
      }
    ]
  },
  {
    "name": "Deva",
    "cr": 10,
    "xp": 5900,
    "type": "monstruo",
    "ca": 17,
    "pg": 136,
    "size": "M",
    "entornos": [
      "cualquiera",
      "infernal"
    ],
    "role": "guardian",
    "tipo_str": "Mediana Celestial",
    "alineacion": "Legal Bueno",
    "vel": "30 pies, vuela 90 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 19",
    "fue": 18,
    "des": 18,
    "con": 18,
    "int": 17,
    "sab": 20,
    "car": 20,
    "tps": "SAB +9, CAR +9",
    "habilidades": "Perspicacia +9, Percepción +9",
    "inmunidades": "Resist. radiante, no mágico",
    "rasgos": [
      {
        "n": "Armas angelicales",
        "d": "Sus ataques con arma cuentan como mágicos y suman 4 (1d4) radiante extra al impactar."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos mazas."
      },
      {
        "n": "Maza",
        "d": "+8, 5 pies. 7 (1d6+4) contundente + 18 (4d8) radiante."
      },
      {
        "n": "Cambiar de forma",
        "d": "Se transforma en Humanoide o Bestia de CR 10 o menos, o vuelve a su forma real. Sus estadísticas no cambian salvo por el nuevo tamaño."
      }
    ]
  },
  {
    "name": "Verruga Anís",
    "cr": 6,
    "xp": 2300,
    "type": "monstruo",
    "ca": 17,
    "pg": 75,
    "size": "G",
    "entornos": [
      "pantano",
      "bosque",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Fey (bruja)",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 13",
    "fue": 20,
    "des": 10,
    "con": 17,
    "int": 13,
    "sab": 12,
    "car": 14,
    "tps": "—",
    "habilidades": "Arcanos +3, Engaño +4, Percepción +3",
    "inmunidades": "Resist. frío",
    "rasgos": [
      {
        "n": "Magia innata",
        "d": "A voluntad: niebla espesa. 1/día: cambio de plano (solo ella)."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras."
      },
      {
        "n": "Garra",
        "d": "+8, 5 pies. 15 (3d6+5) cortante."
      },
      {
        "n": "Abrazo aplastante (Rec. 5-6)",
        "d": "Solo contra un objetivo Mediano o menor agarrado con ambas garras: 24 (4d8+6) contundente. El objetivo queda aprehendido (CD 12), restringido mientras dure."
      }
    ]
  },
  {
    "name": "Dragón Joven Negro",
    "cr": 7,
    "xp": 2900,
    "type": "dragon",
    "ca": 18,
    "pg": 127,
    "size": "G",
    "entornos": [
      "pantano",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Dragón",
    "alineacion": "Caótico Malvado",
    "vel": "30 pies, vuela 50 pies, nada 40 pies",
    "sentidos": "Visión ciega 30 pies, Visión oscuridad 120 pies, PP 16",
    "fue": 19,
    "des": 14,
    "con": 17,
    "int": 12,
    "sab": 11,
    "car": 15,
    "tps": "DES +5, CON +6, WIS +3, CAR +5",
    "habilidades": "Percepción +6, Sigilo +5",
    "inmunidades": "Ácido",
    "rasgos": [
      {
        "n": "Anfibio",
        "d": "Respira aire y agua."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras."
      },
      {
        "n": "Mordisco",
        "d": "+7, 10 pies. 13 (2d10+2) perforante + 4 (1d8) ácido."
      },
      {
        "n": "Garra",
        "d": "+7, 5 pies. 9 (2d6+2) cortante."
      },
      {
        "n": "Aliento ácido (Rec. 5-6)",
        "d": "Línea 30×5 pies. TS DES CD 13: 49 (11d8) ácido. Mitad si supera."
      }
    ]
  },
  {
    "name": "Diablo de Hielo",
    "cr": 9,
    "xp": 5000,
    "type": "infernal",
    "ca": 18,
    "pg": 159,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "lider",
    "tipo_str": "Grande Infernal (diablo)",
    "alineacion": "Legal Malvado",
    "vel": "30 pies",
    "sentidos": "Visión oscuridad 120 pies, PP 14",
    "fue": 21,
    "des": 13,
    "con": 18,
    "int": 14,
    "sab": 18,
    "car": 16,
    "tps": "DES +5, CON +8, SAB +8",
    "habilidades": "Engaño +7, Perspicacia +8, Persuasión +7",
    "inmunidades": "Frío, fuego, veneno",
    "rasgos": [
      {
        "n": "Visión del diablo",
        "d": "Ve con normalidad a través de oscuridad mágica y no mágica."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Un mordisco y dos garras, o mordisco y coletazo."
      },
      {
        "n": "Mordisco",
        "d": "+9, 5 pies. 15 (2d10+4) perforante + 7 (2d6) frío."
      },
      {
        "n": "Garra",
        "d": "+9, 5 pies. 13 (2d6+6) cortante."
      },
      {
        "n": "Coletazo",
        "d": "+9, 10 pies. 15 (2d8+6) contundente. Grande o menor: TS FUE CD 18 o queda restringido en hielo hasta el final de su siguiente turno."
      }
    ]
  },
  {
    "name": "Roc",
    "cr": 11,
    "xp": 7200,
    "type": "bestia",
    "ca": 15,
    "pg": 248,
    "size": "E",
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Bestia",
    "alineacion": "Sin alineación",
    "vel": "10 pies, vuela 120 pies",
    "sentidos": "PP 14",
    "fue": 28,
    "des": 10,
    "con": 20,
    "int": 3,
    "sab": 10,
    "car": 9,
    "tps": "—",
    "habilidades": "Percepción +4",
    "inmunidades": "—",
    "rasgos": [],
    "acciones": [
      {
        "n": "Pico",
        "d": "+13, 10 pies. 27 (4d8+9) perforante."
      },
      {
        "n": "Garras",
        "d": "+13, 5 pies. 23 (4d6+9) cortante. Grande o menor: aprehendido (CD 19), restringido mientras dure; el roc no puede usar las garras contra otro objetivo mientras dure."
      }
    ]
  },
  {
    "name": "Slaad de la Muerte",
    "cr": 15,
    "xp": 13000,
    "type": "aberracion",
    "ca": 19,
    "pg": 187,
    "size": "M",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "jefe",
    "tipo_str": "Mediana Aberración",
    "alineacion": "Caótico Neutral",
    "vel": "30 pies",
    "sentidos": "Visión veraz 120 pies, PP 19",
    "fue": 23,
    "des": 15,
    "con": 23,
    "int": 13,
    "sab": 16,
    "car": 20,
    "tps": "DES +8, CON +12, SAB +9, CAR +11",
    "habilidades": "Arcanos +7, Percepción +9",
    "inmunidades": "Resist. ácido, frío, fuego, relámpago, trueno; inmune encantado, asustado",
    "rasgos": [
      {
        "n": "Regeneración",
        "d": "Recupera 30 HP al inicio de su turno si tiene 1+ HP. No funciona el turno en que reciba daño de ácido."
      },
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos garras y un mordisco."
      },
      {
        "n": "Garra",
        "d": "+11, 5 pies. 15 (2d8+6) cortante."
      },
      {
        "n": "Mordisco",
        "d": "+11, 5 pies. 12 (2d6+6) perforante. Mediano o menor: TS DES CD 19 o tragado — ciego, restringido, sin respirar, 30 (4d10+8) ácido al inicio de cada turno del slaad. Si este recibe 30+ de daño en un turno de la criatura tragada: TS CON CD 21 o la regurgita."
      }
    ]
  },
  {
    "name": "Gusano Púrpura",
    "cr": 15,
    "xp": 13000,
    "type": "monstruo",
    "ca": 18,
    "pg": 247,
    "size": "E",
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Enorme Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "50 pies, excava 30 pies",
    "sentidos": "Visión ciega 30 pies, Vibración 60 pies, PP 9",
    "fue": 28,
    "des": 7,
    "con": 22,
    "int": 1,
    "sab": 8,
    "car": 4,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Excavadora",
        "d": "Puede excavar por roca sólida a la mitad de su velocidad de excavación, dejando un túnel de 10 pies de diámetro."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+14, 10 pies. 22 (3d8+9) perforante. Grande o menor: TS DES CD 19 o tragado — ciego, restringido, sin respirar, 21 (6d6) ácido al inicio de cada turno del gusano. Si este recibe 30+ de daño en un turno de la criatura tragada: TS CON CD 21 o la regurgita."
      },
      {
        "n": "Aguijón",
        "d": "Solo si no tiene a nadie tragado. +14, 10 pies. 19 (3d6+9) perforante + 42 (12d6) veneno. TS CON CD 19: mitad del veneno."
      }
    ]
  },
  {
    "name": "Marilith (Demonio Serpiente)",
    "cr": 16,
    "xp": 15000,
    "type": "infernal",
    "ca": 18,
    "pg": 189,
    "size": "G",
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "role": "jefe",
    "tipo_str": "Grande Infernal (demonio)",
    "alineacion": "Caótico Malvado",
    "vel": "40 pies",
    "sentidos": "Visión veraz 120 pies, PP 13",
    "fue": 18,
    "des": 20,
    "con": 20,
    "int": 18,
    "sab": 16,
    "car": 20,
    "tps": "DES +11, SAB +9, CAR +11",
    "habilidades": "—",
    "inmunidades": "Veneno; resist. frío, fuego, relámpago, no mágico",
    "rasgos": [
      {
        "n": "Resistencia mágica",
        "d": "Ventaja en TS contra conjuros y efectos mágicos."
      },
      {
        "n": "Luchadora de seis brazos",
        "d": "Gana una reacción adicional utilizable solo para ataques de oportunidad."
      },
      {
        "n": "Teletransporte",
        "d": "1/turno como acción adicional: se teletransporta hasta 120 pies a un espacio desocupado que pueda ver."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Seis ataques de espada larga, o cuatro espadas y constricción."
      },
      {
        "n": "Espada larga",
        "d": "+11, 5 pies. 11 (2d6+4) cortante."
      },
      {
        "n": "Constricción",
        "d": "+11, 10 pies. 13 (2d10+2) contundente. Mediano o menor: aprehendido (CD 18), restringido mientras dure; solo un objetivo a la vez."
      }
    ]
  },
  {
    "name": "Bestia Desplazadora",
    "cr": 3,
    "xp": 700,
    "type": "monstruo",
    "ca": 13,
    "pg": 85,
    "size": "G",
    "entornos": [
      "bosque",
      "exterior"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Monstruosidad",
    "alineacion": "Neutral",
    "vel": "40 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 13",
    "fue": 18,
    "des": 15,
    "con": 16,
    "int": 6,
    "sab": 12,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +3, Sigilo +4",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Evasión",
        "d": "Si un efecto le permite TS DES para mitad de daño, no recibe nada si la supera."
      },
      {
        "n": "Desplazamiento",
        "d": "Una ilusión la hace parecer a 5 pies de su posición real. Los ataques contra ella tienen desventaja salvo que el atacante pueda ver a través de ilusiones. Si es alcanzada, el efecto falla hasta el inicio de su siguiente turno."
      }
    ],
    "acciones": [
      {
        "n": "Multiataque",
        "d": "Dos tentáculos."
      },
      {
        "n": "Tentáculo",
        "d": "+6, 10 pies. 7 (1d6+4) contundente."
      }
    ]
  },
  {
    "name": "Grick",
    "cr": 2,
    "xp": 450,
    "type": "monstruo",
    "ca": 14,
    "pg": 27,
    "size": "M",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Neutral",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 12",
    "fue": 14,
    "des": 14,
    "con": 12,
    "int": 3,
    "sab": 14,
    "car": 5,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Resist. cortante, perforante y contundente no mágico",
    "rasgos": [
      {
        "n": "Camuflaje pétreo",
        "d": "Ventaja en Sigilo en terreno rocoso."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 5 (1d6+2) perforante."
      },
      {
        "n": "Tentáculos",
        "d": "+4, 10 pies. 6 (2d4+1) cortante. Mediano o menor: aprehendido (CD 12), restringido mientras dure."
      }
    ]
  },
  {
    "name": "Ettercap",
    "cr": 2,
    "xp": 450,
    "type": "monstruo",
    "ca": 13,
    "pg": 44,
    "size": "M",
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "role": "guardian",
    "tipo_str": "Mediana Monstruosidad",
    "alineacion": "Neutral Malvado",
    "vel": "30 pies, trepa 30 pies",
    "sentidos": "Visión oscuridad 60 pies, PP 15",
    "fue": 14,
    "des": 15,
    "con": 13,
    "int": 7,
    "sab": 12,
    "car": 8,
    "tps": "—",
    "habilidades": "Percepción +5, Sigilo +4, Supervivencia +3",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Sentido arácnido",
        "d": "A 60 pies de una telaraña, sabe la ubicación exacta de cualquier criatura en contacto con ella."
      },
      {
        "n": "Anda por telarañas",
        "d": "Ignora restricciones de movimiento causadas por telarañas."
      }
    ],
    "acciones": [
      {
        "n": "Mordisco",
        "d": "+4, 5 pies. 4 (1d6+2) perforante + veneno (TS CON CD 11 o envenenado y sufre 4 (1d8) veneno al final de cada turno hasta curarse o pasar 1 minuto)."
      },
      {
        "n": "Garra",
        "d": "+4, 5 pies. 4 (1d4+2) cortante."
      },
      {
        "n": "Telaraña (Rec. 5-6)",
        "d": "Alcance 60 pies. TS DES CD 13 o restringido (escapar CD 11)."
      }
    ]
  },
  {
    "name": "Manto Oscuro",
    "cr": 2,
    "xp": 450,
    "type": "monstruo",
    "ca": 11,
    "pg": 22,
    "size": "P",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Pequeña Monstruosidad",
    "alineacion": "Sin alineación",
    "vel": "10 pies, vuela 30 pies",
    "sentidos": "Visión ciega 60 pies (ciego más allá), PP 10",
    "fue": 16,
    "des": 16,
    "con": 13,
    "int": 2,
    "sab": 10,
    "car": 5,
    "tps": "—",
    "habilidades": "Sigilo +5",
    "inmunidades": "—",
    "rasgos": [
      {
        "n": "Apariencia falsa",
        "d": "Mientras esté inmóvil, indistinguible de una estalactita."
      }
    ],
    "acciones": [
      {
        "n": "Aplastar",
        "d": "+5, 5 pies. 6 (1d6+3) contundente. Mediano o menor: aprehendido (CD 13), restringido, cegado y sin poder respirar mientras dure; no puede aplastar a otro objetivo mientras tanto."
      }
    ]
  },
  {
    "name": "Pudin Negro",
    "cr": 4,
    "xp": 1100,
    "type": "monstruo",
    "ca": 7,
    "pg": 85,
    "size": "G",
    "entornos": [
      "mazmorra"
    ],
    "role": "amenaza",
    "tipo_str": "Grande Limo",
    "alineacion": "Sin alineación",
    "vel": "20 pies, trepa 20 pies",
    "sentidos": "Visión ciega 60 pies (ciego más allá), PP 8",
    "fue": 16,
    "des": 5,
    "con": 16,
    "int": 1,
    "sab": 6,
    "car": 1,
    "tps": "—",
    "habilidades": "—",
    "inmunidades": "Ácido; resist. frío, relámpago; inmune contundente/cortante/perforante no mágico",
    "rasgos": [
      {
        "n": "Amorfo",
        "d": "Puede moverse por un espacio de 1 pulgada sin apretarse."
      },
      {
        "n": "Corroer metal",
        "d": "Cualquier arma no mágica de metal que la golpee cuerpo a cuerpo se corroe (-1 acumulativo a sus tiradas de daño, destruida al llegar a -5). La armadura de metal no mágica que toca se corroe igual si falla su TS."
      }
    ],
    "acciones": [
      {
        "n": "Pseudópodo",
        "d": "+5, 5 pies. 9 (2d6+2) ácido. Si el objetivo no es un limo: su armadura de metal no mágica se corroe -1."
      }
    ]
  }
];

export const NARRATIVE_GROUPS: NarrativeGroup[] = [
  {
    "id": "vampiro_corte",
    "nombre": "Corte Vampírica",
    "minCR": 4,
    "maxCR": 8,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          2
        ],
        "rol": "Comandante"
      },
      {
        "name": "Vampiro Secuaz",
        "count": [
          2,
          4
        ],
        "rol": "Guardia élite"
      },
      {
        "name": "Fantasma",
        "count": [
          1,
          2
        ],
        "rol": "Centinela etéreo"
      }
    ],
    "narrativa": "Un látigo lidera un aquelarre de no-muertos. Los secuaces forman escudo de carne mientras el fantasma flanquea desde el plano etéreo.",
    "tacticas": "El látigo se mantiene atrás con Drenaje de Vida. Los secuaces van al cuerpo a cuerpo. El fantasma intenta poseer al PJ más débil en ronda 2."
  },
  {
    "id": "kobolds_trampa",
    "nombre": "La Mazmorra de los Kobolds",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "roles": [
      {
        "name": "Jefe Kobold",
        "count": [
          1,
          1
        ],
        "rol": "Táctico de la tribu"
      },
      {
        "name": "Kobold",
        "count": [
          5,
          8
        ],
        "rol": "Manada de kobolds"
      }
    ],
    "narrativa": "El jefe kobold ha preparado el terreno con trampas y emboscadas. La manada lucha como una sola unidad coordinada, con ventaja en cada ataque gracias a sus tácticas de manada.",
    "tacticas": "La manada se distribuye para maximizar las tácticas de manada (ventaja en todos los ataques). El jefe espera al turno 2 para usar Emboscada Kobold y desencadenar un aluvión de ataques."
  },
  {
    "id": "goblins_nido",
    "nombre": "El Nido Goblin",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "bosque",
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Jefe Goblin",
        "count": [
          1,
          1
        ],
        "rol": "Jefe de la banda"
      },
      {
        "name": "Goblin",
        "count": [
          4,
          6
        ],
        "rol": "Banda de goblins"
      }
    ],
    "narrativa": "Una banda de goblins con un jefe astuto. Los goblins se esconden y huyen constantemente mientras el jefe espera el momento de lanzar su Carga de Goblin.",
    "tacticas": "Los goblins usan Escape Ágil para esconderse cada turno como bonus. El jefe usa Mando de Huida si cae un goblin para reposicionar. Carga de Goblin se guarda para el objetivo más amenazante."
  },
  {
    "id": "orcos_raid",
    "nombre": "Razzia Orca",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Jefe Orco",
        "count": [
          1,
          1
        ],
        "rol": "Líder de la razzia"
      },
      {
        "name": "Orco",
        "count": [
          2,
          4
        ],
        "rol": "Guerreros orcos"
      }
    ],
    "narrativa": "Una razzia orca directa y brutal. El jefe entra primero gritando para intimidar mientras los guerreros flanquean con su movimiento agresivo.",
    "tacticas": "Todos los orcos usan Agresivo en ronda 1 para estar en cuerpo a cuerpo inmediatamente. El jefe usa Gruñido de Guerra para atacar dos veces si mata a alguien. Sin retirada: luchan hasta el final."
  },
  {
    "id": "lobos_manada_bosque",
    "nombre": "La Manada del Bosque",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Lobo de Invierno",
        "count": [
          1,
          1
        ],
        "rol": "Alfa de la manada"
      },
      {
        "name": "Lobo",
        "count": [
          3,
          5
        ],
        "rol": "Manada"
      }
    ],
    "narrativa": "Una manada de lobos liderada por un alfa de invierno. Coordinan su caza de forma instintiva, cortando la retirada antes de atacar.",
    "tacticas": "Los lobos rodean al grupo antes de atacar. El alfa usa su Aliento de Frío cuando el grupo está agrupado. Todos intentan derribar (TS FUE CD 11) para obtener ventaja."
  },
  {
    "id": "osos_cueva",
    "nombre": "Guarida de las Bestias",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Oso Búho",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la guarida"
      },
      {
        "name": "Oso Pardo",
        "count": [
          1,
          2
        ],
        "rol": "Guardianes"
      }
    ],
    "narrativa": "Una guarida natural habitada por un oso búho dominante y osos pardos como compañeros de territorio. Los animales defienden su hogar con ferocidad.",
    "tacticas": "El oso búho con sus Sentidos Agudos no puede ser sorprendido. Multiataque desde ronda 1. Los osos pardos flanquean al objetivo que el búho ataque primero."
  },
  {
    "id": "goblins_lobos_monta",
    "nombre": "Jinetes Goblins",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Jefe Goblin",
        "count": [
          1,
          1
        ],
        "rol": "Jinete jefe"
      },
      {
        "name": "Goblin",
        "count": [
          2,
          3
        ],
        "rol": "Jinetes goblins"
      },
      {
        "name": "Lobo",
        "count": [
          2,
          3
        ],
        "rol": "Monturas lobas"
      }
    ],
    "narrativa": "Una patrulla de goblins a lomos de lobos. Las monturas y los jinetes combaten en perfecta sincronía: el lobo derriba y el goblin remata.",
    "tacticas": "Los lobos intentan derribar (TS FUE CD 11). Los goblins en sus lomos atacan a objetivo derribado con ventaja. El jefe usa Carga de Goblin cuando alguien está derribado."
  },
  {
    "id": "cultistas_oscuros",
    "nombre": "El Ritual Oscuro",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Fanático Cultista",
        "count": [
          1,
          1
        ],
        "rol": "Sumo sacerdote"
      },
      {
        "name": "Cultista",
        "count": [
          4,
          6
        ],
        "rol": "Feligreses del culto"
      },
      {
        "name": "Zombi",
        "count": [
          2,
          3
        ],
        "rol": "Sacrificios animados"
      }
    ],
    "narrativa": "Un ritual a punto de completarse. Los cultistas están en trance y lucharán hasta la muerte. El fanático ha levantado zombis de sacrificios anteriores como escudos.",
    "tacticas": "Los zombis forman línea de choque (Tenacidad No-muerta). Los cultistas atacan con fanatismo. El fanático usa Canal Divino para curar si los cultistas caen debajo de la mitad de HP."
  },
  {
    "id": "kobolds_trampas_mineria",
    "nombre": "La Mina de los Kobolds",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "El Rey Kobold",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la mina"
      },
      {
        "name": "Jefe Kobold",
        "count": [
          1,
          1
        ],
        "rol": "Capitán de guardia"
      },
      {
        "name": "Kobold",
        "count": [
          4,
          6
        ],
        "rol": "Mineros armados"
      }
    ],
    "narrativa": "Los kobolds defienden su mina con trampas por todas partes. El rey dirige desde una posición elevada mientras el capitán coordina la defensa.",
    "tacticas": "El rey coloca su trampa en el acceso principal. El jefe activa Emboscada Kobold para el primer turno. Con el Aura Real + Aura de Jefe: todos los kobolds tienen ventaja siempre."
  },
  {
    "id": "banshee_espectros",
    "nombre": "Lamento de los Olvidados",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Banshee",
        "count": [
          1,
          1
        ],
        "rol": "Anciana"
      },
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          2
        ],
        "rol": "Guardia espectral"
      }
    ],
    "narrativa": "Una banshee atormenta el lugar, protegida por látigos creados de sus propias víctimas.",
    "tacticas": "La banshee abre con su Aullido (todos a 0 HP CD 13). Los látigos hostiagan en cuerpo a cuerpo."
  },
  {
    "id": "sabuesos_manada",
    "nombre": "Manada Infernal",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "infernal",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Sabueso del Infierno",
        "count": [
          3,
          6
        ],
        "rol": "Manada"
      }
    ],
    "narrativa": "Una manada de sabuesos infernales patrulla en círculos hasta que todos están en posición para atacar.",
    "tacticas": "Siempre flanquean (ventaja por Tácticas de manada). Cuando 3+ están posicionados, uno exhala Aliento de Fuego."
  },
  {
    "id": "succubo_guardias",
    "nombre": "Trampa Infernal",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Súcubo/Íncubo",
        "count": [
          1,
          1
        ],
        "rol": "Manipulador"
      },
      {
        "name": "Veterano de Guerra",
        "count": [
          2,
          3
        ],
        "rol": "Títeres comprados"
      }
    ],
    "narrativa": "Un súcubo ha corrompido a veteranos de guerra que ahora le sirven fanáticamente.",
    "tacticas": "El súcubo se oculta hasta ronda 2 mientras los veteranos absorben daño. Luego ataca al PJ más debilitado."
  },
  {
    "id": "gigante_colinas_trolles",
    "nombre": "Tribu Salvaje",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Gigante de Colinas",
        "count": [
          1,
          1
        ],
        "rol": "Jefe de tribu"
      },
      {
        "name": "Trol",
        "count": [
          1,
          2
        ],
        "rol": "Guerrero"
      },
      {
        "name": "Oso Búho",
        "count": [
          1,
          2
        ],
        "rol": "Mascota de caza"
      }
    ],
    "narrativa": "Un gigante de colinas domina el territorio con trolles como secuaces y osos búho amaestrados para la caza.",
    "tacticas": "Los osos búho abren el combate. Los trolles van al cuerpo a cuerpo. El gigante lanza rocas desde distancia."
  },
  {
    "id": "ettin_lobos",
    "nombre": "Patrulla del Páramo",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Ettin",
        "count": [
          1,
          1
        ],
        "rol": "Guardián"
      },
      {
        "name": "Lobo de Invierno",
        "count": [
          1,
          2
        ],
        "rol": "Rastreadores"
      }
    ],
    "narrativa": "Un ettin patrulla el páramo con lobos de invierno como exploradores. Sus dos cabezas le permiten vigilar en dos direcciones.",
    "tacticas": "Los lobos flanquean y usan Aliento de Frío para agrupar PJs. El ettin carga cuando hay 2+ criaturas agrupadas."
  },
  {
    "id": "manada_licantropo",
    "nombre": "La Manada Maldita",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Hombre Lobo",
        "count": [
          1,
          1
        ],
        "rol": "Alfa"
      },
      {
        "name": "Lobo de Invierno",
        "count": [
          2,
          3
        ],
        "rol": "Manada"
      }
    ],
    "narrativa": "Un hombre lobo lidera lobos de invierno como alfa. Atacan en perfecta coordinación.",
    "tacticas": "El alfa siempre ataca al objetivo flanqueado por dos lobos. Objetivo principal: morder para potencialmente infectar."
  },
  {
    "id": "drider_aranas",
    "nombre": "Tejedores de Sombras",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "roles": [
      {
        "name": "Drider",
        "count": [
          1,
          1
        ],
        "rol": "Sacerdote-Araña"
      },
      {
        "name": "Araña Fásica",
        "count": [
          1,
          2
        ],
        "rol": "Guardia dimensional"
      }
    ],
    "narrativa": "Un drider comanda arañas fásicas que patrullan entre el plano material y el etéreo.",
    "tacticas": "Las arañas atacan desde el Plano Etéreo y vuelven inmediatamente. El drider usa conjuros desde distancia."
  },
  {
    "id": "medusa_guardianes",
    "nombre": "El Salón Petrificado",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Medusa",
        "count": [
          1,
          1
        ],
        "rol": "Señora"
      },
      {
        "name": "Veterano de Guerra",
        "count": [
          2,
          3
        ],
        "rol": "Guardias amenazados"
      }
    ],
    "narrativa": "Una médusa mantiene a veteranos bajo amenaza de petrificación. Saben que si desobedecen terminarán como estatuas.",
    "tacticas": "La médusa nunca da la cara directamente. Los veteranos forman línea para impedir que el grupo la rodee."
  },
  {
    "id": "hag_secuaces",
    "nombre": "Aquelarre de la Ciénaga",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "pantano",
      "bosque"
    ],
    "roles": [
      {
        "name": "Hag Verde",
        "count": [
          1,
          1
        ],
        "rol": "Bruja"
      },
      {
        "name": "Minotauro",
        "count": [
          1,
          1
        ],
        "rol": "Guardián esclavizado"
      }
    ],
    "narrativa": "Una hag verde ha esclavizado a un minotauro mediante ilusión. El toro cree proteger algo valioso.",
    "tacticas": "El minotauro carga a quienes flanqueen. La hag usa Imitación para desorientar y ataca desde la oscuridad."
  },
  {
    "id": "wyvern_manticoras",
    "nombre": "Señores del Cielo",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Wyvern",
        "count": [
          1,
          1
        ],
        "rol": "Alfa aéreo"
      },
      {
        "name": "Mantícora",
        "count": [
          1,
          2
        ],
        "rol": "Cazadores alados"
      }
    ],
    "narrativa": "Una wyvern domina el territorio aéreo, compartiendo dominio con mantícoras como subordinadas.",
    "tacticas": "Barrage de espinas (mantícoras) mientras la wyvern vuela alto. Cuando el grupo está debilitado, la wyvern carga con aguijón."
  },
  {
    "id": "naga_guardia",
    "nombre": "Templo de la Naga",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "roles": [
      {
        "name": "Naga Espíritu",
        "count": [
          1,
          1
        ],
        "rol": "Guardiana"
      },
      {
        "name": "Chuul",
        "count": [
          1,
          2
        ],
        "rol": "Guardia anfibio"
      }
    ],
    "narrativa": "Una naga espíritu cuida un templo inundado usando chuules como guardia en los corredores acuáticos.",
    "tacticas": "Los chuules intentan paralizar a quienes entren al agua. La naga lanza conjuros priorizando objetivos paralizados."
  },
  {
    "id": "yuan_ti_culto",
    "nombre": "Culto de la Serpiente",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Abominación Yuan-ti",
        "count": [
          1,
          1
        ],
        "rol": "Sumo sacerdote"
      },
      {
        "name": "Medusa",
        "count": [
          1,
          1
        ],
        "rol": "Ejecutora"
      }
    ],
    "narrativa": "Una abominación yuan-ti ha sellado un pacto con una médusa que protege su templo a cambio de rituales de ascensión.",
    "tacticas": "La médusa flanquea para su mirada. La abominación usa Sugestión para dividir al grupo en ronda 1."
  },
  {
    "id": "glabrezu_sabuesos",
    "nombre": "Ejército del Abismo",
    "minCR": 8,
    "maxCR": 11,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Glabrezu (Demonio)",
        "count": [
          1,
          1
        ],
        "rol": "General"
      },
      {
        "name": "Sabueso del Infierno",
        "count": [
          2,
          4
        ],
        "rol": "Escolta infernal"
      }
    ],
    "narrativa": "Un glabrezu lidera una incursión demoníaca con sabuesos de fuego como avanzadilla.",
    "tacticas": "Los sabuesos flanquean y usan alientos. El glabrezu usa Telequinesis para desestabilizar antes de entrar al cuerpo a cuerpo."
  },
  {
    "id": "erinyes_oni",
    "nombre": "Legión del Tormento",
    "minCR": 10,
    "maxCR": 12,
    "entornos": [
      "infernal",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Erinyes",
        "count": [
          1,
          1
        ],
        "rol": "Comandante"
      },
      {
        "name": "Oni",
        "count": [
          1,
          1
        ],
        "rol": "Campeón cambia formas"
      }
    ],
    "narrativa": "Una erinyes y un oni forman una alianza peligrosa combinando devastación a distancia e infiltración.",
    "tacticas": "El oni ataca en melé transformado en humano hasta que se revela. La erinyes acosa con arco. Su Represalia infernal castiga a quienes la golpeen."
  },
  {
    "id": "arcimago_guardias",
    "nombre": "El Gran Mago y su Guardia",
    "minCR": 10,
    "maxCR": 12,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Arcimago",
        "count": [
          1,
          1
        ],
        "rol": "Villano principal"
      },
      {
        "name": "Oni",
        "count": [
          1,
          2
        ],
        "rol": "Guardia personal"
      }
    ],
    "narrativa": "Un arcimago emplea onis cambiaformas como guardaespaldas de confianza que se infiltran como humanos.",
    "tacticas": "Los onis protegen en cuerpo a cuerpo. El arcimago abre con Dedo de la Muerte o Bola de Fuego. Prioriza eliminar lanzadores enemigos."
  },
  {
    "id": "gnolls_hienas",
    "nombre": "Jauría de Yeenoghu",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Jefe Gnoll",
        "count": [
          1,
          1
        ],
        "rol": "Líder de la jauría"
      },
      {
        "name": "Gnoll",
        "count": [
          3,
          5
        ],
        "rol": "Guerreros de la manada"
      },
      {
        "name": "Hiena Gigante",
        "count": [
          1,
          2
        ],
        "rol": "Montura y bestia de presa"
      }
    ],
    "narrativa": "Un jefe gnoll lidera una jauría de guerreros con hienas gigantes como monturas y animales de presa. Atacan en oleadas caóticas, empujados por el frenesí de Yeenoghu.",
    "tacticas": "Las hienas flanquean e intentan derribar. Los gnolls se lanzan al cuerpo a cuerpo aprovechando el Rampage. El jefe usa su Aullido de Matanza para desencadenar un ataque en cadena masivo."
  },
  {
    "id": "zombis_oleada",
    "nombre": "Oleada de No-muertos",
    "minCR": 3,
    "maxCR": 6,
    "entornos": [
      "mazmorra",
      "ciudad",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          1
        ],
        "rol": "Señor no-muerto"
      },
      {
        "name": "Zombi",
        "count": [
          4,
          8
        ],
        "rol": "Carne sin mente"
      },
      {
        "name": "Esqueleto",
        "count": [
          3,
          5
        ],
        "rol": "Arqueros no-muertos"
      }
    ],
    "narrativa": "Un látigo ha levantado un ejército de cadáveres para una sola misión. Los zombis absorben el daño mientras los esqueletos hostiagan desde lejos.",
    "tacticas": "Los zombis forman una línea de choque. Los esqueletos se quedan atrás disparando. El látigo ataca con Drenaje de vida al objetivo más poderoso desde distancia segura."
  },
  {
    "id": "ghouls_ghast",
    "nombre": "El Festín de los Muertos",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Ghast",
        "count": [
          1,
          1
        ],
        "rol": "Señor ghoul"
      },
      {
        "name": "Ghoul",
        "count": [
          3,
          5
        ],
        "rol": "Chacales no-muertos"
      }
    ],
    "narrativa": "Un ghast lidera una manada de ghouls hambrientos. Su hedor nauseabundo llena el corredor y los ghouls se mueven en silencio absoluto antes de atacar.",
    "tacticas": "El ghast entra primero para activar su hedor (envenenando al grupo). Los ghouls atacan al objetivo más debilitado y paralizando con sus garras para facilitar mordiscos."
  },
  {
    "id": "bugbears_emboscada",
    "nombre": "Emboscada del Bosque Oscuro",
    "minCR": 3,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Jefe Bugbear",
        "count": [
          1,
          1
        ],
        "rol": "Cazador mayor"
      },
      {
        "name": "Bugbear",
        "count": [
          2,
          4
        ],
        "rol": "Emboscadores"
      }
    ],
    "narrativa": "Un jefe bugbear coordina emboscadas con su tropa. Caen desde las sombras con ataques brutales diseñados para acabar el combate antes de que el grupo pueda reaccionar.",
    "tacticas": "Todos intentan sorprender (Sigilo +6). El jefe marca al objetivo más amenazante. Los bugbears atacan tras el movimiento para obtener el bonus de Ataque Bruto (+2d6)."
  },
  {
    "id": "hobgoblins_legion",
    "nombre": "Legión de Hierro",
    "minCR": 3,
    "maxCR": 6,
    "entornos": [
      "ciudad",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Capitán Hobgoblin",
        "count": [
          1,
          1
        ],
        "rol": "Comandante de la legión"
      },
      {
        "name": "Hobgoblin",
        "count": [
          4,
          6
        ],
        "rol": "Soldados de la legión"
      }
    ],
    "narrativa": "Una unidad táctica de hobgoblins opera con disciplina militar. Forman filas, protegen flancos y coordinan sus ataques para maximizar la Ventaja Marcial en cada golpe.",
    "tacticas": "Forman dos filas: soldados en primera línea, arqueros detrás. El capitán usa Parry para protegerse y da órdenes para que siempre haya un aliado adyacente a cada objetivo (activando Ventaja Marcial)."
  },
  {
    "id": "hobgoblins_bugbears",
    "nombre": "Comando Goblinoide",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "bosque",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Capitán Hobgoblin",
        "count": [
          1,
          1
        ],
        "rol": "Oficial táctico"
      },
      {
        "name": "Hobgoblin",
        "count": [
          2,
          3
        ],
        "rol": "Soldados de línea"
      },
      {
        "name": "Bugbear",
        "count": [
          1,
          2
        ],
        "rol": "Asesinos de flancos"
      }
    ],
    "narrativa": "Un capitán hobgoblin coordina soldados de línea con bugbears como especialistas de flanqueo. Los hobgoblins fijan al grupo mientras los bugbears rodean.",
    "tacticas": "Los hobgoblins fijan en frontal. Los bugbears se mueven por flancos para emboscadas con Ataque Bruto. El capitán protege al aliado más expuesto con Parry."
  },
  {
    "id": "ogros_tropas",
    "nombre": "Banda de Ogros",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Ogro",
        "count": [
          2,
          3
        ],
        "rol": "Brutos"
      },
      {
        "name": "Hobgoblin",
        "count": [
          2,
          3
        ],
        "rol": "Controladores tácticos"
      }
    ],
    "narrativa": "Hobgoblins inteligentes han domesticado ogros como arietes vivientes. Los goblinoides dan las órdenes y los ogros aplican la fuerza bruta.",
    "tacticas": "Los ogros cargan al cuerpo a cuerpo inmediatamente. Los hobgoblins se quedan a distancia disparando para activar Ventaja Marcial en los objetivos trabados con los ogros."
  },
  {
    "id": "gnolls_esqueletos",
    "nombre": "Profanación del Campo de Batalla",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "exterior",
      "bosque",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Jefe Gnoll",
        "count": [
          1,
          1
        ],
        "rol": "Chamán de Yeenoghu"
      },
      {
        "name": "Gnoll",
        "count": [
          2,
          3
        ],
        "rol": "Guerreros"
      },
      {
        "name": "Esqueleto",
        "count": [
          3,
          4
        ],
        "rol": "Caídos levantados"
      }
    ],
    "narrativa": "Un jefe gnoll con poderes de chamán ha levantado los cadáveres del último campo de batalla. Sus propios guerreros muertos y enemigos caídos luchan juntos en nombre de Yeenoghu.",
    "tacticas": "Los esqueletos hostiagan con arcos. Los gnolls cargan al cuerpo a cuerpo. El jefe usa Aullido de Matanza cuando los gnolls han trabado al grupo para desatar una reacción en cadena."
  },
  {
    "id": "vampiro_corte_mayor",
    "nombre": "El Señor de la Noche",
    "minCR": 10,
    "maxCR": 13,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Vampiro (Señor)",
        "count": [
          1,
          1
        ],
        "rol": "Señor vampiro"
      },
      {
        "name": "Vampiro Secuaz",
        "count": [
          2,
          3
        ],
        "rol": "Progenie"
      },
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          2
        ],
        "rol": "Chambelanes no-muertos"
      }
    ],
    "narrativa": "Un señor vampiro preside su pequeña corte en las profundidades de un palacio o catedral abandonada. Sus secuaces son su escudo y su progenie sus herramientas más preciadas.",
    "tacticas": "Los látigos abren con Drenaje de Vida. Los secuaces flanquean y aprehenden objetivos para el señor. El vampiro señor espera hasta la ronda 2, cuando los PJs están trabados, y entonces ataca al más poderoso con Mordisco."
  },
  {
    "id": "aboleth_esclavos",
    "nombre": "El Ojo en las Profundidades",
    "minCR": 9,
    "maxCR": 12,
    "entornos": [
      "pantano",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Aboleth",
        "count": [
          1,
          1
        ],
        "rol": "Mente maestra"
      },
      {
        "name": "Chuul",
        "count": [
          1,
          2
        ],
        "rol": "Guardias esclavizados"
      }
    ],
    "narrativa": "Un aboleth gobierna desde una cámara inundada usando su poder de Esclavizar para controlar chuules como guardia personal. Ha estado observando al grupo durante días.",
    "tacticas": "Los chuules aguardan en las aguas poco profundas (ventaja en ataques si el objetivo está en el agua). El aboleth comienza en ronda 1 con Esclavizar al personaje más fuerte para volverlo contra el grupo."
  },
  {
    "id": "rakshasa_sirvientes",
    "nombre": "La Ilusión Perfecta",
    "minCR": 10,
    "maxCR": 13,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Rakshasa",
        "count": [
          1,
          1
        ],
        "rol": "Maestro disfrazado"
      },
      {
        "name": "Vampiro Secuaz",
        "count": [
          1,
          2
        ],
        "rol": "Sirvientes ocultos"
      }
    ],
    "narrativa": "Un rakshasa lleva meses infiltrado como noble o mercader. Sus secuaces vampíricos actúan como sirvientes discretos. El encuentro empieza como reunión diplomática.",
    "tacticas": "El rakshasa comienza con Disfrazarse como aliado o figura de autoridad. En ronda 1 usa Dominación de persona. Los vampiros secuaces atacan por sorpresa cuando el disfraz se rompe."
  },
  {
    "id": "hobgoblins_dragon",
    "nombre": "Ejército del Dragón Rojo",
    "minCR": 8,
    "maxCR": 11,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Dragón Blanco Joven",
        "count": [
          1,
          1
        ],
        "rol": "Señor dracónico"
      },
      {
        "name": "Capitán Hobgoblin",
        "count": [
          1,
          1
        ],
        "rol": "Comandante terrestre"
      },
      {
        "name": "Hobgoblin",
        "count": [
          3,
          4
        ],
        "rol": "Infantería dracónica"
      }
    ],
    "narrativa": "Un dragón joven ha forjado una alianza con hobgoblins: él proporciona miedo y poder aéreo, ellos la disciplina táctica en tierra. Un ejército peligrosamente coordinado.",
    "tacticas": "El dragón sobrevuela lanzando Aliento de frío en línea para barrer la formación. El capitán mantiene a los hobgoblins con Ventaja Marcial sobre el grupo. El dragón solo aterriza cuando el grupo está debilitado."
  },
  {
    "id": "bugbears_hag",
    "nombre": "El Pacto de la Oscuridad",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "pantano"
    ],
    "roles": [
      {
        "name": "Hag Verde",
        "count": [
          1,
          1
        ],
        "rol": "Bruja directora"
      },
      {
        "name": "Bugbear",
        "count": [
          2,
          3
        ],
        "rol": "Matones contratados"
      }
    ],
    "narrativa": "Una hag verde ha contratado a bugbears con promesas de riqueza y poder. Los bugbears creen que trabajan para una hechicera humana; ella usa su Imitación para mantener el engaño.",
    "tacticas": "Los bugbears emboscan desde las sombras mientras la hag permanece invisible. Cuando el grupo se revela, la hag usa Ralentizar para frenar a los combatientes más rápidos."
  },
  {
    "id": "gnolls_ogro_jauría",
    "nombre": "El Gran Festín",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Jefe Gnoll",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la jauría"
      },
      {
        "name": "Gnoll",
        "count": [
          2,
          4
        ],
        "rol": "Cazadores"
      },
      {
        "name": "Ogro",
        "count": [
          1,
          1
        ],
        "rol": "Bestia de guerra"
      },
      {
        "name": "Hiena Gigante",
        "count": [
          1,
          2
        ],
        "rol": "Rastreadores"
      }
    ],
    "narrativa": "El jefe gnoll más poderoso de la región ha reunido un festín de violencia: gnolls, hienas y un ogro cautivo al que alimenta con prisioneros para mantenerlo obediente.",
    "tacticas": "Las hienas flanquean y derriban. El ogro carga al frente. Los gnolls rodean a los caídos. El jefe usa Aullido de Matanza cuando el ogro logra el primer derribo."
  },
  {
    "id": "esqueletos_arqueros",
    "nombre": "La Guardia Silenciosa",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          1
        ],
        "rol": "Comandante no-muerto"
      },
      {
        "name": "Esqueleto",
        "count": [
          5,
          8
        ],
        "rol": "Arqueros eternos"
      }
    ],
    "narrativa": "Un látigo comanda una guardia de esqueletos arqueros perfectamente posicionados. No duermen, no hablan, no sienten miedo: simplemente disparan.",
    "tacticas": "Los esqueletos se distribuyen en posiciones elevadas (ventaja en ataques a distancia si es posible). El látigo se queda en melé para absorber cargas. Fuego concentrado en un objetivo a la vez."
  },
  {
    "id": "zombis_vampiro",
    "nombre": "Los No-muertos del Señor",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Vampiro Secuaz",
        "count": [
          1,
          2
        ],
        "rol": "Progenie del señor"
      },
      {
        "name": "Zombi",
        "count": [
          3,
          6
        ],
        "rol": "Escudos de carne"
      },
      {
        "name": "Ghoul",
        "count": [
          2,
          3
        ],
        "rol": "Cazadores rápidos"
      }
    ],
    "narrativa": "Una progenie vampírica lidera una pequeña horda de no-muertos por las catacumbas. Los zombis son su escudo; los ghouls su herramienta de parálisis.",
    "tacticas": "Los zombis forman barrera frontal (Tenacidad no-muerta los hace difíciles de abatir). Los ghouls flanquean para paralizar con sus garras. El vampiro secuaz aguarda hasta que un objetivo está paralizado y lo muerde para recuperar HP."
  },
  {
    "id": "ghouls_banshee",
    "nombre": "El Cementerio Viviente",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Banshee",
        "count": [
          1,
          1
        ],
        "rol": "Reina del cementerio"
      },
      {
        "name": "Ghast",
        "count": [
          1,
          1
        ],
        "rol": "Campeón pudriéndose"
      },
      {
        "name": "Ghoul",
        "count": [
          2,
          4
        ],
        "rol": "Sus fieles hambrientos"
      }
    ],
    "narrativa": "Una banshee preside un cementerio junto a un ghast que fue su amante en vida. Los ghouls son almas que se negaron a partir y quedaron atrapadas en la putrefacción.",
    "tacticas": "La banshee abre con Aullido (reduce a 0 HP CD 13). El ghast activa su Hedor para envenenar a los supervivientes. Los ghouls rematan a los caídos y paralizan a los que quedan en pie."
  },
  {
    "id": "ogros_gnolls_raid",
    "nombre": "Razzia del Yermo",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "exterior",
      "bosque",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Jefe Gnoll",
        "count": [
          1,
          1
        ],
        "rol": "Estratega salvaje"
      },
      {
        "name": "Ogro",
        "count": [
          1,
          2
        ],
        "rol": "Arietes vivientes"
      },
      {
        "name": "Gnoll",
        "count": [
          2,
          3
        ],
        "rol": "Flanqueadores"
      },
      {
        "name": "Hiena Gigante",
        "count": [
          1,
          2
        ],
        "rol": "Rastreadores montados"
      }
    ],
    "narrativa": "Una razzia coordinada: el jefe gnoll actúa como cerebro mientras los ogros sirven de arietes para romper formaciones. Las hienas rodean los flancos y cortan la retirada.",
    "tacticas": "Los ogros cargan en línea recta. Los gnolls y hienas flanquean. El jefe activa Aullido de Matanza cuando los ogros ya han absorbido el primer turno de daño del grupo."
  },
  {
    "id": "bandidos_emboscada",
    "nombre": "Emboscada en el Camino",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "exterior",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Jefe de la banda"
      },
      {
        "name": "Bandido",
        "count": [
          4,
          6
        ],
        "rol": "Malhechores"
      },
      {
        "name": "Explorador",
        "count": [
          1,
          2
        ],
        "rol": "Exploradores adelantados"
      }
    ],
    "narrativa": "Una banda de bandidos ha tendido una emboscada en el camino. Los exploradores señalizaron la llegada del grupo; ahora el capitán coordina el ataque desde las sombras.",
    "tacticas": "Los exploradores abren el combate con sus arcos desde posiciones elevadas. Los bandidos flanquean. El capitán usa Parry para sobrevivir al frente y ordena retirada táctica si caen más de la mitad."
  },
  {
    "id": "mercenarios_contrato",
    "nombre": "Contrato de Sangre",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "ciudad",
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Líder Mercenario",
        "count": [
          1,
          1
        ],
        "rol": "Comandante contratado"
      },
      {
        "name": "Mercenario",
        "count": [
          3,
          5
        ],
        "rol": "Soldados de fortuna"
      },
      {
        "name": "Asesino",
        "count": [
          1,
          1
        ],
        "rol": "Especialista contratado"
      }
    ],
    "narrativa": "Un cliente misterioso ha contratado a este grupo de mercenarios con una misión específica: eliminar al grupo. El asesino espera entre las sombras mientras los mercenarios atraen la atención.",
    "tacticas": "El asesino se oculta (Sigilo +9) y espera hasta la ronda 2 para atacar por sorpresa con Ataque en Astucia. El líder usa Maniobra de Batalla para que un mercenario ataque como reacción. Los mercenarios priorizan aislar a un PJ del grupo."
  },
  {
    "id": "guardia_ciudad",
    "nombre": "La Guardia de la Ciudad",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "ciudad",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Sargento",
        "count": [
          1,
          1
        ],
        "rol": "Oficial de la guardia"
      },
      {
        "name": "Soldado",
        "count": [
          3,
          5
        ],
        "rol": "Guardias de la ciudad"
      },
      {
        "name": "Guardia",
        "count": [
          2,
          4
        ],
        "rol": "Reclutas"
      }
    ],
    "narrativa": "La guardia de la ciudad ha recibido órdenes de detener o eliminar al grupo. El sargento mantiene la moral alta y los soldados se mueven en formación cerrada, inmovibles.",
    "tacticas": "Los soldados y guardias forman un bloque compacto activando Formación Cerrada. El sargento usa Espíritu de Mando para evitar que cedan ante efectos de miedo. Objetivo: aprehender, no matar."
  },
  {
    "id": "ejercito_hobgoblin_pnj",
    "nombre": "La Conquista",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "exterior",
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Capitán Hobgoblin",
        "count": [
          1,
          1
        ],
        "rol": "General de campaña"
      },
      {
        "name": "Hobgoblin",
        "count": [
          3,
          5
        ],
        "rol": "Infantería"
      },
      {
        "name": "Sargento",
        "count": [
          1,
          1
        ],
        "rol": "Tránsfuga humano"
      },
      {
        "name": "Soldado",
        "count": [
          2,
          3
        ],
        "rol": "Colaboradores humanos"
      }
    ],
    "narrativa": "Un capitán hobgoblin lidera un ejército mixto. Soldados humanos traidores sirven junto a la infantería goblinoide, unificados por dinero o terror. Una fuerza de conquista bien entrenada.",
    "tacticas": "Los soldados y hobgoblins forman líneas alternas maximizando Ventaja Marcial y Formación Cerrada. El sargento humano y el capitán hobgoblin se coordinan para concentrar fuego en un PJ a la vez."
  },
  {
    "id": "bandidos_mazmorra",
    "nombre": "Los Señores de la Mazmorra",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Jefe de Bandidos",
        "count": [
          1,
          1
        ],
        "rol": "Señor del territorio"
      },
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Lugarteniente"
      },
      {
        "name": "Bandido",
        "count": [
          3,
          5
        ],
        "rol": "Secuaces"
      }
    ],
    "narrativa": "Una banda organizada controla una mazmorra o barrio urbano como su territorio. El jefe y su lugarteniente han convertido este lugar en una fortaleza criminal. No esperan que nadie entre.",
    "tacticas": "El jefe activa Coordinación Criminal para todo el grupo. El capitán usa Parry para proteger al jefe. Los bandidos flanquean usando los pasillos que conocen perfectamente."
  },
  {
    "id": "asesino_sombras",
    "nombre": "El Contrato Silencioso",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Asesino",
        "count": [
          1,
          2
        ],
        "rol": "Cazadores de élite"
      },
      {
        "name": "Mago Iniciado",
        "count": [
          1,
          1
        ],
        "rol": "Soporte arcano"
      },
      {
        "name": "Explorador",
        "count": [
          1,
          2
        ],
        "rol": "Rastreadores"
      }
    ],
    "narrativa": "Un gremio de asesinos ha aceptado el contrato. Los exploradores han rastreado al grupo durante días. El mago proporciona cobertura arcana mientras los asesinos aguardan el momento perfecto.",
    "tacticas": "Los exploradores hostiagan con arcos para forzar al grupo a cubrirse. El mago usa Invisibilidad en un asesino. Los asesinos atacan por sorpresa con todo el daño de Ataque en Astucia al personaje más poderoso."
  },
  {
    "id": "caballeros_guardia",
    "nombre": "La Orden Caída",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "ciudad",
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Caballero",
        "count": [
          2,
          3
        ],
        "rol": "Paladines corruptos"
      },
      {
        "name": "Sacerdote",
        "count": [
          1,
          1
        ],
        "rol": "Clérigo de la orden"
      },
      {
        "name": "Soldado",
        "count": [
          2,
          3
        ],
        "rol": "Escuderos"
      }
    ],
    "narrativa": "Una orden de caballería ha caído en la corrupción. Sus caballeros siguen el código exteriormente pero sirven a oscuros patrones. El sacerdote que los acompaña mantiene sus mentes cerradas a la duda.",
    "tacticas": "El sacerdote lanza Silencio para anular a lanzadores enemigos y usa curación en caballeros heridos. Los caballeros usan Proteger Aliado para absorber daño entre ellos. Los escuderos flanquean."
  },
  {
    "id": "mercenarios_monstruos",
    "nombre": "El Trabajo Sucio",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Líder Mercenario",
        "count": [
          1,
          1
        ],
        "rol": "Comandante"
      },
      {
        "name": "Mercenario",
        "count": [
          2,
          3
        ],
        "rol": "Soldados"
      },
      {
        "name": "Ogro",
        "count": [
          1,
          2
        ],
        "rol": "Músculo alquilado"
      },
      {
        "name": "Bugbear",
        "count": [
          1,
          2
        ],
        "rol": "Especialistas en sigilo"
      }
    ],
    "narrativa": "Un líder mercenario ha montado un equipo mixto para trabajos que requieren fuerza bruta y discreción. Los bugbears infiltran, los ogros destruyen, los mercenarios limpian.",
    "tacticas": "Los bugbears abren con emboscada (Sigilo +6). Los ogros cargan inmediatamente. Los mercenarios con Combatiente experimentado atacan a quienes ya combaten con ogros. El líder usa Maniobra de Batalla liberalmente."
  },
  {
    "id": "arpias_nido",
    "nombre": "El Nido de Cantos",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Arpía Lider",
        "count": [
          1,
          1
        ],
        "rol": "Reina del nido"
      },
      {
        "name": "Arpía",
        "count": [
          2,
          4
        ],
        "rol": "Cazadoras del nido"
      }
    ],
    "narrativa": "Una arpía líder preside un nido de cazadoras. Sus cantos se superponen en una sinfonía perturbadora que arrastra a las víctimas hacia el nido involuntariamente.",
    "tacticas": "La líder activa su Canto Maestro en ronda 1 (CD 13, afecta a hasta 3 objetivos). Las arpías se encargan de las víctimas encantadas. Las no encantadas son hostigadas con garras desde el aire."
  },
  {
    "id": "grifos_manada",
    "nombre": "Señores del Viento",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Grifo",
        "count": [
          2,
          3
        ],
        "rol": "Cazadores aéreos"
      },
      {
        "name": "Hipogrifo",
        "count": [
          1,
          2
        ],
        "rol": "Corredores de flanqueo"
      }
    ],
    "narrativa": "Una manada mixta de grifos e hipogrifos defiende su territorio de caza. Los grifos atacan frontalmente mientras los hipogrifos trabajan los flancos a gran velocidad.",
    "tacticas": "Los hipogrifos usan su velocidad (60 pies de vuelo) para flanquear y distraer. Los grifos con sus Sentidos Agudos no pueden ser sorprendidos. Ataques en picado desde altura."
  },
  {
    "id": "golem_guardia",
    "nombre": "El Guardián de Piedra",
    "minCR": 8,
    "maxCR": 11,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Golem de Piedra",
        "count": [
          1,
          1
        ],
        "rol": "Guardián indestructible"
      },
      {
        "name": "Mago Iniciado",
        "count": [
          1,
          2
        ],
        "rol": "Creador del gólem"
      },
      {
        "name": "Guardia",
        "count": [
          2,
          4
        ],
        "rol": "Guardia convencional"
      }
    ],
    "narrativa": "Un mago ha creado un gólem de piedra para proteger sus aposentos. Los guardias convencionales cubren los flancos mientras el gólem forma una barrera irrompible en el corredor principal.",
    "tacticas": "El gólem se coloca en el corredor bloqueando el paso. Los magos lanzan Invisibilidad y atacan con conjuros desde los flancos. El gólem usa Retardar en grupos de PJs (CD 17)."
  },
  {
    "id": "sombras_mazmorras",
    "nombre": "El Corredor Oscuro",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Espectro",
        "count": [
          1,
          2
        ],
        "rol": "Drenador de fuerza vital"
      },
      {
        "name": "Sombra",
        "count": [
          3,
          5
        ],
        "rol": "Ladrones de fuerza"
      }
    ],
    "narrativa": "Las sombras y espectros de esta mazmorra forman colonias de no-muertos incorpóreos. Apagan las antorchas y atacan en la oscuridad absoluta, drenando fuerza vital con cada toque.",
    "tacticas": "Empiezan apagando fuentes de luz (acción con sus formas incorpóreas). En oscuridad pueden esconderse. Las sombras drenan FUE (-1d4 por golpe). Los espectros apuntan al HP máx."
  },
  {
    "id": "cocatriz_nido",
    "nombre": "El Jardín Petrificado",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Cockatriz (Rey)",
        "count": [
          1,
          1
        ],
        "rol": "Rey del nido"
      },
      {
        "name": "Cocatriz",
        "count": [
          3,
          5
        ],
        "rol": "Nido de cocatrices"
      }
    ],
    "narrativa": "Un nido de cocatrices guarda su territorio con ferocidad. Sus estatuas de víctimas anteriores decoran el perímetro como advertencia. El rey-cocatriz dirige el ataque con su canto de alerta.",
    "tacticas": "El rey usa Canto de Alerta: las cocatrices no pueden ser sorprendidas. Atacan en grupo concentrando mordiscos en un solo objetivo para petrificarlo rápidamente antes de pasar al siguiente."
  },
  {
    "id": "arpias_bandidos",
    "nombre": "El Culto del Canto",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "exterior",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Arpía Lider",
        "count": [
          1,
          1
        ],
        "rol": "Sacerdotisa del culto"
      },
      {
        "name": "Bandido",
        "count": [
          3,
          4
        ],
        "rol": "Cultistas encantados"
      },
      {
        "name": "Arpía",
        "count": [
          1,
          2
        ],
        "rol": "Servidoras aladas"
      }
    ],
    "narrativa": "Una arpía líder ha encantado a bandidos humanos convirtiéndolos en culto devotos. Los bandidos creen servir a una diosa; en realidad son escudos de carne para su ama.",
    "tacticas": "La líder usa Canto Maestro en ronda 1 para intentar encantar a PJs del grupo, convirtiéndolos en aliados temporales. Los bandidos ya encantados permanentemente protegen a la arpía."
  },
  {
    "id": "mercenarios_grifos",
    "nombre": "La Compañía del Grifo de Plata",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "exterior",
      "bosque"
    ],
    "roles": [
      {
        "name": "Líder Mercenario",
        "count": [
          1,
          1
        ],
        "rol": "Comandante de la compañía"
      },
      {
        "name": "Grifo",
        "count": [
          1,
          2
        ],
        "rol": "Monturas de combate"
      },
      {
        "name": "Explorador",
        "count": [
          2,
          3
        ],
        "rol": "Caballeros exploradores"
      }
    ],
    "narrativa": "Una compañía mercenaria de élite usa grifos como monturas de combate. Sus exploradores rastrean objetivos mientras el líder coordina ataques aéreos y terrestres simultáneos.",
    "tacticas": "Los grifos atacan desde el aire en ronda 1 mientras los exploradores abren con arcos. El líder con Maniobra de Batalla coordina ataques tierra-aire. Los grifos intentan aprehender a un PJ y elevarlo."
  },
  {
    "id": "soldados_no_muertos",
    "nombre": "El Ejército Perdido",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "exterior",
      "mazmorra",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          1
        ],
        "rol": "General no-muerto"
      },
      {
        "name": "Esqueleto",
        "count": [
          4,
          6
        ],
        "rol": "Arqueros eternos"
      },
      {
        "name": "Zombi",
        "count": [
          3,
          5
        ],
        "rol": "Infantería muerta"
      },
      {
        "name": "Sombra",
        "count": [
          1,
          2
        ],
        "rol": "Exploradores oscuros"
      }
    ],
    "narrativa": "Un antiguo ejército levantado por un látigo. Los esqueletos conservan su disciplina militar en la muerte. Las sombras se adelantan para localizar y debilitar a los enemigos antes del choque.",
    "tacticas": "Las sombras van primero en la oscuridad drenando FUE. Los esqueletos cubren con arcos la línea de avance. Los zombis absorben daño con Tenacidad No-muerta. El látigo usa Drenaje de Vida desde la retaguardia."
  },
  {
    "id": "caballero_asesino",
    "nombre": "El Duelo de Honor Falso",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "ciudad",
      "exterior"
    ],
    "roles": [
      {
        "name": "Caballero",
        "count": [
          1,
          2
        ],
        "rol": "Duelistas de la orden"
      },
      {
        "name": "Asesino",
        "count": [
          1,
          1
        ],
        "rol": "Seguro contratado"
      },
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Organizador del engaño"
      }
    ],
    "narrativa": "Un aparente duelo de honor es una trampa. Los caballeros desafían al grupo frontalmente mientras el asesino espera oculto. El capitán bandido organiza la emboscada desde las sombras.",
    "tacticas": "Los caballeros usan Proteger Aliado entre ellos y absorben el daño frontal. El asesino ataca en ronda 2 desde su posición oculta. El capitán usa Parry para aguantar más tiempo."
  },
  {
    "id": "sacerdote_guardia_corrupto",
    "nombre": "El Templo Corrompido",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Sacerdote",
        "count": [
          1,
          1
        ],
        "rol": "Sumo Sacerdote corrompido"
      },
      {
        "name": "Caballero",
        "count": [
          1,
          2
        ],
        "rol": "Paladines del templo"
      },
      {
        "name": "Guardia",
        "count": [
          3,
          4
        ],
        "rol": "Guardias del templo"
      }
    ],
    "narrativa": "Un sacerdote ha corrompido un templo sagrado sirviendo a oscuras deidades. Sus caballeros y guardias siguen sus órdenes ciegamente, convencidos de que sirven al bien.",
    "tacticas": "El sacerdote lanza Silencio sobre el grupo para anular conjuros y usa curación en sus aliados. Los caballeros forman barrera usando Proteger Aliado. Los guardias flanquean con lanzas."
  },
  {
    "id": "raptores_caza",
    "nombre": "La Manada de Raptores",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Velociraptor",
        "count": [
          4,
          8
        ],
        "rol": "Manada cazadora"
      }
    ],
    "narrativa": "Una manada de velociraptores que caza en perfecta coordinación. Se comunican con chirridos y rodean a sus presas antes de atacar desde todos los ángulos a la vez.",
    "tacticas": "Los raptores se dividen en dos grupos y flanquean. Con Tácticas de Manada tienen ventaja en todos los ataques si hay un aliado adyacente. Su Garra derriba: objetivo derribado recibe ataques con ventaja de toda la manada el siguiente turno."
  },
  {
    "id": "pteranodones_vuelo",
    "nombre": "Señores del Cielo Prehistórico",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Pteranodon",
        "count": [
          3,
          5
        ],
        "rol": "Cazadores aéreos"
      },
      {
        "name": "Velociraptor",
        "count": [
          2,
          3
        ],
        "rol": "Manada terrestre"
      }
    ],
    "narrativa": "Pteranodones y velociraptores de un mismo territorio cazan juntos por instinto. Los voladores acosan desde el aire mientras los terrestres cortan la huida.",
    "tacticas": "Los pteranodones abren con vuelo en picado (+1d10 daño extra si vuelan 30+ pies). Los raptores bloquean retiradas. Los pteranodones atacan a los PJs que intenten alejarse de los raptores."
  },
  {
    "id": "alosaurios_manada",
    "nombre": "Depredadores del Valle",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Alosaurio",
        "count": [
          2,
          3
        ],
        "rol": "Depredadores alfa"
      },
      {
        "name": "Velociraptor",
        "count": [
          3,
          4
        ],
        "rol": "Jauría de apoyo"
      }
    ],
    "narrativa": "Los alosaurios marcan el territorio y los velociraptores siguen su rastro de caza como carroñeros oportunistas que aprovechan el caos. Una combinación peligrosa de velocidad y fuerza.",
    "tacticas": "Los alosaurios cargan a 60 pies (Depredador Veloz: derriba en TS FUE CD 13). Los raptores rodean a los objetivos derribados atacando con ventaja."
  },
  {
    "id": "plesiosaurio_pantano",
    "nombre": "El Horror del Lago",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Plesiosaurio",
        "count": [
          1,
          2
        ],
        "rol": "Depredador acuático"
      },
      {
        "name": "Quetzalcóatlo",
        "count": [
          1,
          2
        ],
        "rol": "Vigilante aéreo"
      }
    ],
    "narrativa": "Un plesiosaurio domina las aguas de un lago o río mientras quetzalcóatlos patrullan el aire encima. Juntos controlan todas las alturas: agua, tierra y cielo.",
    "tacticas": "El plesiosaurio aprehende a cualquier PJ que entre al agua (escapar CD 14 + 17 daño/turno). Los quetzalcóatlos atacan en vuelo rasante a quien intente ayudar desde la orilla."
  },
  {
    "id": "triceratops_manada",
    "nombre": "La Gran Manada",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Triceratops",
        "count": [
          1,
          2
        ],
        "rol": "Jefes de manada"
      },
      {
        "name": "Ankilosaurio",
        "count": [
          1,
          1
        ],
        "rol": "Guardián de retaguardia"
      },
      {
        "name": "Velociraptor",
        "count": [
          2,
          4
        ],
        "rol": "Exploradores"
      }
    ],
    "narrativa": "Una manada de grandes dinosaurios con su propia jerarquía. El triceratops lidera el ataque frontal, el ankilosaurio defiende flancos y los raptores hostiagan los bordes.",
    "tacticas": "El triceratops carga en línea recta (Carga Devastadora: +4d6 + pisotón bonus). El ankilosaurio usa su Cola como reacción contra quienes se acerquen. Los raptores flanquean a los que huyen."
  },
  {
    "id": "trex_cazador",
    "nombre": "El Rey de los Lagartos",
    "minCR": 7,
    "maxCR": 9,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Tiranosaurio Rex",
        "count": [
          1,
          1
        ],
        "rol": "Depredador ápex"
      },
      {
        "name": "Alosaurio",
        "count": [
          1,
          2
        ],
        "rol": "Subordinados"
      }
    ],
    "narrativa": "Un tiranosaurio rex domina su territorio. Los alosaurios le siguen a distancia para comerse sus sobras, pero cuando hay presa en abundancia atacan juntos.",
    "tacticas": "El T-Rex activa Terror Ancestral al inicio (TS SAB CD 13 o asustado). Los alosaurios flanquean mientras el grupo está asustado. El T-Rex usa Mordisco en el PJ con menos HP intentando tragarlo entero."
  },
  {
    "id": "dinos_todo_terreno",
    "nombre": "El Valle Olvidado",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Quetzalcóatlo",
        "count": [
          2,
          3
        ],
        "rol": "Atacantes aéreos"
      },
      {
        "name": "Plesiosaurio",
        "count": [
          1,
          1
        ],
        "rol": "Emboscador acuático"
      },
      {
        "name": "Alosaurio",
        "count": [
          1,
          2
        ],
        "rol": "Depredadores terrestres"
      }
    ],
    "narrativa": "Un ecosistema prehistórico completo en un valle aislado. Los dinosaurios defienden su territorio de forma coordinada cubriendo tierra, agua y cielo sin que haya ningún ángulo seguro.",
    "tacticas": "Los quetzalcóatlos abren atacando a los PJs más alejados. El plesiosaurio emerge del agua si hay río/lago. Los alosaurios cortan la retirada terrestre. Sin escapatoria vertical ni horizontal."
  },
  {
    "id": "flagelador_esclavos",
    "nombre": "El Colectivo de la Mente",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Flagelador Mental",
        "count": [
          1,
          2
        ],
        "rol": "Maestro psiónico"
      },
      {
        "name": "Veterano de Guerra",
        "count": [
          2,
          3
        ],
        "rol": "Esclavos mentales"
      },
      {
        "name": "Ghoul",
        "count": [
          2,
          3
        ],
        "rol": "Mascotas degeneradas"
      }
    ],
    "narrativa": "Un flagelador mental ha esclavizado mentalmente a veteranos humanos que actúan como sus guardias. Los ghouls son degenerados cuyas mentes devoró parcialmente, dejándolos como bestias instintivas.",
    "tacticas": "El flagelador usa Blast Psíquico en ronda 1 para aturdir al máximo de PJs posible. Los veteranos esclavizados atacan sin miedo (están bajo control mental). El flagelador usa Extraer Cerebro en cualquier PJ aturdido."
  },
  {
    "id": "flagelador_aberraciones",
    "nombre": "La Colonia Subterránea",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Flagelador Mental",
        "count": [
          1,
          2
        ],
        "rol": "Señor de la colonia"
      },
      {
        "name": "Aboleth",
        "count": [
          1,
          1
        ],
        "rol": "Mente ancestral"
      },
      {
        "name": "Chuul",
        "count": [
          1,
          2
        ],
        "rol": "Guardia controlada"
      }
    ],
    "narrativa": "Una alianza antinatural entre un flagelador mental y un aboleth. Comparten víctimas: el aboleth esclaviza los cuerpos y el flagelador devora las mentes. Los chuules son los primeros esclavizados.",
    "tacticas": "El aboleth usa Esclavizar en ronda 1 (CD 14). El flagelador usa Blast Psíquico. Los chuules paralizan en el agua. El aboleth y flagelador nunca atacan en melé si pueden evitarlo."
  },
  {
    "id": "barbaro_tribu",
    "nombre": "Los Hijos del Yermo",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Bárbaro Tribal",
        "count": [
          1,
          1
        ],
        "rol": "Campeón de la tribu"
      },
      {
        "name": "Jefe Orco",
        "count": [
          1,
          1
        ],
        "rol": "Jefe aliado"
      },
      {
        "name": "Orco",
        "count": [
          2,
          4
        ],
        "rol": "Guerreros tribales"
      }
    ],
    "narrativa": "Una tribu salvaje con un bárbaro como campeón. El bárbaro entra en furia y lidera la carga mientras los orcos atacan desde los flancos. Una fuerza bruta imposible de intimidar.",
    "tacticas": "El bárbaro entra en furia en ronda 1 (resist. física + bonificador daño). El jefe usa Agresivo para llegar inmediatamente al cuerpo a cuerpo. Con el bárbaro en furia: el grupo necesita magia o superar su resistencia."
  },
  {
    "id": "nigromante_ejercito",
    "nombre": "El Señor de los Muertos Menores",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "ciudad",
      "exterior"
    ],
    "roles": [
      {
        "name": "Nigromante",
        "count": [
          1,
          1
        ],
        "rol": "Maestro nigromante"
      },
      {
        "name": "Zombi",
        "count": [
          3,
          5
        ],
        "rol": "Ejército inicial"
      },
      {
        "name": "Esqueleto",
        "count": [
          2,
          4
        ],
        "rol": "Arqueros eternos"
      }
    ],
    "narrativa": "Un nigromante que levanta su ejército durante el propio combate. Cada cadáver que cae en el campo de batalla es un potencial refuerzo para sus filas.",
    "tacticas": "El nigromante usa Levantar en Combate (acción bonus) para reanimar cadáveres caídos cada turno. Sus no-muertos con +2 a ataques y CA (Señor de los Muertos) son más resistentes. Animar Muertos levanta 3 más por conjuro."
  },
  {
    "id": "antipaladin_caballeros",
    "nombre": "La Orden del Tormento",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "ciudad",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Antipaladín",
        "count": [
          1,
          1
        ],
        "rol": "Señor oscuro"
      },
      {
        "name": "Caballero",
        "count": [
          1,
          2
        ],
        "rol": "Caballeros corrompidos"
      },
      {
        "name": "Capitán Hobgoblin",
        "count": [
          1,
          1
        ],
        "rol": "Comandante militar"
      }
    ],
    "narrativa": "Un antipaladín lidera una orden de caballeros caídos respaldados por la disciplina táctica de un capitán hobgoblin. Fe oscura, acero y estrategia militar fusionados en una sola fuerza.",
    "tacticas": "El antipaladín activa Aura de Miedo (TS SAB CD 15) y Aura de Odio (+4 daño a todos los aliados). El capitán maximiza la Ventaja Marcial. El antipaladín usa Smite Oscuro en el PJ con más HP."
  },
  {
    "id": "nigromante_bandidos",
    "nombre": "La Banda Maldita",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "ciudad",
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Nigromante",
        "count": [
          1,
          1
        ],
        "rol": "Líder arcano"
      },
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Brazo ejecutor"
      },
      {
        "name": "Bandido",
        "count": [
          3,
          5
        ],
        "rol": "Secuaces"
      },
      {
        "name": "Zombi",
        "count": [
          2,
          3
        ],
        "rol": "Muertos útiles"
      }
    ],
    "narrativa": "Un nigromante ha contratado a una banda de bandidos como guardia viviente, complementada con los cadáveres de sus víctimas anteriores. Los bandidos están en nómina; los zombis no piden paga.",
    "tacticas": "Los zombis forman escudo frontal. Los bandidos flanquean. El capitán usa Parry para aguantar más. El nigromante lanza Bola de Fuego si el grupo se agrupa, luego reanima los caídos como zombis con acción bonus."
  },
  {
    "id": "perytons_manada",
    "nombre": "Sombras del Cielo",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Peryton",
        "count": [
          2,
          4
        ],
        "rol": "Cazadores de sombras"
      },
      {
        "name": "Arpía",
        "count": [
          1,
          2
        ],
        "rol": "Cantoras de flanqueo"
      }
    ],
    "narrativa": "Perytons y arpías comparten el mismo cielo. Las arpías encantan a las víctimas para que no escapen mientras los perytons caen en picado desde las alturas con sus sombras humanas.",
    "tacticas": "Las arpías cantan primero para encantar (CD 11). Los perytons ejecutan Buceo Mortal (+2d8 si caen 20+ pies) sobre encantados. La Sombra de Humano distrae a los que aún no estén encantados."
  },
  {
    "id": "serpientes_pantano",
    "nombre": "El Nido de Serpientes",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "pantano",
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Serpiente Gigante Constrictora",
        "count": [
          1,
          2
        ],
        "rol": "Constrictoras mayores"
      },
      {
        "name": "Plesiosaurio",
        "count": [
          1,
          1
        ],
        "rol": "Depredador acuático"
      },
      {
        "name": "Chuul",
        "count": [
          1,
          2
        ],
        "rol": "Guardianes del pantano"
      }
    ],
    "narrativa": "El pantano más peligroso de la región. Serpientes constrictoras en las orillas, chuules bajo el agua y un plesiosaurio como señor de las profundidades. Cada punto de la geografía es una trampa.",
    "tacticas": "Los chuules emergen y paralizan a quien entre al agua. Las serpientes aprisionan a quien intente ayudar. El plesiosaurio aprehende al objetivo más aislado."
  },
  {
    "id": "enjambres_mazmorra",
    "nombre": "Las Paredes que se Mueven",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Enjambre de Ratas",
        "count": [
          3,
          5
        ],
        "rol": "Enjambres hambrientos"
      },
      {
        "name": "Ghoul",
        "count": [
          2,
          3
        ],
        "rol": "Carroñeros no-muertos"
      },
      {
        "name": "Sombra",
        "count": [
          1,
          2
        ],
        "rol": "Oscuridad consumidora"
      }
    ],
    "narrativa": "Una mazmorra infestada de ratas que convive con ghouls y sombras. Las ratas se sienten atraídas por los no-muertos y juntos forman un ecosistema de horror que enferma, paraliza y drena.",
    "tacticas": "Las sombras apagan las antorchas primero. Los enjambres llenan el espacio de los PJs (desventaja en ataques que no sean contra el enjambre). Los ghouls rematan con parálisis a los debilitados."
  },
  {
    "id": "galeb_emboscada",
    "nombre": "El Paso de las Piedras Vivas",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Galeb Duhr",
        "count": [
          1,
          2
        ],
        "rol": "Guardianes de piedra"
      },
      {
        "name": "Golem de Piedra",
        "count": [
          1,
          1
        ],
        "rol": "Coloso pétreo"
      },
      {
        "name": "Gigante de Piedra",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la montaña"
      }
    ],
    "narrativa": "Un paso de montaña custodiado por seres de piedra. Los galeb duhr parecen rocas hasta que el grupo está en medio. El gólem bloquea la salida. El gigante observa desde arriba.",
    "tacticas": "Los galeb duhr activan Falsa Apariencia: nadie los detecta hasta que atacan (PP CD 20). Al revelar: animan 2 rocas adicionales cada uno. El gólem bloquea el paso. El gigante lanza rocas desde posición elevada."
  },
  {
    "id": "momias_templo",
    "nombre": "El Templo Maldito",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Momia",
        "count": [
          2,
          3
        ],
        "rol": "Guardias del templo"
      },
      {
        "name": "Esqueleto",
        "count": [
          3,
          4
        ],
        "rol": "Sacerdotes muertos"
      },
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          1
        ],
        "rol": "Sumo sacerdote no-muerto"
      }
    ],
    "narrativa": "Un templo antiguo guardado por sus propios sacerdotes muertos. Las momias llevan siglos protegiendo las cámaras sagradas. Su maldición de putrefacción ha matado a más saqueadores que sus golpes.",
    "tacticas": "Las momias abren con Maldición de Momia desde el primer turno: HP máx -10/turno si fallan el TS. Los esqueletos hostiagan con flechas. El látigo usa Drenaje de Vida desde la retaguardia."
  },
  {
    "id": "lizardfolk_pantano",
    "nombre": "La Tribu del Pantano",
    "minCR": 3,
    "maxCR": 6,
    "entornos": [
      "pantano",
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Rey Lagarto",
        "count": [
          1,
          1
        ],
        "rol": "Rey tribal"
      },
      {
        "name": "Chamán Lagarto",
        "count": [
          1,
          1
        ],
        "rol": "Oráculo del clan"
      },
      {
        "name": "Hombre Lagarto",
        "count": [
          3,
          5
        ],
        "rol": "Guerreros del clan"
      }
    ],
    "narrativa": "Una tribu de hombres lagarto defiende su pantano sagrado. El rey lidera el ataque cuerpo a cuerpo mientras el chamán invoca los espíritus del pantano. No negocian; solo atacan a quien entre en su territorio.",
    "tacticas": "El chamán lanza Llamar Relámpago desde el agua y usa Curar Heridas en el rey. Los guerreros flanquean usando Tácticas de Pantano (el agua les da ventaja). El rey usa Fauces Poderosas para atacar dos veces al matar."
  },
  {
    "id": "lizardfolk_sahuagin",
    "nombre": "El Pacto del Agua Oscura",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Barón Sahuagin",
        "count": [
          1,
          1
        ],
        "rol": "Señor del agua"
      },
      {
        "name": "Sahuagin",
        "count": [
          3,
          5
        ],
        "rol": "Guerreros acuáticos"
      },
      {
        "name": "Hombre Lagarto",
        "count": [
          2,
          3
        ],
        "rol": "Aliados de la orilla"
      }
    ],
    "narrativa": "Un barón sahuagin ha forjado una alianza con hombres lagarto de la orilla. Los sahuagin controlan el agua, los lagartos la tierra. Juntos dominan todo el territorio húmedo.",
    "tacticas": "Los sahuagin emergen del agua activando Frenesí de Sangre contra cualquier objetivo herido. Los lagartos bloquean la retirada en tierra. El barón usa Dominar Bestia Acuática para controlar cualquier montura o familiar del grupo."
  },
  {
    "id": "sahuagin_emboscada",
    "nombre": "El Asalto desde las Profundidades",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Barón Sahuagin",
        "count": [
          1,
          1
        ],
        "rol": "Comandante de la razzia"
      },
      {
        "name": "Sahuagin",
        "count": [
          4,
          7
        ],
        "rol": "Guerreros del mar"
      },
      {
        "name": "Plesiosaurio",
        "count": [
          1,
          1
        ],
        "rol": "Bestia de guerra acuática"
      }
    ],
    "narrativa": "Una razzia sahuagin emerge del agua con su bestia de guerra. El plesiosaurio arrastra a víctimas bajo el agua mientras los guerreros masacran todo lo que queda en la orilla.",
    "tacticas": "El plesiosaurio aprehende al objetivo más pesadamente armado (difícil de escapar con armadura completa). Los sahuagin con Frenesí de Sangre atacan a objetivos heridos por el plesiosaurio. El barón coordina desde el agua."
  },
  {
    "id": "trogloditas_cueva",
    "nombre": "Las Cavernas Pestilentes",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Jefe Orco",
        "count": [
          1,
          1
        ],
        "rol": "Campeón dominante (aliado)"
      },
      {
        "name": "Troglodita",
        "count": [
          5,
          8
        ],
        "rol": "Defensores de la cueva"
      },
      {
        "name": "Enjambre de Ratas",
        "count": [
          1,
          2
        ],
        "rol": "Plagas de la cueva"
      }
    ],
    "narrativa": "Los trogloditas de esta cueva han sometido a un orco como campeón-mascota. Su hedor es tan intenso que las ratas se niegan a acercarse al núcleo de la cueva. El orco lucha para mantener su posición dominante.",
    "tacticas": "El hedor de los trogloditas (CD 12 CON o envenenado) aplica desventaja en ataques de los PJs desde ronda 1. Los enjambres llenan los pasillos. El orco carga primero para absorber daño."
  },
  {
    "id": "doppelgangers_trampa",
    "nombre": "Los Aliados que no Son",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Doppelganger",
        "count": [
          2,
          3
        ],
        "rol": "Impostores"
      },
      {
        "name": "Asesino",
        "count": [
          1,
          1
        ],
        "rol": "El organizador real"
      },
      {
        "name": "Mercenario",
        "count": [
          2,
          3
        ],
        "rol": "Guardias legítimos"
      }
    ],
    "narrativa": "Los doppelgangers se han infiltrado haciéndose pasar por figuras de confianza del grupo: un aliado, un informante, un comerciante. Cuando atacan, lo hacen desde dentro. El asesino espera que el caos los haga irreconocibles.",
    "tacticas": "Los doppelgangers revelan su forma en ronda 2. Con Lectura de Mente ya saben qué aliado suplantar mejor. El asesino activa Ataque en Astucia desde las sombras cuando el grupo está confundido. Los mercenarios guardan salidas."
  },
  {
    "id": "doppelgangers_guarida",
    "nombre": "La Guarida de los Sin Rostro",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Doppelganger",
        "count": [
          3,
          5
        ],
        "rol": "Colonia de impostores"
      },
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Humano que los dirige"
      },
      {
        "name": "Fanático Cultista",
        "count": [
          1,
          2
        ],
        "rol": "Defensores fanáticos"
      }
    ],
    "narrativa": "Una colonia de doppelgangers dirigida por un humano que los usa como herramienta. Cada uno adopta la forma de alguien que el grupo conoce. El capitán los coordina mientras los fanáticos dan su vida por protegerlos.",
    "tacticas": "Cada doppelganger adopta la forma de un PJ diferente (Lectura de Mente para saber nombres). El caos visual hace que el grupo pueda atacarse entre sí. Los fanáticos atacan a quien intente disparar a distancia para no aclarar la confusión."
  },
  {
    "id": "mephits_volcan",
    "nombre": "La Cámara del Volcán",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "mazmorra",
      "infernal"
    ],
    "roles": [
      {
        "name": "Mephit de Magma",
        "count": [
          3,
          5
        ],
        "rol": "Centinelas ardientes"
      },
      {
        "name": "Mephit de Humo",
        "count": [
          2,
          4
        ],
        "rol": "Exploradores oscuros"
      },
      {
        "name": "Elemental de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "Guardián principal"
      }
    ],
    "narrativa": "Una cámara volcánica habitada por mephits que sirven a un elemental de fuego. Los mephits de humo llenan la sala de humo opaco mientras los de magma aguardan a que los PJs caminen entre ellos.",
    "tacticas": "Los mephits de humo activan Nube de Humo en ronda 1 (oscurecidos completamente). Los de magma atacan desde el humo (ventaja si los PJs no pueden verlos). El elemental de fuego entra en ronda 2 desde el calor central."
  },
  {
    "id": "pesadillas_jinetes",
    "nombre": "La Cacería Nocturna",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "exterior",
      "infernal",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Pesadilla",
        "count": [
          2,
          3
        ],
        "rol": "Monturas infernales"
      },
      {
        "name": "Antipaladín",
        "count": [
          1,
          1
        ],
        "rol": "Jinete oscuro"
      },
      {
        "name": "Veterano de Guerra",
        "count": [
          1,
          2
        ],
        "rol": "Escuderos caídos"
      }
    ],
    "narrativa": "Un antipaladín y sus escuderos corruptos montan pesadillas ardientes en una cacería nocturna. Sus monturas atraviesan el plano etéreo para flanquear a sus presas desde ángulos imposibles.",
    "tacticas": "Las pesadillas usan Paso Etéreo para reaparecer detrás del grupo en ronda 2. El antipaladín usa Smite Oscuro desde la silla al mayor objetivo. Las Cascos Ígneas del las pesadillas dañan a quien intente derribarlas en melé."
  },
  {
    "id": "yuan_ti_ejercito",
    "nombre": "El Ejército de la Serpiente",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "roles": [
      {
        "name": "Yuan-ti Malison",
        "count": [
          2,
          3
        ],
        "rol": "Guerreros medios"
      },
      {
        "name": "Yuan-ti Sangre Pura",
        "count": [
          3,
          4
        ],
        "rol": "Infiltradores"
      },
      {
        "name": "Chamán Lagarto",
        "count": [
          1,
          1
        ],
        "rol": "Aliado esclavizado"
      }
    ],
    "narrativa": "El ejército de campo de un culto yuan-ti. Las sangres puras se infiltran y confunden mientras los malisons atacan desde atrás. El chamán lagarto está esclavizado y lucha sin voluntad propia.",
    "tacticas": "Las sangres puras usan Cambiaformas para mezclarse con el grupo antes de revelar su posición. Los malisons usan Constricción para inmovilizar. El chamán lanza Llamar Relámpago obligado por los yuan-ti."
  },
  {
    "id": "yuan_ti_infiltracion",
    "nombre": "La Corte de las Serpientes",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Abominación Yuan-ti",
        "count": [
          1,
          1
        ],
        "rol": "Señor del culto"
      },
      {
        "name": "Yuan-ti Malison",
        "count": [
          2,
          3
        ],
        "rol": "Guardia personal"
      },
      {
        "name": "Yuan-ti Sangre Pura",
        "count": [
          2,
          3
        ],
        "rol": "Espías revelados"
      }
    ],
    "narrativa": "La jerarquía completa de un culto yuan-ti en su sede. La abominación gobierna desde la oscuridad mientras los malisons forman su guardia y las sangres puras han estado infiltradas durante semanas.",
    "tacticas": "Las sangres puras ya conocen los puntos débiles del grupo (Lectura de Mentes de turnos previos en ciudad). La abominación usa Sugestión para dividir al grupo en ronda 1. Los malisons constrictan a quien intente acercarse a la abominación."
  },
  {
    "id": "nothics_secretos",
    "nombre": "Los Guardianes del Olvido",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Nothic",
        "count": [
          3,
          5
        ],
        "rol": "Vigías aberrantes"
      },
      {
        "name": "Doppelganger",
        "count": [
          1,
          2
        ],
        "rol": "Informantes sin forma"
      }
    ],
    "narrativa": "Los nothics y doppelgangers se han aliado por necesidad mutua: los nothics revelan secretos que los doppelgangers usan para infiltrarse, y los doppelgangers traen víctimas cuyas mentes puedan devorar.",
    "tacticas": "Los nothics usan Mirada Desgarradora para robar secretos del grupo (el DM decide cuál) y anuncia lo que saben en voz alta para desestabilizar. Los doppelgangers suplantan al PJ cuyo secreto más dañe al grupo."
  },
  {
    "id": "cloaker_aberraciones",
    "nombre": "El Techo que Devora",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Cloaker",
        "count": [
          1,
          2
        ],
        "rol": "Depredadores del techo"
      },
      {
        "name": "Nothic",
        "count": [
          2,
          3
        ],
        "rol": "Rastreadores psíquicos"
      },
      {
        "name": "Araña Fásica",
        "count": [
          1,
          2
        ],
        "rol": "Emboscadores dimensionales"
      }
    ],
    "narrativa": "Una comunidad de aberraciones domina esta mazmorra desde hace generaciones. Los nothics rastrean mentalmente a los intrusos, los cloakers esperan en el techo y las arañas fásicas bloquean el escape a través del éter.",
    "tacticas": "Los nothics detectan al grupo antes de que llegue (Percepción Anímica 30 pies). Los cloakers usan Falsa Apariencia hasta que el grupo está debajo. Las arañas fásicas bloquean el escape etéreo. El Moan del cloaker aterroriza para que nadie corra."
  },
  {
    "id": "caballero_muerte_ejercito",
    "nombre": "La Legión Sin Descanso",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Caballero de la Muerte",
        "count": [
          1,
          1
        ],
        "rol": "General de los condenados"
      },
      {
        "name": "Ogro Zombi",
        "count": [
          2,
          3
        ],
        "rol": "Arietes no-muertos"
      },
      {
        "name": "Esqueleto",
        "count": [
          4,
          6
        ],
        "rol": "Infantería eterna"
      },
      {
        "name": "Látigo (Wight)",
        "count": [
          1,
          2
        ],
        "rol": "Oficiales corruptos"
      }
    ],
    "narrativa": "Un caballero de la muerte comanda una legión de no-muertos con precisión militar. Los ogros zombi son sus arietes, los esqueletos su infantería y los látigos sus oficiales. Una fuerza que no duerme, no siente miedo y no se rinde.",
    "tacticas": "El caballero usa Aura de Odio (+4 daño a todos los aliados). Los ogros zombi cargan con Aplastamiento. Los látigos usan Drenaje de Vida desde los flancos. El caballero usa Retribución Divina Oscura (+2d10 necrótico) cada vez que lo golpeen."
  },
  {
    "id": "dragon_negro_pantano",
    "nombre": "El Señor del Pantano Negro",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Dragón Negro Adulto",
        "count": [
          1,
          1
        ],
        "rol": "Señor del territorio"
      },
      {
        "name": "Chuul",
        "count": [
          2,
          3
        ],
        "rol": "Guardia anfibio"
      },
      {
        "name": "Hombre Lagarto",
        "count": [
          3,
          4
        ],
        "rol": "Sirvientes tribales"
      }
    ],
    "narrativa": "El dragón negro más antiguo del pantano exige tributo de las tribus de hombres lagarto y chuules que viven en su dominio. Los lagartos y chuules sirven por miedo y fe. El dragón apenas necesita moverse; sus sirvientes gestionan las amenazas menores.",
    "tacticas": "Los chuules paralizan en las aguas pantanosas mientras los lagartos bloquean tierra. Si el grupo llega al dragón, usa Presencia Aterradora y luego Aliento de Ácido (línea 60 pies). Los sirvientes reagrupan si el dragón usa Aliento para no quedar en la línea."
  },
  {
    "id": "gorgona_guardia_templo",
    "nombre": "El Toro de Hierro",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gorgona",
        "count": [
          1,
          1
        ],
        "rol": "Guardián pétreo"
      },
      {
        "name": "Cocatriz",
        "count": [
          2,
          3
        ],
        "rol": "Petrificadores menores"
      },
      {
        "name": "Medusa",
        "count": [
          1,
          1
        ],
        "rol": "Señora del templo"
      }
    ],
    "narrativa": "Una médusa ha domesticado una gorgona como guardián de su templo. Las cocatrices son sus mascotas que rondan los jardines llenos de estatuas de visitantes anteriores. La gorgona bloquea la entrada mientras la médusa observa desde la oscuridad.",
    "tacticas": "La gorgona usa Aliento de Piedra en ronda 1 (restringido + petrificado). Las cocatrices atacan a los restringidos. La médusa nunca da la cara directamente: usa los flancos y su mirada solo cuando el grupo está ocupado con la gorgona."
  },
  {
    "id": "will_wisps_pantano",
    "nombre": "Las Luces del Pantano Maldito",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "pantano",
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Will-o-Wisp",
        "count": [
          3,
          5
        ],
        "rol": "Faros de muerte"
      },
      {
        "name": "Zombi",
        "count": [
          3,
          5
        ],
        "rol": "Antiguos seguidores"
      },
      {
        "name": "Ghoul",
        "count": [
          2,
          3
        ],
        "rol": "Carroñeros"
      }
    ],
    "narrativa": "Los will-o-wisps llevan años atrayendo viajeros al pantano. Los cadáveres se levantan solos, atraídos por los wisps como polillas a la llama.",
    "tacticas": "Los wisps se oscurecen al ser atacados (invisibles). Zombis y ghouls llenan el espacio en la oscuridad. Los wisps vuelven a brillar para confundir. Consumir Vida regenera HP de los caídos."
  },
  {
    "id": "kenku_ladrones",
    "nombre": "El Gremio de las Plumas Negras",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Maestro del gremio"
      },
      {
        "name": "Kenku",
        "count": [
          3,
          6
        ],
        "rol": "Ladrones y espías"
      },
      {
        "name": "Bandido",
        "count": [
          2,
          3
        ],
        "rol": "Músculos del gremio"
      }
    ],
    "narrativa": "Un capitán bandido dirige un gremio de ladrones kenku. Los kenku son perfectos agentes: imitan voces para crear distracciones, replican contraseñas y se esconden en silencio absoluto mientras los bandidos hacen el trabajo sucio.",
    "tacticas": "Los kenku abren imitando las voces de aliados del grupo para confundir (TS Perspicacia CD 14). Atacan siempre por sorpresa (Emboscador: ventaja en primer turno). El capitán usa Parry para aguantar mientras los kenku flanquean."
  },
  {
    "id": "gargolas_estatuas",
    "nombre": "El Jardín de las Estatuas Vivas",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "ciudad",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gárgola",
        "count": [
          2,
          4
        ],
        "rol": "Guardianes de piedra"
      },
      {
        "name": "Espantapájaros",
        "count": [
          1,
          2
        ],
        "rol": "Centinelas del jardín"
      }
    ],
    "narrativa": "Un jardín maldito donde las estatuas cobran vida. Las gárgolas llevan décadas haciéndose pasar por adornos mientras los espantapájaros mantienen alejados a los curiosos con sus visajes aterradores.",
    "tacticas": "Las gárgolas usan Falsa Apariencia hasta que el grupo está en el centro del jardín. Los espantapájaros activan Mirada Aterradora en ronda 1 (asustados = desventaja en ataques). Las gárgolas emergen desde el aire en ronda 2."
  },
  {
    "id": "hombre_rata_cloaca",
    "nombre": "La Red de las Cloacas",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Hombre Rata",
        "count": [
          2,
          4
        ],
        "rol": "Agentes del gremio"
      },
      {
        "name": "Kenku",
        "count": [
          2,
          3
        ],
        "rol": "Informantes alados"
      },
      {
        "name": "Asesino",
        "count": [
          1,
          1
        ],
        "rol": "Ejecutor de la red"
      }
    ],
    "narrativa": "Una red criminal subterránea formada por hombres rata y kenku. Los kenku recopilan información imitando voces y los hombres rata ejecutan en silencio. El asesino es la pieza final que el grupo no sabe que existe.",
    "tacticas": "Los kenku imitan la voz de alguien de confianza para atraer al grupo a una posición desfavorable. Los hombres rata flanquean en forma híbrida. El asesino permanece oculto (Sigilo +9) hasta ronda 2."
  },
  {
    "id": "espantapajaros_cultistas_campo",
    "nombre": "La Cosecha Oscura",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "exterior",
      "bosque"
    ],
    "roles": [
      {
        "name": "Espantapájaros",
        "count": [
          2,
          3
        ],
        "rol": "Centinelas del campo"
      },
      {
        "name": "Cultista",
        "count": [
          4,
          6
        ],
        "rol": "Segadores del culto"
      },
      {
        "name": "Fanático Cultista",
        "count": [
          1,
          1
        ],
        "rol": "Sacerdote de la cosecha"
      }
    ],
    "narrativa": "Un culto agrario oscuro usa espantapájaros animados como guardianes de sus campos de ritual. Los cultistas trabajan la tierra que oculta sus sacrificios mientras los espantapájaros mantienen alejados a los intrusos.",
    "tacticas": "Los espantapájaros se activan en cadena: Mirada Aterradora primero (TS SAB CD 11 o asustado). Los cultistas atacan con fanatismo a los asustados. El fanático usa Canal Divino para curar en ronda 2."
  },
  {
    "id": "lycantropos_clan",
    "nombre": "El Clan Maldito",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "ciudad",
      "exterior"
    ],
    "roles": [
      {
        "name": "Hombre Lobo",
        "count": [
          1,
          1
        ],
        "rol": "Alfa del clan"
      },
      {
        "name": "Hombre Tigre",
        "count": [
          1,
          1
        ],
        "rol": "Campeón del clan"
      },
      {
        "name": "Hombre Rata",
        "count": [
          2,
          3
        ],
        "rol": "Exploradores de la sombra"
      }
    ],
    "narrativa": "Un clan de licántropos de diferentes tipos coexiste bajo la autoridad del alfa lobo. El tigre es su campeón en combate abierto; las ratas son sus espías. Juntos cubren todas las amenazas.",
    "tacticas": "Los hombres rata flanquean desde las sombras (Sigilo +4). El hombre tigre usa Zarpazo Derribador cuando tiene flanqueo. El alfa ataca al objetivo derribado con mordisco para intentar infectar. Todos son inmunes a no mágico no plateado."
  },
  {
    "id": "cubo_dungeon_horror",
    "nombre": "El Pasillo que Come",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Cubo Gelatinoso",
        "count": [
          1,
          1
        ],
        "rol": "Limpiador del pasillo"
      },
      {
        "name": "Espectro",
        "count": [
          2,
          3
        ],
        "rol": "Almas atrapadas en el cubo"
      },
      {
        "name": "Enjambre de Ratas",
        "count": [
          2,
          3
        ],
        "rol": "Vanguardia del horror"
      }
    ],
    "narrativa": "Un cubo gelatinoso lleva décadas limpiando un pasillo. Los espectros son las almas de sus víctimas que no pudieron escapar. Los enjambres de ratas huyen siempre hacia el cubo sin saberlo, empujando a los PJs hacia él.",
    "tacticas": "Los enjambres llenan el pasillo forzando al grupo hacia el cubo (terreno difícil). El cubo es transparente (PP CD 15): si no lo detectan, caminan dentro. Los espectros atacan desde las paredes a quienes intenten huir."
  },
  {
    "id": "flameskull_guarida",
    "nombre": "La Cripta del Mago Ardiente",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Cráneo en Llamas",
        "count": [
          1,
          2
        ],
        "rol": "Guardián del mago"
      },
      {
        "name": "Esqueleto",
        "count": [
          4,
          6
        ],
        "rol": "Guardia eterna"
      },
      {
        "name": "Momia",
        "count": [
          1,
          2
        ],
        "rol": "Asistentes del mago"
      }
    ],
    "narrativa": "Un mago que se convirtió en cráneo en llamas para proteger su cripta eternamente. Sus esqueletos obedecen órdenes básicas y sus momias son asistentes que sobrevivieron a su muerte.",
    "tacticas": "El cráneo abre con Bola de Fuego (8d6 CD 13) en el grupo. Los esqueletos forman línea mientras las momias aplican Maldición (HP máx -10/turno). El cráneo regenera si cae a 0 HP (vuelve en 1h) a menos que reciba daño radiante."
  },
  {
    "id": "revenant_caceria",
    "nombre": "La Cacería Sin Fin",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "mazmorra",
      "ciudad",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Revenant",
        "count": [
          1,
          1
        ],
        "rol": "El cazador implacable"
      },
      {
        "name": "Espectro",
        "count": [
          2,
          3
        ],
        "rol": "Almas que le sirven"
      },
      {
        "name": "Will-o-Wisp",
        "count": [
          1,
          2
        ],
        "rol": "Guías de la venganza"
      }
    ],
    "narrativa": "Un revenant persigue a alguien del grupo (el DM elige quién es su objetivo de venganza). Los espectros son aquellos que intentaron interponerse antes y fracasaron. Los will-o-wisps le guían hacia su presa.",
    "tacticas": "El revenant ignora a todos excepto a su objetivo (Sentido del Objetivo lo localiza exactamente). Los espectros y wisps atacan a quien intente proteger al objetivo. Si el revenant cae a 0 HP, regresa en 1d4 horas. No puede detenerse."
  },
  {
    "id": "dragon_laton_engano",
    "nombre": "El Dragón que Habla Demasiado",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "exterior",
      "bosque",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Dragón Joven de Latón",
        "count": [
          1,
          1
        ],
        "rol": "Señor conversador"
      },
      {
        "name": "Grifo",
        "count": [
          1,
          2
        ],
        "rol": "Escoltas aéreos"
      },
      {
        "name": "Hipogrifo",
        "count": [
          1,
          2
        ],
        "rol": "Patrulleros del territorio"
      }
    ],
    "narrativa": "Un dragón de latón que prefiere charlar antes que pelear. Sus grifos e hipogrifos mantienen el perímetro. Solo ataca si el grupo rechaza su invitación a conversar... o si intenta robarle.",
    "tacticas": "El dragón intenta iniciar conversación (Parlanchín: TS Perspicacia CD 14 o desventaja en el primer ataque). Los grifos y hipogrifos bloquean la huida aérea. Si el grupo ataca: el dragón usa Aliento de Sueño para dormir a los más agresivos."
  },
  {
    "id": "dragon_cobre_acid_trap",
    "nombre": "El Laberinto del Dragón de Cobre",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Dragón Joven de Cobre",
        "count": [
          1,
          1
        ],
        "rol": "Arquitecto del laberinto"
      },
      {
        "name": "Gárgola",
        "count": [
          2,
          3
        ],
        "rol": "Guardianes fijos"
      },
      {
        "name": "Galeb Duhr",
        "count": [
          1,
          2
        ],
        "rol": "Rocas trampa"
      }
    ],
    "narrativa": "Un dragón de cobre ha construido un laberinto donde las gárgolas parecen estatuas y los galeb duhr parecen rocas. Le encanta observar cómo el grupo lucha con sus trampas antes de revelar quién las creó.",
    "tacticas": "El dragón usa Paso Lento para fijar a los PJs mientras el laberinto se cierra. Las gárgolas revelan su forma desde el techo. Los galeb duhr animan rocas adicionales. El dragón usa Aliento de Parálisis cuando el grupo está bloqueado."
  },
  {
    "id": "acechador_asesino_cazadores",
    "nombre": "La Cacería Perfecta",
    "minCR": 6,
    "maxCR": 8,
    "entornos": [
      "ciudad",
      "mazmorra",
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Acechador Invisible",
        "count": [
          1,
          2
        ],
        "rol": "Cazador etéreo"
      },
      {
        "name": "Asesino",
        "count": [
          1,
          1
        ],
        "rol": "Ejecutor visible"
      },
      {
        "name": "Explorador",
        "count": [
          1,
          2
        ],
        "rol": "Rastreadores de tierra"
      }
    ],
    "narrativa": "La combinación más letal en el mercado: un acechador invisible que localiza y fija objetivos, un asesino que los remata con veneno, y exploradores que cierran todas las rutas de escape.",
    "tacticas": "Los exploradores bloquean las salidas con sus arcos. El acechador (siempre invisible) ataca con ventaja desde el flanco. El asesino espera a que el acechador inmovilice para activar Ataque en Astucia con ventaja garantizada (objetivo atacado por invisible = ventaja)."
  },
  {
    "id": "gigantes_escarcha_nord",
    "nombre": "La Tribu del Eterno Invierno",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gigante de Escarcha",
        "count": [
          1,
          2
        ],
        "rol": "Guerreros del clan"
      },
      {
        "name": "Trol",
        "count": [
          1,
          2
        ],
        "rol": "Mascotas-luchadores"
      },
      {
        "name": "Lobo de Invierno",
        "count": [
          2,
          3
        ],
        "rol": "Bestias de caza"
      }
    ],
    "narrativa": "Un clan de gigantes de escarcha patrulla los páramos helados con sus mascotas: trolles regenerantes que funcionan como arietes y lobos de invierno que rastrean cualquier calor en la nieve.",
    "tacticas": "Los lobos usan Aliento de Frío para agrupar y usar Tácticas de Manada. Los trolles cargan en melé (regeneran 10 HP/turno: necesitan fuego o ácido). Los gigantes lanzan rocas desde distancia hasta que el grupo está ocupado."
  },
  {
    "id": "gigante_fuego_forja_infernal",
    "nombre": "La Gran Forja Infernal",
    "minCR": 8,
    "maxCR": 10,
    "entornos": [
      "mazmorra",
      "infernal"
    ],
    "roles": [
      {
        "name": "Gigante de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "Maestro herrero"
      },
      {
        "name": "Elemental de Fuego",
        "count": [
          1,
          2
        ],
        "rol": "Obreros de fuego"
      },
      {
        "name": "Mephit de Magma",
        "count": [
          3,
          5
        ],
        "rol": "Artesanos menores"
      }
    ],
    "narrativa": "Una forja infernal donde un gigante de fuego fabrica armas para señores demoníacos. Los elementales alimentan la forja y los mephits realizan trabajo delicado. Cualquier intruso interrumpe trabajo importante.",
    "tacticas": "Los mephits mueren explosivos (7 (2d6) fuego en radio 5 pies). Los elementales protegen la forja central. El gigante usa la temperatura del entorno: criaturas en la forja reciben 7 (2d6) fuego/turno de pasado."
  },
  {
    "id": "gigante_nube_dominio",
    "nombre": "El Señor del Cielo",
    "minCR": 8,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Gigante de Nube",
        "count": [
          1,
          1
        ],
        "rol": "Señor del castillo flotante"
      },
      {
        "name": "Grifo",
        "count": [
          2,
          3
        ],
        "rol": "Guardia aérea"
      },
      {
        "name": "Quetzalcóatlo",
        "count": [
          1,
          2
        ],
        "rol": "Mensajeros del señor"
      }
    ],
    "narrativa": "Un gigante de nube gobierna desde un castillo flotante usando grifos como guardia y quetzalcóatlos como mensajeros. Es neutral, no malvado, pero no tolera intrusos en su dominio.",
    "tacticas": "Los grifos interceptan a cualquiera que se acerque volando. El gigante usa Control del Tiempo para crear condiciones adversas (lluvia, neblina). Solo entra en combate si el grupo amenaza el castillo."
  },
  {
    "id": "dragon_plata_traicion",
    "nombre": "La Traición de Plata",
    "minCR": 8,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "ciudad",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Dragón Joven de Plata",
        "count": [
          1,
          1
        ],
        "rol": "Guardián corrompido"
      },
      {
        "name": "Pesadilla",
        "count": [
          1,
          2
        ],
        "rol": "Influencia infernal"
      },
      {
        "name": "Antipaladín",
        "count": [
          1,
          1
        ],
        "rol": "El corruptor"
      }
    ],
    "narrativa": "Un dragón de plata que ha sido corrompido por un antipaladín a través de meses de manipulación. Las pesadillas infernales son sus nuevas compañeras. El dragón cree que lucha por el bien, pero sirve a la oscuridad.",
    "tacticas": "El dragón usa Cambiaformas para infiltrarse antes de revelar su forma. El antipaladín usa Aura de Miedo mientras las pesadillas bloquean la huida. El dragón corrompido usa Aliento de Parálisis primero para fijar al grupo."
  },
  {
    "id": "dragon_verde_conspiracion",
    "nombre": "La Conspiración del Bosque",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "bosque",
      "pantano",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Dragón Adulto Verde",
        "count": [
          1,
          1
        ],
        "rol": "Mente maestra"
      },
      {
        "name": "Yuan-ti Malison",
        "count": [
          2,
          3
        ],
        "rol": "Agentes del dragón"
      },
      {
        "name": "Drider",
        "count": [
          1,
          1
        ],
        "rol": "Ejecutor oscuro"
      }
    ],
    "narrativa": "El dragón verde más inteligente de la región lleva décadas tejiendo una conspiración. Los yuan-ti son sus diplomáticos y el drider su ejecutor. Nunca aparece directamente: deja que sus agentes gestionen a los intrusos.",
    "tacticas": "Los yuan-ti usan Sugestión para intentar que el grupo se retire voluntariamente. El drider ataca desde las sombras con conjuros. El dragón solo interviene si sus agentes caen, usando Aliento de Gas Venenoso (cono 60 pies, 56 veneno) desde el aire."
  },
  {
    "id": "dragon_rojo_volcan",
    "nombre": "El Señor del Volcán",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "mazmorra",
      "exterior",
      "infernal"
    ],
    "roles": [
      {
        "name": "Dragón Adulto Rojo",
        "count": [
          1,
          1
        ],
        "rol": "Rey del volcán"
      },
      {
        "name": "Gigante de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "Chambelán ígneo"
      },
      {
        "name": "Elemental de Fuego",
        "count": [
          1,
          2
        ],
        "rol": "Guardia de la cámara"
      }
    ],
    "narrativa": "El dragón adulto rojo más temido de la región gobierna desde la cámara principal de un volcán activo. El gigante de fuego es su chambelán y los elementales su guardia. La temperatura sola puede matar a quien llegue sin preparación.",
    "tacticas": "El calor ambiental (7 (2d6) fuego/turno de Calor Abrasador del dragón) pesa desde ronda 1. El gigante lucha en melé. El dragón usa Presencia Aterradora primero (radio 120 pies) y luego Aliento de Fuego (cono 90 pies, 91 daño) cuando el grupo está agrupado."
  },
  {
    "id": "dragon_azul_tormenta",
    "nombre": "La Tormenta Eterna",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Dragón Adulto Azul",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la tormenta"
      },
      {
        "name": "Gigante de Nube",
        "count": [
          1,
          1
        ],
        "rol": "Heraldo de la tormenta"
      },
      {
        "name": "Sahuagin",
        "count": [
          3,
          5
        ],
        "rol": "Tropas de la costa"
      }
    ],
    "narrativa": "El dragón adulto azul ha forjado una alianza con un gigante de nube que controla el tiempo. Los sahuagin saquean las costas bajo la cobertura de sus tormentas artificiales. Una alianza de devastación climática y militar.",
    "tacticas": "El gigante de nube activa Control del Tiempo: lluvia intensa (desventaja en Percepción visual) y relámpagos (3d10 a objetivo aleatorio por turno). El dragón usa la penalización por armadura metálica de su guarida. Los sahuagin activan Frenesí de Sangre contra heridos."
  },
  {
    "id": "goblins_mazmorra_compleja",
    "nombre": "El Laberinto Goblin",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "roles": [
      {
        "name": "Jefe Goblin",
        "count": [
          1,
          1
        ],
        "rol": "Maestro de trampas"
      },
      {
        "name": "Goblin",
        "count": [
          5,
          8
        ],
        "rol": "Defensores"
      }
    ],
    "narrativa": "Los goblins han convertido su mazmorra en un laberinto de emboscadas. El jefe coordina desde posición segura enviando oleadas desde pasillos estrechos.",
    "tacticas": "Los goblins usan Escape Ágil (esconderse como bonus) entre ataques. El jefe usa Mando de Huida para reposicionar. Nunca campo abierto: siempre pasillos y esquinas."
  },
  {
    "id": "animales_territorio_bosque",
    "nombre": "La Guarida Disputada",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Oso Pardo",
        "count": [
          1,
          2
        ],
        "rol": "Señor del territorio"
      },
      {
        "name": "Jabalí Gigante",
        "count": [
          1,
          2
        ],
        "rol": "Rival territorial"
      },
      {
        "name": "Lobo",
        "count": [
          2,
          4
        ],
        "rol": "Manada oportunista"
      }
    ],
    "narrativa": "Tres especies disputan el mismo territorio. Cuando el grupo entra, las tres atacan al intruso común olvidando sus rivalidades temporalmente.",
    "tacticas": "Los lobos flanquean con Tácticas de Manada. El jabalí carga en línea recta (+4d6 + derribo). El oso usa Multiataque desde turno 1. Si el grupo mata a una especie las otras se atacan entre sí."
  },
  {
    "id": "orcos_goblins_horda",
    "nombre": "El Waaagh del Yermo",
    "minCR": 3,
    "maxCR": 5,
    "entornos": [
      "bosque",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Jefe Orco",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la horda"
      },
      {
        "name": "Orco",
        "count": [
          2,
          4
        ],
        "rol": "Vanguardia"
      },
      {
        "name": "Jefe Goblin",
        "count": [
          1,
          1
        ],
        "rol": "Táctico"
      },
      {
        "name": "Goblin",
        "count": [
          3,
          5
        ],
        "rol": "Hostigadores"
      }
    ],
    "narrativa": "Un jefe orco y un jefe goblin forjaron una horda mixta: orcos el martillo, goblins el aguijón. Fuerza bruta y hostigamiento a la vez.",
    "tacticas": "Los goblins hostigan con arcos y se esconden (Escape Ágil). Los orcos cargan (Agresivo). El jefe orco usa Gruñido de Guerra al matar. El jefe goblin activa Mando de Huida si las cosas se tuercen."
  },
  {
    "id": "muertos_cementerio_noche",
    "nombre": "La Noche del Cementerio",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "ciudad",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Ghast",
        "count": [
          1,
          1
        ],
        "rol": "Señor del cementerio"
      },
      {
        "name": "Ghoul",
        "count": [
          3,
          5
        ],
        "rol": "Moradores"
      },
      {
        "name": "Espectro",
        "count": [
          1,
          2
        ],
        "rol": "Almas inquietas"
      }
    ],
    "narrativa": "Un cementerio que cobra vida cada noche. El hedor lo llena todo antes de que los muertos aparezcan. Los espectros son las almas de los que intentaron huir.",
    "tacticas": "El hedor del ghast (CD 12 CON o envenenado) desde inicio aplica desventaja. Los ghouls paralizan. Los espectros atacan a los que huyen. El ghast remata a los paralizados."
  },
  {
    "id": "kenku_espionaje_ciudad",
    "nombre": "Los Ojos de la Ciudad",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "ciudad"
    ],
    "roles": [
      {
        "name": "Kenku",
        "count": [
          4,
          6
        ],
        "rol": "Red de espías"
      },
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Intermediario"
      },
      {
        "name": "Hombre Rata",
        "count": [
          1,
          2
        ],
        "rol": "Agentes en cloacas"
      }
    ],
    "narrativa": "Una red de espionaje urbana perfectamente organizada. Cuando el grupo los descubre, ya saben todo sobre ellos gracias a semanas de vigilancia.",
    "tacticas": "El capitán conoce las debilidades del grupo (Lectura de Mente de hombres rata + Imitación de kenku). Los kenku imitan voces conocidas para crear confusión. Los hombres rata atacan desde las alcantarillas."
  },
  {
    "id": "cultistas_ritual_bosque",
    "nombre": "La Cosecha Oscura",
    "minCR": 3,
    "maxCR": 4,
    "entornos": [
      "exterior",
      "bosque"
    ],
    "roles": [
      {
        "name": "Espantapájaros",
        "count": [
          2,
          3
        ],
        "rol": "Centinelas del campo"
      },
      {
        "name": "Fanático Cultista",
        "count": [
          1,
          1
        ],
        "rol": "Sacerdote de la cosecha"
      },
      {
        "name": "Cultista",
        "count": [
          4,
          6
        ],
        "rol": "Segadores del culto"
      }
    ],
    "narrativa": "Un culto agrario oscuro usa espantapájaros animados en sus campos de ritual. Los cultistas trabajan la tierra que oculta sus sacrificios.",
    "tacticas": "Espantapájaros activan Mirada Aterradora en ronda 1 (TS SAB CD 11 o asustado). Los cultistas atacan a los asustados con fanatismo. El fanático usa Canal Divino para curar en ronda 2."
  },
  {
    "id": "kobolds_trampa_rio",
    "nombre": "El Cruce del Río de los Kobolds",
    "minCR": 3,
    "maxCR": 3,
    "entornos": [
      "exterior",
      "bosque"
    ],
    "roles": [
      {
        "name": "Jefe Kobold",
        "count": [
          1,
          1
        ],
        "rol": "Táctico del río"
      },
      {
        "name": "Kobold",
        "count": [
          5,
          8
        ],
        "rol": "Emboscadores"
      }
    ],
    "narrativa": "Los kobolds controlan el único cruce de un río. Han preparado trampas en el fondo y en las orillas. Atacan cuando el grupo está a mitad del cruce: sin apoyo, sin formación.",
    "tacticas": "El jefe activa su Trampa Preparada en el punto del cruce (PP CD 16 para detectar). La Emboscada Kobold (1/día) desata todos los ataques a la vez cuando el grupo está en el agua. Ventaja por Tácticas de Manada todo el combate."
  },
  {
    "id": "sahuagin_rio_emboscada",
    "nombre": "El Río de los Dientes",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Barón Sahuagin",
        "count": [
          1,
          1
        ],
        "rol": "Señor del río"
      },
      {
        "name": "Sahuagin",
        "count": [
          3,
          5
        ],
        "rol": "Guerreros"
      },
      {
        "name": "Plesiosaurio",
        "count": [
          1,
          1
        ],
        "rol": "Bestia del fondo"
      }
    ],
    "narrativa": "El paso de río más peligroso de la región está controlado por sahuagin. El plesiosaurio vive en el fondo y funciona como alarma y arma a la vez.",
    "tacticas": "El plesiosaurio emerge cuando alguien entra al río (aprehende CD 14: con armadura casi imposible escapar). Los sahuagin con Frenesí de Sangre atacan a los heridos. El barón usa Dominar Bestia Acuática si el grupo tiene monturas."
  },
  {
    "id": "gargola_guardia_ciudad",
    "nombre": "Los Guardianes de Piedra",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "ciudad",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gárgola",
        "count": [
          3,
          5
        ],
        "rol": "Guardianes de la torre"
      },
      {
        "name": "Golem de Carne",
        "count": [
          1,
          1
        ],
        "rol": "Portero"
      }
    ],
    "narrativa": "Una torre mágica protegida por gárgolas que llevan décadas haciéndose pasar por decoración. El gólem de carne guarda la entrada. Nadie sospecha hasta que las piedras abren los ojos.",
    "tacticas": "Las gárgolas usan Falsa Apariencia: invisible hasta que se mueven (PP CD 15). Atacan desde el aire en ronda 1. El gólem entra en Furia si recibe daño de fuego."
  },
  {
    "id": "cultistas_convocacion",
    "nombre": "El Rito de Convocación",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Fanático Cultista",
        "count": [
          1,
          1
        ],
        "rol": "Sumo sacerdote"
      },
      {
        "name": "Cultista",
        "count": [
          4,
          6
        ],
        "rol": "Participantes"
      },
      {
        "name": "Súcubo/Íncubo",
        "count": [
          1,
          1
        ],
        "rol": "El ser convocado"
      }
    ],
    "narrativa": "El grupo interrumpe un rito de convocación a medias. El súcubo ya está en el plano pero no completamente. El fanático continúa el rito mientras los cultistas ganan tiempo.",
    "tacticas": "El fanático continúa cantando (3 turnos completos = súcubo totalmente convocado). Los cultistas forman escudo humano. El súcubo ya presente usa Hechizar en el PJ más poderoso."
  },
  {
    "id": "dragon_laton_joven_territorio",
    "nombre": "El Dragón Conversador",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "exterior",
      "bosque"
    ],
    "roles": [
      {
        "name": "Dragón Joven de Latón",
        "count": [
          1,
          1
        ],
        "rol": "Señor del territorio"
      },
      {
        "name": "Hipogrifo",
        "count": [
          2,
          3
        ],
        "rol": "Compañeros de vuelo"
      }
    ],
    "narrativa": "El dragón de latón no quiere luchar: quiere hablar. Si el grupo rechaza su charla o cruza su territorio sin permiso, los hipogrifos atacan mientras él suspira resignado.",
    "tacticas": "El dragón usa Parlanchín (TS Perspicacia CD 14) en turno 1. Los hipogrifos bloquean la huida. Si el grupo es hostil: Aliento de Sueño para dormir a los más agresivos y retomar la conversación."
  },
  {
    "id": "hombre_rata_gremio_sombra",
    "nombre": "El Gremio de las Cloacas",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Hombre Rata",
        "count": [
          2,
          4
        ],
        "rol": "Agentes del gremio"
      },
      {
        "name": "Asesino",
        "count": [
          1,
          1
        ],
        "rol": "Maestro"
      },
      {
        "name": "Bandido",
        "count": [
          3,
          4
        ],
        "rol": "Músculos sin saber la verdad"
      }
    ],
    "narrativa": "Un asesino dirige hombres rata que se hacen pasar por humanos en el gremio. Los bandidos de base no saben que sus superiores son licántropos. La transformación en combate los paraliza de miedo.",
    "tacticas": "Los hombres rata atacan en forma humana hasta recibir daño (se transforman). El asesino permanece oculto (Sigilo +9) hasta ronda 2. Los bandidos confundidos pierden 1 turno."
  },
  {
    "id": "revenant_primera_caceria",
    "nombre": "La Primera Visita",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "ciudad",
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Revenant",
        "count": [
          1,
          1
        ],
        "rol": "El cazador"
      },
      {
        "name": "Espectro",
        "count": [
          2,
          3
        ],
        "rol": "Sus anteriores víctimas"
      }
    ],
    "narrativa": "Un revenant llega a saldar una cuenta pendiente con alguien del grupo. Los espectros son los que intentaron detenerle antes. Ignora a todos salvo a su objetivo de venganza.",
    "tacticas": "El revenant va directo a su objetivo (Sentido del Objetivo). Los espectros bloquean a quien intente interponerse. Si cae a 0 HP regresa en 1d4 horas: el grupo debe planear cómo matarlo permanentemente."
  },
  {
    "id": "trol_bestias_salvajes",
    "nombre": "El Rey del Bosque Podrido",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Trol",
        "count": [
          1,
          2
        ],
        "rol": "Señor regenerante"
      },
      {
        "name": "Oso Búho",
        "count": [
          1,
          2
        ],
        "rol": "Cazadores aéreos"
      },
      {
        "name": "Lobo de Invierno",
        "count": [
          1,
          2
        ],
        "rol": "Rastreadores"
      }
    ],
    "narrativa": "Un trol que se ha convertido en señor del bosque podrido. Los osos búho y lobos de invierno le obedecen por miedo a sus garras que se regeneran sin parar.",
    "tacticas": "Los lobos usan Tácticas de Manada y Aliento de Frío para agrupar. Los osos búho atacan desde el aire. El trol regenera 10 HP/turno (necesitan fuego o ácido para detenerlo)."
  },
  {
    "id": "hombre_tigre_lycantropos",
    "nombre": "El Clan de los Tres Cambios",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Hombre Tigre",
        "count": [
          1,
          1
        ],
        "rol": "Alfa del clan"
      },
      {
        "name": "Hombre Lobo",
        "count": [
          1,
          2
        ],
        "rol": "Guerreros"
      },
      {
        "name": "Hombre Jabalí",
        "count": [
          1,
          2
        ],
        "rol": "Infantería"
      }
    ],
    "narrativa": "Un clan de tres tipos de licántropos bajo el tigre más poderoso. Los lobos flanquean, los jabalíes cargan y el tigre remata. Todos resisten el daño no mágico no plateado.",
    "tacticas": "Los jabalíes cargan en ronda 1 (+2d8 + derribo). Los lobos usan Tácticas de Manada sobre los derribados. El tigre usa Zarpazo Derribador con flanqueo. Todos inmunes a no mágico no plateado."
  },
  {
    "id": "espectros_cadena_maldita",
    "nombre": "La Cadena de Maldiciones",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Espectro",
        "count": [
          3,
          5
        ],
        "rol": "Drenadores de vida"
      },
      {
        "name": "Will-o-Wisp",
        "count": [
          2,
          3
        ],
        "rol": "Guías de almas"
      },
      {
        "name": "Sombra",
        "count": [
          2,
          4
        ],
        "rol": "Ladrones de fuerza"
      }
    ],
    "narrativa": "Una mazmorra donde cada víctima añade otro eslabón. Los espectros drenan vida, las sombras drenan fuerza y los wisps consumen almas al morir.",
    "tacticas": "Las sombras atacan primero drenando FUE (a 0: nueva sombra). Los espectros drenan HP máx. Los wisps se oscurecen (invisibles) entre ataques y usan Consumir Vida en moribundos."
  },
  {
    "id": "gigante_colinas_horda",
    "nombre": "La Horda del Coloso",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Gigante de Colinas",
        "count": [
          1,
          2
        ],
        "rol": "Líderes"
      },
      {
        "name": "Ogro",
        "count": [
          2,
          3
        ],
        "rol": "Lugartenientes"
      },
      {
        "name": "Orco",
        "count": [
          3,
          5
        ],
        "rol": "Soldados"
      }
    ],
    "narrativa": "Un gigante de colinas ha reunido orcos y ogros como vasallos. Los orcos son la infantería, los ogros los suboficiales y el gigante el poder que nadie cuestiona.",
    "tacticas": "Los orcos cargan con Agresivo en ronda 1. Los ogros siguen. El gigante lanza rocas hasta que el grupo está en cuerpo a cuerpo, luego entra con su Garrote (3d8+5). Ataca siempre al PJ más grande."
  },
  {
    "id": "mouther_nothic_fondo",
    "nombre": "El Fondo de la Mazmorra",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Mouther Balbuceante",
        "count": [
          1,
          2
        ],
        "rol": "Horror de las grietas"
      },
      {
        "name": "Nothic",
        "count": [
          2,
          3
        ],
        "rol": "Ojos en la oscuridad"
      },
      {
        "name": "Cubo Gelatinoso",
        "count": [
          1,
          1
        ],
        "rol": "Limpiador"
      }
    ],
    "narrativa": "Los niveles más profundos, donde el balbuceo precede a la muerte. Los nothics vigilan con sus ojos únicos, los mouthers emergen del suelo y el cubo limpia los restos.",
    "tacticas": "Los nothics usan Mirada Desgarradora (revela secretos, debilita psicológicamente). Los mouthers aplican Caos Aberrante (pierde concentración y reacciones). El cubo espera a que alguien caiga derribado."
  },
  {
    "id": "dragon_cobre_territorio",
    "nombre": "El Laberinto de Cobre",
    "minCR": 5,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Dragón Joven de Cobre",
        "count": [
          1,
          1
        ],
        "rol": "Arquitecto del laberinto"
      },
      {
        "name": "Gárgola",
        "count": [
          2,
          3
        ],
        "rol": "Guardianes"
      },
      {
        "name": "Galeb Duhr",
        "count": [
          1,
          2
        ],
        "rol": "Rocas trampa"
      }
    ],
    "narrativa": "Un dragón de cobre ha construido un laberinto donde las gárgolas son estatuas y los galeb duhr son rocas. Le encanta observar cómo el grupo lucha antes de revelar quién lo creó.",
    "tacticas": "Gárgolas y galeb duhr usan Falsa Apariencia hasta que el grupo está dentro. El dragón usa Paso Lento para fijar PJs y Aliento de Parálisis cuando están bloqueados."
  },
  {
    "id": "flameskull_cripta",
    "nombre": "La Cripta del Mago Ardiente",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Cráneo en Llamas",
        "count": [
          1,
          2
        ],
        "rol": "Guardián eterno"
      },
      {
        "name": "Momia",
        "count": [
          1,
          2
        ],
        "rol": "Asistentes"
      },
      {
        "name": "Esqueleto",
        "count": [
          4,
          6
        ],
        "rol": "Guardia"
      }
    ],
    "narrativa": "Un mago que se convirtió en cráneo en llamas para proteger su cripta eternamente. Sus momias son asistentes que sobrevivieron a su muerte y sus esqueletos la guardia eterna.",
    "tacticas": "El cráneo abre con Bola de Fuego (8d6 CD 13). Los esqueletos forman línea mientras las momias aplican Maldición (HP máx -10/turno). El cráneo regenera si cae a 0 HP salvo radiante."
  },
  {
    "id": "acechador_cloaker_invisible",
    "nombre": "La Cacería Sin Forma",
    "minCR": 6,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Acechador Invisible",
        "count": [
          1,
          2
        ],
        "rol": "Cazador permanente"
      },
      {
        "name": "Cloaker",
        "count": [
          1,
          1
        ],
        "rol": "Emboscador del techo"
      },
      {
        "name": "Nothic",
        "count": [
          1,
          2
        ],
        "rol": "Ojos guía"
      }
    ],
    "narrativa": "Los nothics localizan al grupo con Percepción Anímica, el cloaker los envuelve desde el techo y el acechador invisible remata. Nunca saben exactamente qué los atacó.",
    "tacticas": "El nothic detecta al grupo antes de que llegue. El cloaker usa Falsa Apariencia hasta que alguien está debajo. El acechador (siempre invisible) ataca con ventaja garantizada."
  },
  {
    "id": "wyvern_jinetes_mercenarios",
    "nombre": "Los Señores del Cielo Bajo",
    "minCR": 6,
    "maxCR": 8,
    "entornos": [
      "exterior",
      "bosque"
    ],
    "roles": [
      {
        "name": "Wyvern",
        "count": [
          1,
          2
        ],
        "rol": "Monturas de guerra"
      },
      {
        "name": "Explorador",
        "count": [
          2,
          3
        ],
        "rol": "Jinetes de wyvern"
      },
      {
        "name": "Mercenario",
        "count": [
          2,
          3
        ],
        "rol": "Apoyo terrestre"
      }
    ],
    "narrativa": "Exploradores que han domado wyverns como monturas de guerra. Coordinación perfecta: los jinetes atacan desde el aire con arcos mientras los mercenarios cortan la retirada en tierra.",
    "tacticas": "Los wyverns vuelan a 80 pies con Aguijón de Cola (veneno CD 15: 24 (7d6)). Los exploradores disparan con Emboscador Natural (ventaja). Los mercenarios con Combatiente Experimentado (+1d6) bloquean la retirada terrestre."
  },
  {
    "id": "medusa_yuan_ti_templo",
    "nombre": "El Templo de la Mirada Venenosa",
    "minCR": 6,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "roles": [
      {
        "name": "Medusa",
        "count": [
          1,
          1
        ],
        "rol": "Gran sacerdotisa"
      },
      {
        "name": "Yuan-ti Malison",
        "count": [
          2,
          3
        ],
        "rol": "Guardia del templo"
      },
      {
        "name": "Yuan-ti Sangre Pura",
        "count": [
          2,
          3
        ],
        "rol": "Iniciados"
      }
    ],
    "narrativa": "Una médusa es la gran sacerdotisa de un templo yuan-ti. Los yuan-ti la veneran como la Serpiente Primordial. A cambio, ella procura no petrificar a sus devotos (generalmente).",
    "tacticas": "Las sangres puras bloquean los flancos para que la médusa tenga ángulo. Los malisons constriñen a quien aparte la vista. La médusa nunca da la cara directamente: esquinas y flancos siempre."
  },
  {
    "id": "naga_drider_sanctum",
    "nombre": "El Sanctum de la Tejedora",
    "minCR": 6,
    "maxCR": 8,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Naga Espíritu",
        "count": [
          1,
          1
        ],
        "rol": "Señora del sanctum"
      },
      {
        "name": "Drider",
        "count": [
          1,
          1
        ],
        "rol": "Guardián"
      },
      {
        "name": "Araña Fásica",
        "count": [
          2,
          3
        ],
        "rol": "Centinelas dimensionales"
      }
    ],
    "narrativa": "Un sanctum codirigido por una naga y un drider. La naga hace los rituales; el drider guarda la puerta. Las arañas fásicas patrullan entre el plano material y etéreo.",
    "tacticas": "El drider ataca con espadas + veneno en la entrada. Las arañas atacan desde el éter (ventaja) y regresan. La naga lanza conjuros de control priorizando objetivos que hayan interrumpido la concentración del drider."
  },
  {
    "id": "gigante_piedra_paso_sagrado",
    "nombre": "El Paso Sagrado",
    "minCR": 6,
    "maxCR": 8,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gigante de Piedra",
        "count": [
          1,
          2
        ],
        "rol": "Guardianes del paso"
      },
      {
        "name": "Galeb Duhr",
        "count": [
          2,
          3
        ],
        "rol": "Centinelas de roca"
      },
      {
        "name": "Bulette",
        "count": [
          1,
          1
        ],
        "rol": "Guardián del subsuelo"
      }
    ],
    "narrativa": "Un paso de montaña sagrado para los gigantes de piedra. Los galeb duhr son sus centinelas y el bulette emerge del suelo como trampa final. El suelo también tiene dientes.",
    "tacticas": "Los galeb duhr usan Falsa Apariencia (parecen rocas: PP CD 20). El bulette emerge por sorpresa en ronda 1 (Salto Letal si Rec. 5-6). Los gigantes lanzan rocas desde posición elevada todo el combate."
  },
  {
    "id": "oni_doppelganger_infiltracion",
    "nombre": "La Infiltración Perfecta",
    "minCR": 7,
    "maxCR": 9,
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Oni",
        "count": [
          1,
          1
        ],
        "rol": "Maestro de disfraces"
      },
      {
        "name": "Doppelganger",
        "count": [
          2,
          3
        ],
        "rol": "Agentes"
      },
      {
        "name": "Veterano de Guerra",
        "count": [
          2,
          3
        ],
        "rol": "Guardias ignorantes"
      }
    ],
    "narrativa": "Un oni reúne a doppelgangers para una infiltración masiva. Los veteranos creen proteger figuras importantes; en realidad protegen impostores. El oni lo organiza todo desde las sombras.",
    "tacticas": "El oni empieza disfrazado. Los doppelgangers suplantan figuras clave. Al revelarse el combate: el oni muestra su forma real. Los veteranos confundidos tienen desventaja 1 turno."
  },
  {
    "id": "yuan_ti_ejercito_campo",
    "nombre": "El Ejército de Dientes",
    "minCR": 7,
    "maxCR": 9,
    "entornos": [
      "mazmorra",
      "pantano"
    ],
    "roles": [
      {
        "name": "Abominación Yuan-ti",
        "count": [
          1,
          1
        ],
        "rol": "General"
      },
      {
        "name": "Yuan-ti Malison",
        "count": [
          2,
          3
        ],
        "rol": "Oficiales"
      },
      {
        "name": "Serpiente Gigante Constrictora",
        "count": [
          1,
          2
        ],
        "rol": "Bestias de guerra"
      }
    ],
    "narrativa": "Una abominación yuan-ti lidera su ejército. Los malisons son oficiales y las serpientes constrictoras bestias de guerra. Una fuerza táctica de escamas y veneno.",
    "tacticas": "Las serpientes aprehenden y estrangulan (17 daño automático/turno). Los malisons constriñen a quien intente liberar a los atrapados. La abominación usa Sugestión para que un PJ ataque a sus aliados en ronda 1."
  },
  {
    "id": "gigante_patrulla_montana",
    "nombre": "La Patrulla de los Ancestros",
    "minCR": 7,
    "maxCR": 9,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gigante de Piedra",
        "count": [
          1,
          1
        ],
        "rol": "Capitán de patrulla"
      },
      {
        "name": "Gigante de Colinas",
        "count": [
          1,
          2
        ],
        "rol": "Guerreros"
      },
      {
        "name": "Oso Búho",
        "count": [
          1,
          2
        ],
        "rol": "Mascotas de los gigantes"
      }
    ],
    "narrativa": "Una patrulla mixta custodia el territorio ancestral de los gigantes. El de piedra es el táctico; los de colinas la fuerza bruta. Los osos búho son mascotas con las que nadie debería meterse.",
    "tacticas": "El gigante de piedra usa Camuflaje en Roca y ataca por sorpresa. Los de colinas lanzan rocas (21 daño). Los osos búho atacan al objetivo más aislado. Formación circular: rodean al grupo."
  },
  {
    "id": "hezrou_invasion_menor",
    "nombre": "La Brecha del Abismo",
    "minCR": 7,
    "maxCR": 9,
    "entornos": [
      "infernal",
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Hezrou (Demonio)",
        "count": [
          1,
          2
        ],
        "rol": "Comandante"
      },
      {
        "name": "Sabueso del Infierno",
        "count": [
          3,
          5
        ],
        "rol": "Avanzadilla"
      },
      {
        "name": "Mephit de Magma",
        "count": [
          3,
          4
        ],
        "rol": "Contaminadores"
      }
    ],
    "narrativa": "Una brecha deja pasar demonios. Los sabuesos emergen primero, los mephits contaminan el terreno y los hezroes son los comandantes de la vanguardia.",
    "tacticas": "Los mephits crean terreno contaminado (mueren explosivos: 2d6 fuego en radio 5 pies). Los sabuesos usan aliento coordinado. Los hezroes activan su Hedor (CD 14 CON o envenenado) al entrar en melé."
  },
  {
    "id": "acechador_asesino_perfectos",
    "nombre": "El Contrato Imposible",
    "minCR": 7,
    "maxCR": 9,
    "entornos": [
      "ciudad",
      "mazmorra",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Acechador Invisible",
        "count": [
          1,
          2
        ],
        "rol": "Cazador etéreo"
      },
      {
        "name": "Asesino",
        "count": [
          1,
          1
        ],
        "rol": "Ejecutor visible"
      },
      {
        "name": "Explorador",
        "count": [
          1,
          2
        ],
        "rol": "Cierre de escape"
      }
    ],
    "narrativa": "La combinación más letal disponible: un acechador invisible localiza y fija, un asesino remata con veneno, exploradores cierran rutas de escape. No hay ángulo seguro.",
    "tacticas": "Los exploradores bloquean salidas con arcos. El acechador (invisible: ventaja garantizada) ataca al flanquear. El asesino espera que el acechador inmovilice para activar Ataque en Astucia con ventaja total (objetivo atacado por invisible = ventaja)."
  },
  {
    "id": "gigante_escarcha_caceria",
    "nombre": "La Gran Cacería del Norte",
    "minCR": 8,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gigante de Escarcha",
        "count": [
          1,
          2
        ],
        "rol": "Maestros de la cacería"
      },
      {
        "name": "Trol",
        "count": [
          1,
          2
        ],
        "rol": "Rastreadores"
      },
      {
        "name": "Lobo de Invierno",
        "count": [
          2,
          4
        ],
        "rol": "Jauría"
      }
    ],
    "narrativa": "Una cacería organizada por gigantes de escarcha. Los trolles rastrean y los lobos de invierno acorralan. Su presa hoy es el grupo. No es personal; es deporte.",
    "tacticas": "Los lobos usan Tácticas de Manada + Aliento de Frío para agrupar. Los trolles regeneran 10 HP/turno (fuego o ácido para detenerlos). Los gigantes lanzan hachas desde distancia. Objetivo: derribar primero, matar después."
  },
  {
    "id": "hidra_pantano_mortal",
    "nombre": "El Pantano de las Siete Bocas",
    "minCR": 8,
    "maxCR": 10,
    "entornos": [
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Hidra",
        "count": [
          1,
          1
        ],
        "rol": "Señora del pantano"
      },
      {
        "name": "Chuul",
        "count": [
          2,
          3
        ],
        "rol": "Guardia"
      },
      {
        "name": "Plesiosaurio",
        "count": [
          1,
          1
        ],
        "rol": "Patrullero acuático"
      }
    ],
    "narrativa": "La hidra más antigua del pantano es adorada por los chuules. El plesiosaurio es su heraldo. Entrar en el pantano sagrado significa ser sacrificado.",
    "tacticas": "Los chuules paralizan en el agua. El plesiosaurio aprehende quien intente cruzar. La hidra ataca con 7 mordiscos (requieren fuego/ácido para no multiplicar cabezas). Terreno acuático ventajoso para todos los no-humanos."
  },
  {
    "id": "vampiro_sequia_ciudad",
    "nombre": "La Sequía de los Vivos",
    "minCR": 8,
    "maxCR": 10,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Vampiro (Señor)",
        "count": [
          1,
          1
        ],
        "rol": "Rey de la noche"
      },
      {
        "name": "Vampiro Secuaz",
        "count": [
          2,
          3
        ],
        "rol": "Progenie"
      },
      {
        "name": "Látigo (Wight)",
        "count": [
          2,
          3
        ],
        "rol": "Chambelanes"
      }
    ],
    "narrativa": "El señor vampiro ha drenado esta ciudad durante décadas. Sus látigos gestionan el día a día y sus secuaces patrullan de noche. Aparece solo cuando algo merece su atención personal.",
    "tacticas": "Los látigos usan Drenaje de Vida (HP máx reducido) desde el inicio. Los secuaces flanquean y aprehenden para el señor. El señor usa Mordisco en objetivos aprehendidos recuperando HP. Luz solar o agua corriente: la escapatoria táctica del grupo."
  },
  {
    "id": "aboleth_lago_mental",
    "nombre": "La Mente del Lago Negro",
    "minCR": 8,
    "maxCR": 10,
    "entornos": [
      "pantano",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Aboleth",
        "count": [
          1,
          1
        ],
        "rol": "Mente ancestral"
      },
      {
        "name": "Will-o-Wisp",
        "count": [
          2,
          3
        ],
        "rol": "Señuelos mentales"
      },
      {
        "name": "Chuul",
        "count": [
          2,
          3
        ],
        "rol": "Guardia esclavizada"
      }
    ],
    "narrativa": "Un aboleth controla un lago negro usando will-o-wisps para atraer presas hacia sus chuules esclavizados. Los wisps son extensiones de su voluntad.",
    "tacticas": "Los wisps atraen al grupo hacia el agua (brillan en patrones: TS SAB CD 13 o compulsión de acercarse). Los chuules esperan en el fondo. El aboleth usa Esclavizar (CD 14) en el primer PJ que entre al agua."
  },
  {
    "id": "gigante_fuego_hielo_alianza",
    "nombre": "La Alianza de Fuego y Hielo",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Gigante de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "General del fuego"
      },
      {
        "name": "Gigante de Escarcha",
        "count": [
          1,
          1
        ],
        "rol": "General del hielo"
      },
      {
        "name": "Elemental de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "Escolta ígnea"
      },
      {
        "name": "Lobo de Invierno",
        "count": [
          2,
          3
        ],
        "rol": "Escolta de hielo"
      }
    ],
    "narrativa": "Una alianza imposible entre fuego y hielo sellada por conveniencia. Los dos gigantes se odian pero tienen un enemigo común. Sus escoltas se evitan mutuamente pero atacan al mismo objetivo.",
    "tacticas": "Fuego + frío simultáneamente hace que ninguna resistencia elemental funcione al 100%. Los lobos usan Aliento de Frío en quienes se acerquen al gigante de escarcha. El elemental daña en melé (quema cuerpo a cuerpo)."
  },
  {
    "id": "gigante_nube_castillo_aliados",
    "nombre": "El Castillo sobre las Nubes",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Gigante de Nube",
        "count": [
          1,
          2
        ],
        "rol": "Señores del castillo"
      },
      {
        "name": "Grifo",
        "count": [
          2,
          4
        ],
        "rol": "Guardia aérea"
      },
      {
        "name": "Dragón Joven de Plata",
        "count": [
          1,
          1
        ],
        "rol": "Aliado honorable"
      }
    ],
    "narrativa": "Un castillo flotante gobernado por gigantes de nube con un dragón de plata como invitado de honor y guardián. Los grifos patrullan. Atacar el castillo significa atacar a todos a la vez.",
    "tacticas": "El dragón usa Cambiaformas si el grupo llega disfrazado. Los grifos interceptan a cualquier intruso aéreo. Los gigantes usan Control del Tiempo y rocas. El dragón usa Aliento de Parálisis para fijar al grupo si el diálogo falla."
  },
  {
    "id": "dragon_plata_corrompido",
    "nombre": "La Caída del Guardián de Plata",
    "minCR": 9,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Dragón Joven de Plata",
        "count": [
          1,
          1
        ],
        "rol": "Guardián corrompido"
      },
      {
        "name": "Antipaladín",
        "count": [
          1,
          1
        ],
        "rol": "El corruptor"
      },
      {
        "name": "Caballero de la Muerte",
        "count": [
          1,
          1
        ],
        "rol": "El vínculo infernal"
      }
    ],
    "narrativa": "Un antipaladín ha corrompido un dragón de plata con meses de manipulación. El caballero de la muerte es el vínculo infernal. El dragón cree proteger inocentes; sirve al mal.",
    "tacticas": "El caballero activa Aura de Odio (+4 daño aliados). El antipaladín usa Smite Oscuro. El dragón usa Aliento de Parálisis para fijar. Si el grupo convence al dragón de su corrupción (TS CAR CD 15): puede cambiar de bando."
  },
  {
    "id": "dragon_rojo_conquista",
    "nombre": "La Conquista del Rey de Fuego",
    "minCR": 10,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "mazmorra",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Dragón Adulto Rojo",
        "count": [
          1,
          1
        ],
        "rol": "Rey conquistador"
      },
      {
        "name": "Capitán Hobgoblin",
        "count": [
          1,
          1
        ],
        "rol": "General"
      },
      {
        "name": "Hobgoblin",
        "count": [
          4,
          6
        ],
        "rol": "Infantería de élite"
      },
      {
        "name": "Gigante de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "Campeón del rey"
      }
    ],
    "narrativa": "El dragón adulto rojo gobierna desde lo alto mientras su ejército de hobgoblins y su campeón gigante de fuego conquistan en su nombre. Han caído tres reinos.",
    "tacticas": "El gigante de fuego lidera la carga. Los hobgoblins usan Ventaja Marcial coordinada. El dragón sobrevuela usando Aliento de Fuego (91 daño, cono 90 pies) sin importar el daño colateral a sus propias tropas."
  },
  {
    "id": "dragon_verde_red_espionaje",
    "nombre": "La Red de la Serpiente Ancestral",
    "minCR": 10,
    "maxCR": 10,
    "entornos": [
      "bosque",
      "pantano",
      "ciudad",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Dragón Adulto Verde",
        "count": [
          1,
          1
        ],
        "rol": "Mente maestra"
      },
      {
        "name": "Rakshasa",
        "count": [
          1,
          1
        ],
        "rol": "Agente político"
      },
      {
        "name": "Doppelganger",
        "count": [
          2,
          3
        ],
        "rol": "Impostores"
      },
      {
        "name": "Abominación Yuan-ti",
        "count": [
          1,
          1
        ],
        "rol": "Brazo ejecutor"
      }
    ],
    "narrativa": "El dragón verde lleva un siglo tejiendo una red de control. El rakshasa es su representante, los doppelgangers sus impostores en puestos clave. El grupo no sabe que el dragón existe hasta que es tarde.",
    "tacticas": "Los doppelgangers están infiltrados desde hace tiempo. El rakshasa usa Dominación de Persona en el PJ líder. La abominación usa Sugestión en ronda 1. El dragón solo aparece cuando todo falla: Gas Venenoso (56, cono 60 pies) desde el aire."
  },
  {
    "id": "dragon_azul_legion",
    "nombre": "La Legión de la Tormenta Eterna",
    "minCR": 10,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Dragón Adulto Azul",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la legión"
      },
      {
        "name": "Gigante de Nube",
        "count": [
          1,
          1
        ],
        "rol": "Controlador del tiempo"
      },
      {
        "name": "Acechador Invisible",
        "count": [
          1,
          2
        ],
        "rol": "Asesinos de la tormenta"
      },
      {
        "name": "Barón Sahuagin",
        "count": [
          1,
          1
        ],
        "rol": "Almirante de flota"
      }
    ],
    "narrativa": "El gigante de nube crea la tormenta, el dragón la domina, los acechadores operan en el caos y los sahuagin atacan por mar. Ningún territorio está a salvo.",
    "tacticas": "El gigante activa Control del Tiempo (relámpagos aleatorios + lluvia). Los acechadores son invisibles en la tormenta. El barón usa Frenesí de Sangre. El dragón usa Aliento de Relámpago (88 daño, línea 90 pies) atravesando toda la formación."
  },
  {
    "id": "licha_ejercito_oscuro",
    "nombre": "El Ejército del Liche Coronado",
    "minCR": 10,
    "maxCR": 10,
    "entornos": [
      "mazmorra",
      "exterior",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Caballero de la Muerte",
        "count": [
          1,
          1
        ],
        "rol": "General"
      },
      {
        "name": "Vampiro (Señor)",
        "count": [
          1,
          1
        ],
        "rol": "Comandante nocturno"
      },
      {
        "name": "Ogro Zombi",
        "count": [
          2,
          3
        ],
        "rol": "Arietes"
      },
      {
        "name": "Esqueleto",
        "count": [
          4,
          6
        ],
        "rol": "Infantería eterna"
      }
    ],
    "narrativa": "Los dos generales del liche: un caballero de la muerte y un señor vampiro. Esta es la primera oleada para probar las capacidades del grupo antes de que el liche intervenga personalmente.",
    "tacticas": "El caballero activa Aura de Odio (+4 daño a todos). El señor usa Encanto de Milenio (CD 19, radio 60 pies). Los ogros zombi tienen Tenacidad No-muerta. Al derrotarlos: el grupo descubre que era solo un test del liche."
  },
  {
    "id": "vampiro_rey_apocalipsis",
    "nombre": "El Apocalipsis de la Noche",
    "minCR": 10,
    "maxCR": 10,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Vampiro (Señor)",
        "count": [
          1,
          1
        ],
        "rol": "Rey de los no-muertos"
      },
      {
        "name": "Caballero de la Muerte",
        "count": [
          1,
          1
        ],
        "rol": "Primer paladín caído"
      },
      {
        "name": "Vampiro Secuaz",
        "count": [
          3,
          4
        ],
        "rol": "Progenie de élite"
      },
      {
        "name": "Banshee",
        "count": [
          1,
          2
        ],
        "rol": "Heraldos"
      }
    ],
    "narrativa": "El rey vampiro eterno ha convocado a su corte completa. El caballero lidera el ejército, la banshee anuncia la llegada y los secuaces garantizan que nadie escape.",
    "tacticas": "La banshee abre con Aullido (CD 13 CON o 0 HP). El caballero ataca con cuatro golpes + Smite Oscuro. Los secuaces aprehenden para el rey. El rey usa Encanto de Milenio (CD 19) y Mordisco en aprehendidos recuperando HP."
  },
  {
    "id": "elementales_ritual",
    "nombre": "El Círculo Elemental",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Elemental de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "Guardián ígneo"
      },
      {
        "name": "Elemental de Tierra",
        "count": [
          1,
          1
        ],
        "rol": "Guardián pétreo"
      }
    ],
    "narrativa": "Dos elementales invocados vigilan un círculo ritual: uno de llama viva, otro de roca animada. Ninguno habla ni negocia, solo cumplen la orden de proteger este lugar.",
    "tacticas": "El elemental de tierra bloquea el paso al frente. El de fuego rodea por los flancos, incendiando lo que toca. Ninguno persigue más allá del límite del círculo."
  },
  {
    "id": "quimera_grifos",
    "nombre": "La Bestia de la Cresta",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Quimera",
        "count": [
          1,
          1
        ],
        "rol": "Depredadora dominante"
      },
      {
        "name": "Grifo",
        "count": [
          1,
          2
        ],
        "rol": "Rivales del mismo territorio"
      }
    ],
    "narrativa": "Una quimera domina la cresta rocosa, tolerando grifos que cazan en su periferia a cambio de dejarle las mejores presas. Cuando algo invade el territorio, ambos atacan, aunque no siempre coordinados.",
    "tacticas": "La quimera abre con su aliento de fuego si el grupo está agrupado. Los grifos atacan en picado sobre los objetivos más aislados. No hay coordinación real entre ambos bandos."
  },
  {
    "id": "cocodrilo_lagartos",
    "nombre": "El Foso de las Fauces",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "pantano"
    ],
    "roles": [
      {
        "name": "Cocodrilo Gigante",
        "count": [
          1,
          1
        ],
        "rol": "Depredador del foso"
      },
      {
        "name": "Hombre Lagarto",
        "count": [
          3,
          5
        ],
        "rol": "Cazadores tribales"
      },
      {
        "name": "Chamán Lagarto",
        "count": [
          1,
          1
        ],
        "rol": "Chamán de la tribu"
      }
    ],
    "narrativa": "Una tribu de hombres lagarto ha domesticado a un cocodrilo gigante como guardián de su foso sagrado. El chamán dirige el ritual mientras los cazadores custodian los accesos.",
    "tacticas": "Los hombres lagarto emboscan desde el agua turbia. El cocodrilo permanece sumergido hasta que alguien se acerca al foso, entonces aprehende y arrastra. El chamán apoya desde la retaguardia."
  },
  {
    "id": "kytons_averno",
    "nombre": "Cadenas del Averno",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Diablo Óseo",
        "count": [
          1,
          1
        ],
        "rol": "Interrogador infernal"
      },
      {
        "name": "Diablo de Cadenas",
        "count": [
          2,
          3
        ],
        "rol": "Verdugos encadenados"
      }
    ],
    "narrativa": "Un diablo óseo ha sido enviado a recuperar un alma fugitiva, escoltado por diablos de cadenas que disfrutan el proceso más de lo necesario. Todo aquí es legalismo infernal: contratos, cadenas y dolor medido con precisión.",
    "tacticas": "Los diablos de cadenas restringen tantos objetivos como pueden antes de que el diablo óseo entre en combate directo. El óseo apunta su aguijón envenenado al PJ que parezca lanzador de conjuros."
  },
  {
    "id": "gorila_selva",
    "nombre": "El Rey de la Jungla Perdida",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Gorila Gigante",
        "count": [
          1,
          1
        ],
        "rol": "Rey de la manada"
      },
      {
        "name": "Oso Búho",
        "count": [
          1,
          2
        ],
        "rol": "Bestias subordinadas"
      }
    ],
    "narrativa": "En una selva olvidada, un gorila gigante de fuerza descomunal ha sometido a osos búho para que actúen como su guardia personal. Nadie que entra en su claro sale sin pelear.",
    "tacticas": "El gorila lanza rocas antes de cerrar distancia, luego usa sus puñetazos para derribar formaciones. Los osos búho flanquean, aprovechando que nunca pueden ser sorprendidos."
  },
  {
    "id": "xorn_emboscada",
    "nombre": "El Tesoro que Muerde",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Xorn",
        "count": [
          1,
          2
        ],
        "rol": "Emboscada de roca viva"
      }
    ],
    "narrativa": "Los xorn se camuflan entre montones de tesoro o formaciones rocosas, esperando a que alguien se acerque lo suficiente a las gemas o monedas que pueden oler a través de la piedra.",
    "tacticas": "Permanecen inmóviles, indistinguibles de la roca, hasta que una criatura está a 5 pies del tesoro. Atacan por sorpresa y se retiran excavando si el combate se pone feo — la tierra sólida no les detiene."
  },
  {
    "id": "aparecidos_salon",
    "nombre": "El Salón de los Aparecidos",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Aparecido (Wraith)",
        "count": [
          1,
          1
        ],
        "rol": "Alma vengativa"
      },
      {
        "name": "Espectro",
        "count": [
          2,
          3
        ],
        "rol": "Sirvientes drenados"
      }
    ],
    "narrativa": "Un aparecido ha reunido espectros menores como una corte de sombras. Todos comparten el mismo resentimiento: fueron traicionados por los vivos, y ahora drenan la vida de cualquiera que entre.",
    "tacticas": "El aparecido usa su forma incorpórea para atravesar muros y atacar por sorpresa. Los espectros rodean a los objetivos aislados, priorizando reducir el HP máximo del grupo antes de que puedan descansar."
  },
  {
    "id": "monticulo_pantano",
    "nombre": "Lo que Despertó en el Fango",
    "minCR": 4,
    "maxCR": 6,
    "entornos": [
      "pantano",
      "bosque"
    ],
    "roles": [
      {
        "name": "Montículo Ambulante",
        "count": [
          1,
          1
        ],
        "rol": "Depredador vegetal"
      }
    ],
    "narrativa": "Algo que parecía compost y ramas muertas se mueve. El montículo ambulante ha estado inmóvil durante años, absorbiendo nutrientes del pantano, hasta que algo cálido y vivo se acercó demasiado.",
    "tacticas": "Permanece completamente inmóvil hasta que una criatura está a 5 pies (sorpresa garantizada). Si aprehende a alguien, prioriza asfixiarlo antes de atacar a otros objetivos."
  },
  {
    "id": "salamandras_forja",
    "nombre": "La Guarnición de Fuego",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Salamandra",
        "count": [
          2,
          3
        ],
        "rol": "Guarnición ígnea"
      },
      {
        "name": "Elemental de Fuego",
        "count": [
          1,
          1
        ],
        "rol": "Comandante elemental"
      }
    ],
    "narrativa": "Salamandras al servicio de un elemental de fuego más poderoso patrullan esta cámara ardiente, en perfecta armonía con las llamas que las rodean.",
    "tacticas": "Las salamandras rodean con sus lanzas, aprehendiendo con el coletazo a quien se acerque. El elemental de fuego se mantiene en el centro del calor, incendiando el terreno con cada movimiento."
  },
  {
    "id": "vrocks_incursion",
    "nombre": "La Incursión del Abismo",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "infernal",
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Vrock (Demonio Buitre)",
        "count": [
          2,
          3
        ],
        "rol": "Escuadrón de asalto"
      }
    ],
    "narrativa": "Una bandada de vrocks ha cruzado desde el Abismo, atraída por el olor a violencia. No tienen plan ni disciplina, solo el deseo de destruir todo lo que encuentren antes de que algo más fuerte los reclame.",
    "tacticas": "Abren con Chillido para aturdir en masa, luego usan Esporas antes de cerrar cuerpo a cuerpo. Sin coordinación real: cada vrock ataca al objetivo más cercano."
  },
  {
    "id": "gigante_tormenta_costa",
    "nombre": "El Señor de la Tormenta Eterna",
    "minCR": 10,
    "maxCR": 13,
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Gigante de Tormenta",
        "count": [
          1,
          1
        ],
        "rol": "Señor de la costa"
      },
      {
        "name": "Behir",
        "count": [
          1,
          1
        ],
        "rol": "Bestia de guardia"
      }
    ],
    "narrativa": "Un gigante de tormenta gobierna un archipiélago remoto, con un behir domesticado como guardián de su fortaleza costera. Ninguno de los dos teme a nada que camine sobre dos piernas.",
    "tacticas": "El behir ataca primero desde el agua, intentando tragar al objetivo más débil. El gigante lanza rocas desde la distancia y solo cierra cuerpo a cuerpo cuando el grupo ya está debilitado."
  },
  {
    "id": "diablos_puas_pozo",
    "nombre": "El Pozo de las Púas",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Diablo de Púas",
        "count": [
          2,
          3
        ],
        "rol": "Torturadores infernales"
      }
    ],
    "narrativa": "Diablos de púas patrullan este pozo como verdugos de un pacto roto. Cada herida que infligen añade una nueva púa a su piel, trofeo de una alma ya cobrada.",
    "tacticas": "Se lanzan al cuerpo a cuerpo sin miedo, confiando en su piel de púas para castigar a quien los golpee de cerca. Rodean primero al lanzador de conjuros."
  },
  {
    "id": "tiburon_naufragio",
    "nombre": "Las Fauces del Naufragio",
    "minCR": 3,
    "maxCR": 6,
    "entornos": [
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Tiburón Gigante",
        "count": [
          1,
          2
        ],
        "rol": "Depredador de aguas abiertas"
      }
    ],
    "narrativa": "Restos de un naufragio atraen a tiburones gigantes que ya han aprendido que los barcos traen comida. Atacan desde abajo, sin previo aviso.",
    "tacticas": "Permanecen ocultos bajo la superficie hasta que alguien cae al agua o se acerca demasiado a la borda. Se ceban en el objetivo más herido gracias a su Frenesí de sangre."
  },
  {
    "id": "dragon_verde_manipulador",
    "nombre": "La Diplomacia del Veneno",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Dragón Joven Verde",
        "count": [
          1,
          1
        ],
        "rol": "Titiritero venenoso"
      },
      {
        "name": "Hombre Lagarto",
        "count": [
          2,
          4
        ],
        "rol": "Sirvientes engañados"
      }
    ],
    "narrativa": "Un dragón verde joven se hace pasar por protector de una tribu de hombres lagarto, alimentando su ego con mentiras mientras drena los recursos del territorio para sí mismo.",
    "tacticas": "El dragón ataca con su aliento venenoso desde la distancia antes de que nadie sepa que está ahí. Los hombres lagarto luchan de verdad, convencidos de que defienden algo justo."
  },
  {
    "id": "genios_pacto_elemental",
    "nombre": "El Pacto de los Genios",
    "minCR": 9,
    "maxCR": 12,
    "entornos": [
      "infernal",
      "exterior",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Efreeti",
        "count": [
          1,
          1
        ],
        "rol": "Señor del fuego"
      },
      {
        "name": "Djinni",
        "count": [
          1,
          1
        ],
        "rol": "Rival del aire"
      }
    ],
    "narrativa": "Un efreeti y un djinni, atrapados juntos por una maldición compartida, se odian pero necesitan cooperar para sobrevivir. Cualquier intruso es la oportunidad perfecta para que ambos demuestren cuál es superior.",
    "tacticas": "Compiten entre ellos casi tanto como atacan al grupo: el efreeti lanza fuego a distancia, el djinni intenta atrapar con su torbellino. Ninguno ayuda al otro si cae."
  },
  {
    "id": "remorhaz_hielo_eterno",
    "nombre": "El Gusano del Hielo Eterno",
    "minCR": 9,
    "maxCR": 12,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Remorhaz",
        "count": [
          1,
          1
        ],
        "rol": "Terror bajo el hielo"
      }
    ],
    "narrativa": "Bajo capas de hielo permanente, un remorhaz caza sin descanso, atraído por el calor corporal de cualquier criatura viva que cruce su territorio helado.",
    "tacticas": "Ataca emergiendo del hielo por sorpresa, mordiendo y aprehendiendo al objetivo que más calor irradie. No suelta presa hasta matar o ser forzado a hacerlo."
  },
  {
    "id": "elementales_tormenta_costera",
    "nombre": "Los Elementales de la Tormenta",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "pantano",
      "exterior"
    ],
    "roles": [
      {
        "name": "Elemental de Agua",
        "count": [
          1,
          1
        ],
        "rol": "Guardián de las profundidades"
      },
      {
        "name": "Elemental de Aire",
        "count": [
          1,
          1
        ],
        "rol": "Guardián del cielo"
      }
    ],
    "narrativa": "Dos elementales rivales custodian la misma costa: uno emerge del mar embravecido, el otro desciende como viento huracanado. Ni siquiera se hablan entre ellos, pero ambos atacan a cualquier intruso.",
    "tacticas": "El elemental de agua intenta aprehender y arrastrar hacia el mar a quien se acerque a la orilla. El de aire ataca desde el cielo y usa su torbellino contra los grupos compactos."
  },
  {
    "id": "roper_trampa",
    "nombre": "La Trampa Viviente",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Roper",
        "count": [
          1,
          1
        ],
        "rol": "Depredador camuflado"
      }
    ],
    "narrativa": "En esta cámara, una 'formación rocosa' lleva siglos esperando. El roper ha aprendido a distinguir el sonido de pasos cautelosos del de los descuidados, y prefiere estos últimos.",
    "tacticas": "Permanece inmóvil hasta que alguien está a 5 pies (sorpresa garantizada). Usa sus zarcillos a distancia para arrastrar a los rezagados antes de que el grupo pueda reaccionar."
  },
  {
    "id": "bruja_suenos_robados",
    "nombre": "La Bruja de los Sueños Robados",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Bruja de la Noche (Night Hag)",
        "count": [
          1,
          1
        ],
        "rol": "Ladrona de sueños"
      },
      {
        "name": "Cultista",
        "count": [
          3,
          5
        ],
        "rol": "Devotos hipnotizados"
      },
      {
        "name": "Fanático Cultista",
        "count": [
          1,
          1
        ],
        "rol": "Sacerdote corrupto"
      }
    ],
    "narrativa": "Una bruja de la noche se hace pasar por sacerdotisa de un culto urbano, alimentándose de los sueños de sus devotos más entregados. El fanático dirige los rituales sin saber lo que ocurre tras el altar.",
    "tacticas": "Los cultistas se sacrifican sin dudar por su 'sacerdotisa'. La bruja se mantiene oculta mientras puede, y usa su cambio de forma para huir si el combate se pone en su contra."
  },
  {
    "id": "gladiador_arena",
    "nombre": "El Campeón de la Arena",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "ciudad"
    ],
    "roles": [
      {
        "name": "Gladiador",
        "count": [
          1,
          1
        ],
        "rol": "Campeón invicto"
      },
      {
        "name": "Guardia",
        "count": [
          2,
          4
        ],
        "rol": "Seguridad de la arena"
      }
    ],
    "narrativa": "El campeón invicto de la arena local no ha perdido un combate en años, y sus guardias se aseguran de que las reglas siempre jueguen a su favor.",
    "tacticas": "El gladiador se centra en un objetivo a la vez, usando su escudo para derribar antes de rematar. Los guardias contienen a los demás para que la 'pelea justa' nunca lo sea."
  },
  {
    "id": "guardianes_templo",
    "nombre": "Los Guardianes del Templo Perdido",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "mazmorra",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Naga Guardiana",
        "count": [
          1,
          1
        ],
        "rol": "Guardiana ancestral"
      },
      {
        "name": "Coatl",
        "count": [
          1,
          2
        ],
        "rol": "Centinelas aladas"
      }
    ],
    "narrativa": "Un templo olvidado sigue protegido por sus guardianes originales: una naga de intención noble que nunca abandonó su puesto, y coatls que vigilan desde las alturas.",
    "tacticas": "No atacan primero si se les ofrece una razón legítima para estar ahí, pero si el grupo profana el templo o roba algo, luchan sin cuartel para expulsarlos."
  },
  {
    "id": "dragon_azul_desierto",
    "nombre": "La Tormenta de Arena Viviente",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Dragón Joven Azul",
        "count": [
          1,
          1
        ],
        "rol": "Señor de las dunas"
      }
    ],
    "narrativa": "Bajo las dunas, un dragón azul joven ha convertido la arena en su cazadero personal. Siente las vibraciones de pasos a través de la tierra mucho antes de que alguien lo vea.",
    "tacticas": "Se excava bajo tierra y emerge por sorpresa cerca del objetivo más aislado. Prefiere su aliento de relámpago contra grupos agrupados antes de exponerse en cuerpo a cuerpo."
  },
  {
    "id": "dragon_rojo_forja",
    "nombre": "El Tesoro del Volcán",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Dragón Joven Rojo",
        "count": [
          1,
          1
        ],
        "rol": "Señor del volcán"
      },
      {
        "name": "Salamandra",
        "count": [
          1,
          2
        ],
        "rol": "Sirvientes ígneos"
      }
    ],
    "narrativa": "Un dragón rojo joven gobierna una antigua forja volcánica, con salamandras que le sirven a cambio de protección. El calor de su guarida es casi insoportable incluso antes de que ataque.",
    "tacticas": "El dragón ataca desde el aire con su aliento de fuego mientras las salamandras cierran el paso con sus lanzas. Nunca se arriesga en cuerpo a cuerpo mientras tenga aliento disponible."
  },
  {
    "id": "legion_averno",
    "nombre": "La Legión del Averno",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Cornudo (Horned Devil)",
        "count": [
          1,
          1
        ],
        "rol": "Comandante de legión"
      },
      {
        "name": "Diablo de Púas",
        "count": [
          2,
          3
        ],
        "rol": "Tropa de choque"
      }
    ],
    "narrativa": "Un cornudo dirige una escuadra de diablos de púas en una incursión disciplinada, para los estándares infernales. Todo movimiento está calculado; nada se deja al caos.",
    "tacticas": "El cornudo se mantiene atrás lanzando fuego a distancia mientras los diablos de púas rodean cuerpo a cuerpo. Si uno cae, otro ocupa su posición sin dudar."
  },
  {
    "id": "trono_carrona",
    "nombre": "El Trono de Carroña",
    "minCR": 9,
    "maxCR": 13,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Nalfeshnee (Demonio Jabalí)",
        "count": [
          1,
          1
        ],
        "rol": "Príncipe menor del Abismo"
      },
      {
        "name": "Vrock (Demonio Buitre)",
        "count": [
          2,
          3
        ],
        "rol": "Cortesanos carroñeros"
      }
    ],
    "narrativa": "Un nalfeshnee ha reclamado este rincón como su corte, rodeado de vrocks que le sirven por miedo más que por lealtad. Su aura de terror precede cualquier combate.",
    "tacticas": "El nalfeshnee usa su Aura de horror antes de comprometerse, dejando que los vrocks desgasten al grupo primero. Se teletransporta para reposicionarse si el combate se le complica."
  },
  {
    "id": "otyugh_pozo",
    "nombre": "El Pozo que Respira",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Otyugh",
        "count": [
          1,
          1
        ],
        "rol": "Habitante del vertedero"
      }
    ],
    "narrativa": "En el fondo de un pozo de desechos, algo se mueve entre la basura y los huesos. El otyugh lleva tanto tiempo ahí que ya nadie recuerda cuándo llegó.",
    "tacticas": "Permanece sumergido entre la inmundicia hasta que algo se acerca al borde. Aprehende con el mordisco y usa los tentáculos para infectar a quien intente huir."
  },
  {
    "id": "drow_emboscada",
    "nombre": "La Emboscada del Inframundo",
    "minCR": 5,
    "maxCR": 9,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Sacerdotisa Drow de Lolth",
        "count": [
          1,
          1
        ],
        "rol": "Líder ritual"
      },
      {
        "name": "Guerrero Élite Drow",
        "count": [
          3,
          4
        ],
        "rol": "Escolta de la casa"
      }
    ],
    "narrativa": "Una patrulla drow ha salido de las profundidades para castigar una incursión en su territorio. La sacerdotisa dirige desde la retaguardia mientras sus guerreros abren camino.",
    "tacticas": "Los guerreros usan sigilo y veneno para debilitar antes del combate abierto. La sacerdotisa apoya con conjuros y se retira si la escolta cae, priorizando sobrevivir para informar a la casa."
  },
  {
    "id": "grieta_caos",
    "nombre": "La Grieta del Caos",
    "minCR": 5,
    "maxCR": 9,
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Slaad Rojo",
        "count": [
          1,
          2
        ],
        "rol": "Portador de huevos"
      },
      {
        "name": "Slaad Azul",
        "count": [
          1,
          1
        ],
        "rol": "Depredador dominante"
      }
    ],
    "narrativa": "Una grieta hacia Limbo se ha abierto, y con ella han llegado slaads. No tienen plan, jerarquía ni objetivo más allá de propagar el caos y sus huevos en cualquier carne viva cercana.",
    "tacticas": "Atacan sin coordinación, cada uno por su cuenta. Priorizan implantar huevos en el mayor número de objetivos posible antes de que el combate termine."
  },
  {
    "id": "infiltrado_verde",
    "nombre": "El Infiltrado de Piel Verde",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Slaad Verde",
        "count": [
          1,
          1
        ],
        "rol": "Infiltrado disfrazado"
      }
    ],
    "narrativa": "A diferencia de sus parientes, este slaad verde ha aprendido a imitar el habla y las costumbres civilizadas, lo suficiente para infiltrarse sin levantar sospechas, hasta que decide que ya no le hace falta fingir.",
    "tacticas": "Intenta engañar y negociar mientras puede sacar ventaja. Si es descubierto o acorralado, abandona cualquier pretensión y ataca sin piedad."
  },
  {
    "id": "mirada_bodak",
    "nombre": "La Mirada que Mata",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "infernal"
    ],
    "roles": [
      {
        "name": "Bodak",
        "count": [
          1,
          2
        ],
        "rol": "Superviviente maldito"
      }
    ],
    "narrativa": "Lo que una vez fue una persona quedó consumido por un horror indescriptible, y ahora solo queda una cáscara reseca que odia toda la vida a la que ya no pertenece.",
    "tacticas": "Se mantiene en las sombras, evitando la luz. Usa su mirada de la muerte contra quien tenga más cerca antes de comprometerse al cuerpo a cuerpo."
  },
  {
    "id": "golem_arcilla_boveda",
    "nombre": "El Guardián de Arcilla",
    "minCR": 6,
    "maxCR": 10,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "Golem de Arcilla",
        "count": [
          1,
          1
        ],
        "rol": "Guardián de la bóveda"
      }
    ],
    "narrativa": "Moldeado para proteger una bóveda o santuario, este golem de arcilla ha superado ya varias generaciones de intrusos. Ninguno volvió a contar la historia.",
    "tacticas": "Ataca al primero que cruce la línea que su creador le marcó. Si cae por debajo de la mitad de sus HP, existe el riesgo de que entre en furia y ataque a cualquiera, aliados incluidos."
  },
  {
    "id": "angel_caido",
    "nombre": "El Ángel en Cadenas",
    "minCR": 8,
    "maxCR": 12,
    "entornos": [
      "infernal",
      "cualquiera"
    ],
    "roles": [
      {
        "name": "Deva",
        "count": [
          1,
          1
        ],
        "rol": "Guardián corrompido"
      }
    ],
    "narrativa": "Un deva fue capturado y encadenado por un poder oscuro hace mucho tiempo, obligado a servir como guardián en contra de su naturaleza. Su mirada aún guarda algo de tristeza, pero sus mazas no dudan.",
    "tacticas": "Lucha con toda su fuerza celestial, sin poder resistirse a las órdenes que lo atan. Si el grupo consigue liberarlo de su cautiverio (a discreción del DM), podría convertirse en un aliado inesperado."
  },
  {
    "id": "senor_bandido_oso",
    "nombre": "El Señor Bandido del Bosque",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "bosque"
    ],
    "roles": [
      {
        "name": "Hombre Oso",
        "count": [
          1,
          1
        ],
        "rol": "Líder secreto"
      },
      {
        "name": "Bandido",
        "count": [
          3,
          5
        ],
        "rol": "Banda sin saber la verdad"
      },
      {
        "name": "Capitán Bandido",
        "count": [
          1,
          1
        ],
        "rol": "Lugarteniente humano"
      }
    ],
    "narrativa": "El líder de esta banda de bandidos oculta un secreto: es un hombre oso que solo se transforma cuando la situación lo exige. Sus hombres lo siguen por miedo y respeto, sin saber exactamente por qué nunca pierde una pelea.",
    "tacticas": "El líder permanece en forma humana mientras pueda, dejando que los bandidos luchen primero. Solo se transforma si el combate se pone realmente feo, sorprendiendo a todos, incluidos sus propios hombres."
  },
  {
    "id": "hag_anis_pantano",
    "nombre": "La Garra del Pantano",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "pantano",
      "bosque"
    ],
    "roles": [
      {
        "name": "Verruga Anís",
        "count": [
          1,
          1
        ],
        "rol": "Depredadora solitaria"
      }
    ],
    "narrativa": "En lo más profundo del pantano vive una verruga anís que se alimenta de viajeros perdidos. Su fuerza bruta es tan temible como su astucia para atraer presas con niebla mágica.",
    "tacticas": "Usa niebla para desorientar antes de atacar. Prefiere agarrar con ambas garras y aplastar a un único objetivo hasta matarlo antes de pasar al siguiente."
  },
  {
    "id": "dragon_negro_cienaga",
    "nombre": "El Señor de la Ciénaga Podrida",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "pantano",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Dragón Joven Negro",
        "count": [
          1,
          1
        ],
        "rol": "Tirano del pantano"
      },
      {
        "name": "Hombre Lagarto",
        "count": [
          2,
          3
        ],
        "rol": "Súbditos sometidos"
      }
    ],
    "narrativa": "Un dragón negro joven ha convertido una ciénaga podrida en su dominio personal, sometiendo a una tribu de hombres lagarto que le rinden tributo por miedo, no por lealtad.",
    "tacticas": "Ataca desde el agua o el aire con su aliento ácido, retirándose si el combate se complica. Los hombres lagarto luchan porque no tienen alternativa, no porque quieran morir por su 'señor'."
  },
  {
    "id": "gelugon_pacto",
    "nombre": "El Contable del Averno",
    "minCR": 7,
    "maxCR": 10,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Diablo de Hielo",
        "count": [
          1,
          1
        ],
        "rol": "Ejecutor de contratos"
      },
      {
        "name": "Diablo de Cadenas",
        "count": [
          1,
          2
        ],
        "rol": "Cobradores"
      }
    ],
    "narrativa": "Un diablo de hielo audita cada alma que pasa por este cruce del Averno, con diablos de cadenas como su escolta de cobro. Todo aquí es contrato, papeleo y castigo, sin excepciones.",
    "tacticas": "El diablo de hielo usa su cola para inmovilizar en hielo a los objetivos peligrosos primero. Los diablos de cadenas restringen a los demás mientras dure el combate."
  },
  {
    "id": "roc_montana",
    "nombre": "El Ave que Oscurece el Sol",
    "minCR": 8,
    "maxCR": 11,
    "entornos": [
      "exterior",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Roc",
        "count": [
          1,
          1
        ],
        "rol": "Depredador de las alturas"
      }
    ],
    "narrativa": "Un roc ha anidado en un pico inaccesible, y su sombra sobre el valle es motivo suficiente para que las caravanas cambien de ruta. No caza por maldad, simplemente todo lo que ve pequeño es comida.",
    "tacticas": "Ataca en picado desde gran altura. Si consigue agarrar a alguien con sus garras, intenta alzar el vuelo para dejarlo caer o llevárselo al nido."
  },
  {
    "id": "gusano_purpura_tunel",
    "nombre": "Lo que Excava en las Profundidades",
    "minCR": 10,
    "maxCR": 15,
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Gusano Púrpura",
        "count": [
          1,
          1
        ],
        "rol": "Terror subterráneo"
      }
    ],
    "narrativa": "Algo enorme se mueve bajo tierra, y los túneles que deja a su paso son lo bastante anchos como para que pase una carreta. El gusano púrpura no tiene malicia: solo hambre, y todo lo que encuentra en su camino es comida potencial.",
    "tacticas": "Emerge del suelo por sorpresa y ataca con su mordisco antes de intentar tragar al objetivo más grande. Su aguijón envenenado remata a quien no pueda escapar."
  },
  {
    "id": "marilith_legion",
    "nombre": "La General de Seis Brazos",
    "minCR": 11,
    "maxCR": 15,
    "entornos": [
      "infernal",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Marilith (Demonio Serpiente)",
        "count": [
          1,
          1
        ],
        "rol": "General del Abismo"
      },
      {
        "name": "Vrock (Demonio Buitre)",
        "count": [
          2,
          3
        ],
        "rol": "Tropas de asalto"
      }
    ],
    "narrativa": "Una marilith comanda un destacamento del Abismo con precisión militar aterradora: sus seis brazos empuñan seis espadas, y ninguno de sus movimientos es descuidado. Los vrocks que la siguen le temen casi tanto como a los enemigos.",
    "tacticas": "La marilith se lanza al centro del combate, atacando a múltiples objetivos cada turno sin perder ninguna abertura. Los vrocks aturden y desgastan desde los flancos mientras ella remata."
  },
  {
    "id": "slaad_muerte_ritual",
    "nombre": "El Ritual de la Extinción",
    "minCR": 11,
    "maxCR": 15,
    "entornos": [
      "mazmorra",
      "exterior"
    ],
    "roles": [
      {
        "name": "Slaad de la Muerte",
        "count": [
          1,
          1
        ],
        "rol": "Verdugo del Limbo"
      }
    ],
    "narrativa": "Un slaad de la muerte ha llegado para poner fin a algo que otros slaads empezaron sin terminar. Su presencia distorsiona la realidad cercana, y hasta el caos parece temerle un poco.",
    "tacticas": "Ataca con una furia metódica poco habitual en su especie, priorizando eliminar amenazas mágicas antes que a los combatientes cuerpo a cuerpo. Se regenera constantemente salvo que el daño sea ácido."
  },
  {
    "id": "golem_hueso_escolta",
    "nombre": "El Salón de los Huesos Animados",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "El Gólem de Hueso",
        "count": [
          1,
          1
        ],
        "rol": "Jefe"
      },
      {
        "name": "Esqueleto",
        "count": [
          6,
          8
        ],
        "rol": "Guardia ósea"
      },
      {
        "name": "Basilisco",
        "count": [
          1,
          2
        ],
        "rol": "Guardián pétreo"
      }
    ],
    "narrativa": "El gólem de hueso no está solo: ha animado los restos de todos los que fallaron antes en detenerlo, y comparte cámara con un basilisco al que nadie se atreve a mirar dos veces. Cada esqueleto se mueve con la misma voluntad prestada que anima al gólem.",
    "tacticas": "El gólem se planta al frente como muro, mientras los esqueletos rodean por los flancos y el basilisco espera agazapado, listo para petrificar a quien baje la guardia. Si el gólem cae, el resto sigue luchando por inercia."
  },
  {
    "id": "duquesa_umbral_corte",
    "nombre": "La Corte Encantada de la Duquesa",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "ciudad",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Duquesa Umbral",
        "count": [
          1,
          1
        ],
        "rol": "Jefa"
      },
      {
        "name": "Fanático Cultista",
        "count": [
          2,
          2
        ],
        "rol": "Consejeros corruptos"
      },
      {
        "name": "Cultista",
        "count": [
          5,
          7
        ],
        "rol": "Corte encantada"
      }
    ],
    "narrativa": "La Duquesa Umbral no gobierna sola: mantiene una corte de mortales hechizados que creen servir a una noble legítima, dirigidos por dos fanáticos que ya no recuerdan sus propios nombres. Nadie en la sala sabe que están muertos en vida.",
    "tacticas": "Los cultistas se interponen entre la Duquesa y cualquier amenaza, sin cuestionar la orden. Ella se mantiene en la retaguardia mientras puede, usando su encanto y su escape infernal si el combate se le complica."
  },
  {
    "id": "zargoth_manada",
    "nombre": "El Devorador y su Jauría",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "roles": [
      {
        "name": "Zargoth el Devorador",
        "count": [
          1,
          1
        ],
        "rol": "Jefe"
      },
      {
        "name": "Hiena Gigante",
        "count": [
          4,
          5
        ],
        "rol": "Jauría hambrienta"
      },
      {
        "name": "Hombre Lobo",
        "count": [
          2,
          3
        ],
        "rol": "Cazadores de la manada"
      }
    ],
    "narrativa": "Zargoth no caza solo: ha reunido una jauría de hienas gigantes y un par de hombres lobo que respetan su hambre insaciable. Ninguno le es leal, pero todos comparten presa.",
    "tacticas": "Las hienas y los hombres lobo rodean y aíslan a los objetivos más débiles mientras Zargoth se centra en el más peligroso. Si Zargoth cae, la jauría puede huir o volverse errática, a discreción del DM."
  },
  {
    "id": "sepulturero_cripta",
    "nombre": "La Cripta Profanada",
    "minCR": 5,
    "maxCR": 8,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "El Sepulturero sin Nombre",
        "count": [
          1,
          1
        ],
        "rol": "Jefe"
      },
      {
        "name": "Ghoul",
        "count": [
          3,
          5
        ],
        "rol": "Ayudantes consumidos"
      },
      {
        "name": "Ghast",
        "count": [
          1,
          2
        ],
        "rol": "Profanador mayor"
      }
    ],
    "narrativa": "El sepulturero no trabaja solo: los ghouls que rondan esta cripta fueron una vez sus 'ayudantes' voluntarios, y un ghast más viejo que ninguno los vigila desde las sombras, antes de que el hambre los consumiera por completo.",
    "tacticas": "Los ghouls y el ghast atacan primero, intentando paralizar con sus garras antes de que el sepulturero se una al combate cuerpo a cuerpo. Si el combate se alarga, recuerda que puede invocar más zombis con su propia acción."
  },
  {
    "id": "coloso_cadenas_prision",
    "nombre": "La Prisión que Camina",
    "minCR": 6,
    "maxCR": 9,
    "entornos": [
      "mazmorra",
      "ciudad"
    ],
    "roles": [
      {
        "name": "El Coloso de Cadenas",
        "count": [
          1,
          1
        ],
        "rol": "Jefe"
      },
      {
        "name": "Guardia",
        "count": [
          4,
          6
        ],
        "rol": "Carceleros corrompidos"
      },
      {
        "name": "Jefe Bugbear",
        "count": [
          1,
          1
        ],
        "rol": "Capataz de la prisión"
      }
    ],
    "narrativa": "Antes de convertirse en el coloso, esta prisión tenía carceleros humanos, y algunos siguen aquí, corrompidos por años de servir a algo que ya no es humano, liderados por un capataz bugbear que disfruta el trabajo más de lo necesario.",
    "tacticas": "Los carceleros usan tácticas cobardes: ballestas desde la distancia, huida si algo sale mal. El coloso avanza sin prisa, confiando en sus cadenas para atrapar a quien intente perseguir a sus subordinados."
  },
  {
    "id": "grick_enjambre_medio",
    "nombre": "El Enjambre de Grillos de Piedra",
    "minCR": 2,
    "maxCR": 5,
    "entornos": [
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Grick",
        "count": [
          4,
          6
        ],
        "rol": "Emboscadores camuflados"
      }
    ],
    "narrativa": "Lo que parecen grietas en la roca son en realidad gricks enroscados, indistinguibles de la piedra hasta que atacan. Cazan en grupo, aunque no coordinan más allá del instinto compartido.",
    "tacticas": "Permanecen inmóviles hasta que alguien pasa a su alcance. Atacan por sorpresa y se repliegan hacia grietas más estrechas si el combate se pone en su contra, donde los PJs grandes no pueden seguirlos."
  },
  {
    "id": "ettercap_nido_dificil",
    "nombre": "El Nido Colgante",
    "minCR": 3,
    "maxCR": 6,
    "entornos": [
      "bosque",
      "mazmorra"
    ],
    "roles": [
      {
        "name": "Ettercap",
        "count": [
          2,
          3
        ],
        "rol": "Tejedores del nido"
      },
      {
        "name": "Manto Oscuro",
        "count": [
          3,
          4
        ],
        "rol": "Centinelas colgantes"
      }
    ],
    "narrativa": "Los ettercaps han tejido un nido denso en el techo de esta cámara, compartiéndolo con mantos oscuros que cuelgan como estalactitas hasta que algo cálido pasa debajo.",
    "tacticas": "Los mantos oscuros atacan primero desde arriba, agarrando y cegando. Los ettercaps usan telaraña a distancia para restringir antes de cerrar con mordisco envenenado."
  },
  {
    "id": "desplazadoras_pudin_mortal",
    "nombre": "El Foso de la Disolución",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "mazmorra",
      "bosque"
    ],
    "roles": [
      {
        "name": "Bestia Desplazadora",
        "count": [
          3,
          4
        ],
        "rol": "Depredadoras del foso"
      },
      {
        "name": "Pudin Negro",
        "count": [
          1,
          1
        ],
        "rol": "Horror disolvente"
      },
      {
        "name": "Grick",
        "count": [
          2,
          2
        ],
        "rol": "Emboscadores de apoyo"
      }
    ],
    "narrativa": "Un foso natural se ha convertido en territorio compartido de bestias desplazadoras y algo mucho peor: un pudin negro que corroe cualquier arma que lo toque. Los gricks aprovechan el caos para emboscar desde los bordes.",
    "tacticas": "Las bestias desplazadoras confunden con su ilusión de posición mientras atacan en grupo. El pudin negro avanza lento pero imparable, corroyendo el equipo de quien lo golpee sin pensar. Los gricks rematan a los aislados."
  },
  {
    "id": "camada_mixta_mortal",
    "nombre": "La Guarida Compartida",
    "minCR": 4,
    "maxCR": 7,
    "entornos": [
      "bosque",
      "exterior"
    ],
    "roles": [
      {
        "name": "Ogro",
        "count": [
          3,
          4
        ],
        "rol": "Músculo bruto"
      },
      {
        "name": "Bestia Desplazadora",
        "count": [
          2,
          3
        ],
        "rol": "Cazadoras veloces"
      },
      {
        "name": "Grick",
        "count": [
          2,
          3
        ],
        "rol": "Emboscadores"
      }
    ],
    "narrativa": "Una alianza poco natural entre ogros, bestias desplazadoras y gricks comparte una guarida por pura conveniencia: los ogros son demasiado brutos para notar que los demás los usan de distracción.",
    "tacticas": "Los ogros cargan al frente sin sutileza, absorbiendo la atención del grupo. Mientras tanto, las bestias desplazadoras y los gricks atacan desde ángulos que su ilusión y camuflaje hacen casi imposibles de anticipar."
  }
];

export const BESTIARY_BY_KEY: Record<string, BestiaryMonster> = (() => {
  const map: Record<string, BestiaryMonster> = {};
  for (const m of BESTIARY) {
    map[normalizeMonsterKey(m.name)] = m;
  }
  return map;
})();

export function findBestiaryMonster(name: string): BestiaryMonster | undefined {
  const k = normalizeMonsterKey(name);
  if (!k) return undefined;
  return BESTIARY_BY_KEY[k];
}

export function xpRangoParaDiff(diff: EncounterDifficulty, numPJ: number, nivel: number): [number, number] {
  const t = XP_TH[nivel] || XP_TH[5];
  const rangos: Record<EncounterDifficulty, [number, number]> = {
    facil: [t.facil * numPJ, t.medio * numPJ - 1],
    medio: [t.medio * numPJ, t.dificil * numPJ - 1],
    dificil: [t.dificil * numPJ, t.mortal * numPJ - 1],
    mortal: [t.mortal * numPJ, t.mortal * numPJ * 4],
  };
  return rangos[diff] || rangos.medio;
}

export function calcDiff(xa: number, np: number, nv: number): EncounterDifficultyReal {
  const t = XP_TH[nv] || XP_TH[5];
  if (xa >= t.mortal * np) return "mortal";
  if (xa >= t.dificil * np) return "dificil";
  if (xa >= t.medio * np) return "medio";
  if (xa >= t.facil * np) return "facil";
  return "trivial";
}

function calcXPGrupo(grupo: NarrativeGroup): number {
  let xpB = 0;
  let total = 0;
  for (const r of grupo.roles) {
    const c = BESTIARY.find((b) => b.name === r.name);
    if (!c) continue;
    const cantMedia = Math.round((r.count[0] + r.count[1]) / 2);
    xpB += c.xp * cantMedia;
    total += cantMedia;
  }
  return Math.round(xpB * xpMul(total));
}

export function intentarEnemigoUnico(
  nivel: number,
  numPJ: number,
  diff: EncounterDifficulty,
  entorno: string,
  tipo: string
): GeneratedEncounter | null {
  const [xpMin, xpMax] = xpRangoParaDiff(diff, numPJ, nivel);
  const candidatos = BESTIARY.filter((c) => {
    const xpA = c.xp * 1;
    if (xpA < xpMin || xpA > xpMax) return false;
    if (entorno !== "cualquiera" && !c.entornos.includes("cualquiera") && !c.entornos.includes(entorno)) return false;
    if (tipo !== "cualquiera" && c.type !== tipo) return false;
    return true;
  });
  if (!candidatos.length) return null;
  const c = candidatos[Math.floor(Math.random() * candidatos.length)];
  const xpA = c.xp;
  const diffReal = calcDiff(xpA, numPJ, nivel);
  return {
    id: Date.now(),
    nombre: c.name + " Solitario",
    grupo: {
      nombre: "El " + c.name,
      narrativa: `Un ${c.name} solitario acecha este lugar. Sin aliados que le distraigan, toda su atención está puesta en el grupo.`,
      tacticas: `${c.name} combate sin contemplaciones. Usa todos sus rasgos especiales desde el inicio. ${c.nota || ""}`.trim(),
    },
    criaturas: [{ ...c, cantidad: 1, rolNarrativo: "Amenaza única" }],
    xpBruto: c.xp,
    xpAjustado: xpA,
    diffReal,
    nivel,
    numPJ,
    esEnemigoUnico: true,
    timestamp: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
  };
}

export function generarEncuentroAleatorio(params: {
  nivel: number;
  numPJ: number;
  entorno: string;
  tipo: string;
  diff: EncounterDifficulty;
}): { encounter?: GeneratedEncounter; error?: string } {
  const { nivel, numPJ, entorno, tipo, diff } = params;
  const [xpMin, xpMax] = xpRangoParaDiff(diff, numPJ, nivel);

  const grupoCumpleTipo = (g: NarrativeGroup) => {
    if (tipo === "cualquiera") return true;
    return g.roles.some((r) => {
      const c = BESTIARY.find((b) => b.name === r.name);
      return c && c.type === tipo;
    });
  };

  const grupoCumpleEntorno = (g: NarrativeGroup) => {
    if (entorno === "cualquiera") return true;
    return g.entornos.includes("cualquiera") || g.entornos.includes(entorno);
  };

  let valid = NARRATIVE_GROUPS.filter(
    (g) => nivel >= g.minCR - 1 && nivel <= g.maxCR + 2 && grupoCumpleEntorno(g) && grupoCumpleTipo(g)
  );

  if (!valid.length) {
    valid = NARRATIVE_GROUPS.filter(
      (g) => nivel >= g.minCR - 2 && nivel <= g.maxCR + 3 && grupoCumpleTipo(g)
    );
  }

  if (!valid.length) {
    const encUnico = intentarEnemigoUnico(nivel, numPJ, diff, entorno, tipo);
    if (encUnico) return { encounter: encUnico };
    return {
      error: `No hay encuentros disponibles para el tipo "${tipo}" en este nivel. Prueba con "Cualquiera" o cambia el nivel.`,
    };
  }

  const dentroRango = valid.filter((g) => {
    const xp = calcXPGrupo(g);
    return xp >= xpMin && xp <= xpMax;
  });
  const pool = dentroRango.length > 0 ? dentroRango : valid;

  let mejorEnc: GeneratedEncounter | null = null;
  let mejorDelta = Infinity;
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const intentos = Math.min(8, shuffled.length);

  for (let i = 0; i < intentos; i++) {
    const grupo = shuffled[i];
    const criaturas: GeneratedCreature[] = [];
    let xpB = 0;
    for (const r of grupo.roles) {
      const c = BESTIARY.find((b) => b.name === r.name);
      if (!c) continue;
      const cant = r.count[0] + Math.floor(Math.random() * (r.count[1] - r.count[0] + 1));
      criaturas.push({ ...c, cantidad: cant, rolNarrativo: r.rol });
      xpB += c.xp * cant;
    }
    const total = criaturas.reduce((s, c) => s + c.cantidad, 0);
    const xpA = Math.round(xpB * xpMul(total));
    const diffReal = calcDiff(xpA, numPJ, nivel);
    const enc: GeneratedEncounter = {
      id: Date.now() + i,
      nombre: grupo.nombre,
      grupo,
      criaturas,
      xpBruto: xpB,
      xpAjustado: xpA,
      diffReal,
      nivel,
      numPJ,
      timestamp: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
    };
    if (diffReal === diff) {
      mejorEnc = enc;
      break;
    }
    const delta = Math.abs(xpA - (xpMin + xpMax) / 2);
    if (delta < mejorDelta) {
      mejorDelta = delta;
      mejorEnc = enc;
    }
  }

  if (mejorEnc && mejorEnc.diffReal !== diff) {
    const encUnico = intentarEnemigoUnico(nivel, numPJ, diff, entorno, tipo);
    if (encUnico && encUnico.diffReal === diff) {
      mejorEnc = encUnico;
    }
  }

  return mejorEnc ? { encounter: mejorEnc } : { error: "No se pudo generar un encuentro válido." };
}

export function generarEncuentroJefazo(boss: BestiaryMonster, nivel: number, numPJ: number): GeneratedEncounter {
  return {
    id: Date.now(),
    nombre: boss.name,
    grupo: {
      nombre: boss.name,
      narrativa: boss.descripcionBoss || boss.tipo_str,
      tacticas: boss.porQueEsReto || "",
    },
    criaturas: [{ ...boss, cantidad: 1, rolNarrativo: "Jefazo" }],
    xpBruto: boss.xp,
    xpAjustado: boss.xp,
    diffReal: calcDiff(boss.xp, numPJ, nivel),
    nivel,
    numPJ,
    esJefazo: true,
    timestamp: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
  };
}

export function generarEncuentroDeGrupo(grupo: NarrativeGroup, nivel: number, numPJ: number): GeneratedEncounter {
  const criaturas: GeneratedCreature[] = [];
  let xpB = 0;
  for (const r of grupo.roles) {
    const c = BESTIARY.find((b) => b.name === r.name);
    if (!c) continue;
    const cant = r.count[0] + Math.floor(Math.random() * (r.count[1] - r.count[0] + 1));
    criaturas.push({ ...c, cantidad: cant, rolNarrativo: r.rol });
    xpB += c.xp * cant;
  }
  const total = criaturas.reduce((s, c) => s + c.cantidad, 0);
  const xpA = Math.round(xpB * xpMul(total));
  return {
    id: Date.now(),
    nombre: grupo.nombre,
    grupo,
    criaturas,
    xpBruto: xpB,
    xpAjustado: xpA,
    diffReal: calcDiff(xpA, numPJ, nivel),
    nivel,
    numPJ,
    timestamp: new Date().toLocaleTimeString("es", { hour: "2-digit", minute: "2-digit" }),
  };
}
