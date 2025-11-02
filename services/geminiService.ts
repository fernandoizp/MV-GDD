import { GoogleGenAI, Type } from "@google/genai";
import type { GDD } from '../types';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY environment variable not set. Gemini API calls will fail.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const gddSchema = {
  type: Type.OBJECT,
  properties: {
    narrativa: {
      type: Type.OBJECT,
      properties: {
        titulo: { type: Type.STRING, description: "Título épico y evocador para el juego." },
        premisa: { type: Type.STRING, description: "Un párrafo que resume la trama principal del juego." },
        lore_principal: { type: Type.STRING, description: "Historia de fondo del mundo, la catástrofe y las leyendas." },
        heroe: {
          type: Type.OBJECT,
          properties: {
            nombre: { type: Type.STRING },
            descripcion: { type: Type.STRING, description: "Descripción del héroe, su motivación y su pasado." }
          },
          required: ["nombre", "descripcion"]
        },
        antagonista: {
          type: Type.OBJECT,
          properties: {
            nombre: { type: Type.STRING },
            descripcion: { type: Type.STRING, description: "Descripción del antagonista, sus objetivos y su conexión con el mundo." }
          },
          required: ["nombre", "descripcion"]
        },
        arco_narrativo: {
          type: Type.OBJECT,
          properties: {
            inicio: { type: Type.STRING },
            desarrollo: { type: Type.STRING },
            climax: { type: Type.STRING }
          },
          required: ["inicio", "desarrollo", "climax"]
        }
      },
      required: ["titulo", "premisa", "lore_principal", "heroe", "antagonista", "arco_narrativo"]
    },
    mapa: {
      type: Type.OBJECT,
      properties: {
        concepto_general: { type: Type.STRING, description: "Descripción general del mundo interconectado y la filosofía de exploración." },
        zonas: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nombre: { type: Type.STRING },
              bioma: { type: Type.STRING, description: "Ej: Ruinas, Bosque, Catedral, Volcán." },
              descripcion: { type: Type.STRING },
              bloqueos: { type: Type.STRING, description: "Habilidades o llaves necesarias." },
              contenido_clave: { type: Type.STRING, description: "Jefes, habilidades, NPCs importantes." },
              conexiones: { type: Type.ARRAY, items: { type: Type.STRING } }
            },
            required: ["nombre", "bioma", "descripcion", "bloqueos", "contenido_clave", "conexiones"]
          }
        }
      },
      required: ["concepto_general", "zonas"]
    },
    progresion: {
      type: Type.OBJECT,
      properties: {
        concepto_general: { type: Type.STRING, description: "Filosofía detrás de la progresión." },
        habilidades: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              nombre: { type: Type.STRING },
              tipo: { type: Type.STRING, enum: ['Movimiento', 'Combate', 'Exploración'] },
              descripcion: { type: Type.STRING },
              desbloqueo_mapa: { type: Type.STRING }
            },
            required: ["nombre", "tipo", "descripcion", "desbloqueo_mapa"]
          }
        },
        economia: { type: Type.STRING, description: "Describe si hay una moneda o sistema de experiencia." },
        pseudocodigo_gdscript: { type: Type.STRING, description: "Un fragmento de pseudocódigo en GDScript para una lógica de desbloqueo." }
      },
      required: ["concepto_general", "habilidades", "economia", "pseudocodigo_gdscript"]
    },
     enemigos: {
        type: Type.ARRAY,
        description: "Una lista de enemigos y jefes que el jugador encontrará.",
        items: {
            type: Type.OBJECT,
            properties: {
                nombre: { type: Type.STRING },
                tipo: { type: Type.STRING, enum: ['Común', 'Élite', 'Jefe'] },
                comportamiento: { type: Type.STRING, description: "Describe su patrón de ataque y movimiento (ej. 'Patrulla, ataca a distancia al ver al jugador')." },
                descripcion: { type: Type.STRING, description: "Descripción visual y temática del enemigo." },
                lore: { type: Type.STRING, description: "Pequeño fragmento de lore sobre la criatura." },
                drops: { type: Type.STRING, description: "Qué objetos o moneda podría dejar al ser derrotado." },
                gdscript_plantilla: { type: Type.STRING, description: "Una plantilla de código GDScript reutilizable para la IA básica de este enemigo. Usa una máquina de estados simple (IDLE, WANDER, CHASE, ATTACK)." }
            },
            required: ["nombre", "tipo", "comportamiento", "descripcion", "lore", "drops", "gdscript_plantilla"]
        }
    },
    lore: {
      type: Type.OBJECT,
      properties: {
        subtramas: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Ideas para misiones secundarias." },
        elementos_por_zona: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              zona: { type: Type.STRING },
              elemento: { type: Type.STRING, description: "Ej: 'Diario', 'Eco espectral'." },
              descripcion_poetica: { type: Type.STRING }
            },
            required: ["zona", "elemento", "descripcion_poetica"]
          }
        }
      },
      required: ["subtramas", "elementos_por_zona"]
    },
    visuales: {
        type: Type.OBJECT,
        description: "Un álbum de prompts para IA de generación de imágenes, manteniendo un estilo coherente.",
        properties: {
            estilo_general: { type: Type.STRING, description: "Un prompt detallado que define el estilo artístico principal del juego. Debe incluir tipo de arte (pixel art, low-poly), paleta de colores, atmósfera y artistas de referencia. Este estilo se usará como base para todos los demás prompts visuales." },
            sprite_heroe: { type: Type.STRING, description: "Un prompt para generar el sprite del personaje principal, basado en el estilo general. Debe incluir detalles de su apariencia, pose y equipo." },
            sprites_enemigos: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        nombre: { type: Type.STRING, description: "Nombre del enemigo." },
                        prompt: { type: Type.STRING, description: "Prompt para generar el sprite de este enemigo, consistente con el estilo general." }
                    },
                    required: ["nombre", "prompt"]
                }
            },
            sprites_entornos: {
                type: Type.ARRAY,
                items: {
                    type: Type.OBJECT,
                    properties: {
                        zona: { type: Type.STRING, description: "Nombre de la zona del mapa." },
                        prompt: { type: Type.STRING, description: "Prompt para generar un tileset o concept art de este entorno, consistente con el estilo general y el bioma de la zona." }
                    },
                    required: ["zona", "prompt"]
                }
            }
        },
        required: ["estilo_general", "sprite_heroe", "sprites_enemigos", "sprites_entornos"]
    },
    export_gdscript: {
      type: Type.OBJECT,
      description: "Estructura de datos simple para exportar a Godot.",
      properties: {
        world: {
          type: Type.OBJECT,
          properties: {
            zonas: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  nombre: { type: Type.STRING },
                  requiere: { type: Type.STRING, description: "Habilidad requerida. 'null' si es la inicial." },
                  conexiones: { type: Type.ARRAY, items: { type: Type.STRING } }
                },
                required: ["nombre", "requiere", "conexiones"]
              }
            }
          }
        }
      }
    }
  },
  required: ["narrativa", "mapa", "progresion", "lore", "visuales", "enemigos", "export_gdscript"]
};

