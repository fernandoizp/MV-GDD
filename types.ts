export interface GDD {
  narrativa: Narrativa;
  mapa: Mapa;
  progresion: Progresion;
  lore: Lore;
  visuales: Visuales;
  enemigos: Enemigo[];
  export_gdscript: ExportGdscript;
}

export interface Narrativa {
  titulo: string;
  premisa: string;
  lore_principal: string;
  heroe: {
    nombre: string;
    descripcion: string;
  };
  antagonista: {
    nombre: string;
    descripcion: string;
  };
  arco_narrativo: {
    inicio: string;
    desarrollo: string;
    climax: string;
  };
}

export interface Zona {
  nombre: string;
  bioma: string;
  descripcion: string;
  bloqueos: string;
  contenido_clave: string;
  conexiones: string[];
}

export interface Mapa {
  concepto_general: string;
  zonas: Zona[];
}

export interface Habilidad {
  nombre: string;
  tipo: 'Movimiento' | 'Combate' | 'Exploración';
  descripcion: string;
  desbloqueo_mapa: string;
}

export interface Progresion {
  concepto_general: string;
  habilidades: Habilidad[];
  economia: string;
  pseudocodigo_gdscript: string;
}

export interface ElementoLore {
  zona: string;
  elemento: string;
  descripcion_poetica: string;
}

export interface Lore {
  subtramas: string[];
  elementos_por_zona: ElementoLore[];
}

export interface SpriteEnemigo {
    nombre: string;
    prompt: string;
}

export interface SpriteEntorno {
    zona: string;
    prompt: string;
}

export interface Visuales {
  estilo_general: string;
  sprite_heroe: string;
  sprites_enemigos: SpriteEnemigo[];
  sprites_entornos: SpriteEntorno[];
}

export interface Enemigo {
    nombre: string;
    tipo: 'Común' | 'Élite' | 'Jefe';
    comportamiento: string;
    descripcion: string;
    lore: string;
    drops: string;
    gdscript_plantilla: string;
}

export interface ZonaExport {
  nombre: string;
  requiere: string | null;
  conexiones: string[];
}

export interface ExportGdscript {
  world: {
    zonas: ZonaExport[];
  };
}