export const generateGDD = async (prompt: string): Promise<GDD> => {
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: `
        **Tarea:** Eres un director de arte y diseñador de videojuegos experto, especializado en el género Metroidvania con un profundo conocimiento de Godot Engine. Tu misión es generar un Documento de Diseño de Juego (GDD) completo, profesional y extremadamente coherente para un nuevo juego basado en la siguiente premisa del usuario.

        **Tono y Estilo:** El tono debe ser épico, melancólico y poético, inspirado en clásicos como Hollow Knight, Blasphemous y Castlevania: Symphony of the Night. Prioriza la coherencia lúdica, artística y narrativa.

        **Premisa del Usuario:** "${prompt}"

        **Instrucciones Críticas:**
        1.  **Cohesión Absoluta:** La premisa es la única fuente de verdad. Cada elemento (narrativa, mapa, enemigos, lore, visuales) debe emanar directamente de ella y estar interconectado.
        2.  **Dirección de Arte (Sección 'Visuales'):** Esta es la instrucción más importante. NO describas el arte. En su lugar, actúa como Director de Arte.
            *   Primero, en 'estilo_general', define un **prompt maestro** que encapsule la identidad visual del juego (ej: "pixel art detallado, estilo 16-bit, paleta de colores desaturada con acentos de neón, atmósfera gótica-cyberpunk, inspirado en Tsutomu Nihei y Castlevania").
            *   Luego, usa ese 'estilo_general' como **base OBLIGATORIA** para crear prompts específicos y detallados para 'sprite_heroe', 'sprites_enemigos', y 'sprites_entornos'. Cada prompt debe ser una instrucción lista para ser copiada y pegada en un generador de imágenes por IA (como Imagen o Midjourney).
        3.  **Progresión Lógica:** Cada habilidad de progresión debe tener un propósito claro para desbloquear áreas o superar obstáculos específicos en el mapa.
        4.  **Diseño de Enemigos:** Crea enemigos que sean una extensión del lore y del entorno de su zona. Sus plantillas de GDScript deben ser funcionales y servir como base para su IA en Godot.
        5.  **Idioma:** Genera todo el contenido en ESPAÑOL.
        6.  **Formato de Salida:** La respuesta DEBE ser únicamente el objeto JSON, sin ningún texto o formato adicional fuera del JSON.
      `,
      config: {
        responseMimeType: "application/json",
        responseSchema: gddSchema,
        temperature: 0.85,
      },
    });

    const jsonText = response.text.trim();
    const gddData = JSON.parse(jsonText);
    return gddData as GDD;

  } catch (error) {
    console.error("Error generating GDD:", error);
    if (error instanceof Error) {
        throw new Error(`Failed to generate GDD from Gemini API: ${error.message}`);
    }
    throw new Error("An unknown error occurred while generating the GDD.");
  }
};
