import React, { useState, useCallback } from 'react';
import type { GDD, Habilidad, Zona, ElementoLore, Enemigo, SpriteEnemigo, SpriteEntorno } from './types';
import { generateGDD } from './services/geminiService';
import EditableSection from './components/EditableSection';
import { WandIcon, MapIcon, SwordIcon, BrainIcon, BookIcon, ImageIcon, CodeIcon, CopyIcon, SkullIcon, DownloadIcon, SidebarToggleIcon, SparklesIcon } from './components/IconComponents';

type View = 'narrativa' | 'mapa' | 'progresion' | 'enemigos' | 'lore' | 'visuales' | 'exportacion';

const LandingPage: React.FC<{
  handleGenerate: () => void;
  prompt: string;
  setPrompt: (p: string) => void;
  isLoading: boolean;
  error: string | null;
}> = ({ handleGenerate, prompt, setPrompt, isLoading, error }) => {
  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4">
      <div className="w-full max-w-2xl text-center">
        <h1 className="text-5xl md:text-6xl font-bold text-violet-400 font-orbitron mb-4">Metroidvania GDD Synth</h1>
        <p className="text-lg text-gray-400 mb-8">Convierte tu idea en un Documento de Diseño de Juego completo y coherente.</p>
        
        <div className="bg-gray-900/50 p-6 rounded-xl border-2 border-violet-900 shadow-lg mb-4">
          <textarea
              id="prompt"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="w-full bg-gray-900 border border-gray-700 rounded-md p-3 text-gray-200 focus:ring-2 focus:ring-violet-500 focus:outline-none transition-colors text-lg"
              placeholder="Ej: Un autómata olvidado en una ciudadela flotante que busca a su creador..."
              rows={4}
          />
          <button
              onClick={handleGenerate}
              disabled={isLoading}
              className="mt-4 w-full flex items-center justify-center gap-2 bg-violet-600 hover:bg-violet-700 disabled:bg-violet-900 disabled:text-gray-400 disabled:cursor-not-allowed text-white font-bold py-3 px-4 rounded-lg transition-all duration-300 transform hover:scale-105 disabled:scale-100 text-lg"
          >
              {isLoading ? (
              <>
                  <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></div>
                  Sintetizando Mundo...
              </>
              ) : (
              <><SparklesIcon className="h-5 w-5" /> Sintetizar Mundo</>
              )}
          </button>
        </div>
        {error && <div className="bg-red-900/50 border border-red-700 text-red-300 p-4 rounded-lg text-center my-4">{error}</div>}
      </div>
    </div>
  );
}


const App: React.FC = () => {
  const [gdd, setGdd] = useState<GDD | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [prompt, setPrompt] = useState<string>("Un alquimista exiliado debe navegar una ciudad subterránea envenenada por su propio experimento fallido para encontrar los ingredientes de la cura.");
  const [copySuccess, setCopySuccess] = useState('');
  const [activeView, setActiveView] = useState<View>('narrativa');
  const [isSidebarCollapsed, setIsSidebarCollapsed] = useState(false);

  const handleGenerate = useCallback(async () => {
    if (!prompt.trim()) {
      setError("Por favor, introduce una premisa para tu juego.");
      return;
    }
    setIsLoading(true);
    setError(null);
    setGdd(null);
    try {
      const result = await generateGDD(prompt);
      setGdd(result);
      setActiveView('narrativa');
    } catch (err) {
      setError(err instanceof Error ? err.message : "Ocurrió un error desconocido.");
    } finally {
      setIsLoading(false);
    }
  }, [prompt]);
  
  const handleUpdate = (path: string, value: any) => {
    if (!gdd) return;
    setGdd(prevGdd => {
        if (!prevGdd) return null;
        const newGdd = JSON.parse(JSON.stringify(prevGdd));
        let current: any = newGdd;
        const keys = path.split('.');
        for (let i = 0; i < keys.length - 1; i++) {
            current = current[keys[i]];
        }
        current[keys[keys.length - 1]] = value;
        return newGdd;
    });
  };

  const handleCopyGdscript = () => {
    if (gdd) {
        const gdscriptString = `var world_data = ${JSON.stringify(gdd.export_gdscript.world, null, 2).replace(/"([^"]+)":/g, '$1:')}`;
        navigator.clipboard.writeText(gdscriptString).then(() => {
            setCopySuccess('¡Copiado!');
            setTimeout(() => setCopySuccess(''), 2000);
        });
    }
  };

  const handleDownloadJson = () => {
    if (!gdd) return;
    const jsonString = JSON.stringify(gdd, null, 2);
    const blob = new Blob([jsonString], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${gdd.narrativa.titulo.toLowerCase().replace(/\s/g, '_')}_gdd.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const renderContent = () => {
    if (!gdd) return null;
    
    const sectionTitleClass = "text-3xl font-bold text-violet-300 mb-6 font-orbitron";

    switch (activeView) {
      case 'narrativa':
        return (
          <>
            <h2 className={sectionTitleClass}>Narrativa Épica</h2>
            <EditableSection title="Título" content={gdd.narrativa.titulo} onSave={(val) => handleUpdate('narrativa.titulo', val)} />
            <EditableSection title="Premisa" content={gdd.narrativa.premisa} onSave={(val) => handleUpdate('narrativa.premisa', val)} isTextArea />
            <EditableSection title="Lore Principal" content={gdd.narrativa.lore_principal} onSave={(val) => handleUpdate('narrativa.lore_principal', val)} isTextArea />
            <EditableSection title="Héroe" content={`${gdd.narrativa.heroe.nombre}: ${gdd.narrativa.heroe.descripcion}`} onSave={(val) => { const [nombre, ...desc] = val.split(': '); handleUpdate('narrativa.heroe', {nombre, descripcion: desc.join(': ')})}} isTextArea />
            <EditableSection title="Antagonista" content={`${gdd.narrativa.antagonista.nombre}: ${gdd.narrativa.antagonista.descripcion}`} onSave={(val) => { const [nombre, ...desc] = val.split(': '); handleUpdate('narrativa.antagonista', {nombre, descripcion: desc.join(': ')})}} isTextArea />
          </>
        );
      case 'mapa':
        return (
          <>
            <h2 className={sectionTitleClass}>Mapeado y Exploración</h2>
            <EditableSection title="Concepto General" content={gdd.mapa.concepto_general} onSave={(val) => handleUpdate('mapa.concepto_general', val)} isTextArea />
            <div className="bg-gray-900/70 p-4 rounded-lg border border-gray-700">
                <h3 className="text-xl font-semibold text-violet-300 mb-3 font-orbitron">Zonas del Mundo</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead className="border-b-2 border-violet-800">
                            <tr>
                                <th className="p-3 text-yellow-300">Nombre</th>
                                <th className="p-3 text-yellow-300">Bioma</th>
                                <th className="p-3 text-yellow-300">Bloqueos</th>
                                <th className="p-3 text-yellow-300">Contenido Clave</th>
                            </tr>
                        </thead>
                        <tbody>
                            {gdd.mapa.zonas.map((zona: Zona) => (
                                <tr key={zona.nombre} className="border-b border-gray-800 hover:bg-violet-900/20">
                                    <td className="p-3 font-semibold">{zona.nombre}</td>
                                    <td className="p-3">{zona.bioma}</td>
                                    <td className="p-3">{zona.bloqueos}</td>
                                    <td className="p-3">{zona.contenido_clave}</td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
          </>
        );
    case 'progresion':
        return (
            <>
            <h2 className={sectionTitleClass}>Progresión y Habilidades</h2>
            <EditableSection title="Concepto General" content={gdd.progresion.concepto_general} onSave={(val) => handleUpdate('progresion.concepto_general', val)} isTextArea />
            <div className="bg-gray-900/70 p-4 rounded-lg border border-gray-700 mb-4">
                <h3 className="text-xl font-semibold text-violet-300 mb-3 font-orbitron">Habilidades</h3>
                {gdd.progresion.habilidades.map((h: Habilidad) => (
                    <div key={h.nombre} className="mb-3 p-3 border-l-4 border-yellow-400 bg-gray-800 rounded-r-md">
                        <h4 className="font-bold text-violet-300">{h.nombre} <span className="text-xs font-normal text-gray-300 bg-violet-800 px-2 py-0.5 rounded-full">{h.tipo}</span></h4>
                        <p className="text-sm text-gray-300 mt-1">{h.descripcion}</p>
                        <p className="text-xs text-yellow-400 mt-2">Desbloquea: {h.desbloqueo_mapa}</p>
                    </div>
                ))}
            </div>
            <EditableSection title="Economía" content={gdd.progresion.economia} onSave={(val) => handleUpdate('progresion.economia', val)} isTextArea />
            <EditableSection title="Pseudocódigo GDScript (Lógica)" content={gdd.progresion.pseudocodigo_gdscript} onSave={(val) => handleUpdate('progresion.pseudocodigo_gdscript', val)} isTextArea >
                <pre className="bg-gray-900 p-3 rounded-md text-sm overflow-x-auto"><code className="language-gdscript">{gdd.progresion.pseudocodigo_gdscript}</code></pre>
            </EditableSection>
            </>
        );
    case 'enemigos':
        return (
            <>
                <h2 className={sectionTitleClass}>Enemigos y Jefes</h2>
                {gdd.enemigos.map((enemigo: Enemigo, index: number) => (
                    <div key={index} className="bg-gray-900/70 p-4 rounded-lg border border-gray-700 mb-4 transition-all duration-300 hover:border-violet-500/50">
                        <h3 className="text-xl font-semibold text-violet-300 mb-3 font-orbitron">{enemigo.nombre} <span className="text-sm font-normal text-gray-300 bg-red-800 px-2 py-1 rounded-full align-middle">{enemigo.tipo}</span></h3>
                        <EditableSection title="Descripción" content={enemigo.descripcion} onSave={val => handleUpdate(`enemigos.${index}.descripcion`, val)} isTextArea />
                        <EditableSection title="Comportamiento" content={enemigo.comportamiento} onSave={val => handleUpdate(`enemigos.${index}.comportamiento`, val)} isTextArea />
                        <EditableSection title="Lore" content={enemigo.lore} onSave={val => handleUpdate(`enemigos.${index}.lore`, val)} isTextArea />
                        <EditableSection title="Drops" content={enemigo.drops} onSave={val => handleUpdate(`enemigos.${index}.drops`, val)} />
                        <EditableSection title="Plantilla GDScript" content={enemigo.gdscript_plantilla} onSave={val => handleUpdate(`enemigos.${index}.gdscript_plantilla`, val)} isTextArea>
                           <pre className="bg-gray-900 p-3 rounded-md text-sm overflow-x-auto"><code className="language-gdscript">{enemigo.gdscript_plantilla}</code></pre>
                        </EditableSection>
                    </div>
                ))}
            </>
        );
    case 'lore':
      return (
          <>
              <h2 className={sectionTitleClass}>Lore y Subtramas</h2>
              <EditableSection
                  title="Subtramas"
                  content={gdd.lore.subtramas.join('\n\n')}
                  onSave={(val) => handleUpdate('lore.subtramas', val.split('\n\n'))}
                  isTextArea
              />
              <div className="bg-gray-900/70 p-4 rounded-lg border border-gray-700 mt-4">
                  <h3 className="text-xl font-semibold text-violet-300 mb-3 font-orbitron">Fragmentos de Lore por Zona</h3>
                  <div className="space-y-3">
                      {gdd.lore.elementos_por_zona.map((elemento: ElementoLore, index: number) => (
                          <div key={index} className="p-3 bg-gray-800 rounded-md border-l-4 border-yellow-400">
                              <p className="font-semibold text-violet-300">{elemento.elemento} <span className="text-xs font-normal text-gray-400">({elemento.zona})</span></p>
                              <p className="text-sm italic text-gray-300 mt-1">"{elemento.descripcion_poetica}"</p>
                          </div>
                      ))}
                  </div>
              </div>
          </>
      );
    case 'visuales':
      return (
          <>
              <h2 className={sectionTitleClass}>Álbum de Sprites (Prompts de IA)</h2>
              <EditableSection
                  title="Estilo General (Prompt Maestro)"
                  content={gdd.visuales.estilo_general}
                  onSave={(val) => handleUpdate('visuales.estilo_general', val)}
                  isTextArea
              />
              <EditableSection
                  title="Sprite del Héroe"
                  content={gdd.visuales.sprite_heroe}
                  onSave={(val) => handleUpdate('visuales.sprite_heroe', val)}
                  isTextArea
              />

              <div className="mt-6">
                  <h3 className="text-2xl font-semibold text-violet-300 mb-4 font-orbitron">Sprites de Enemigos</h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {gdd.visuales.sprites_enemigos.map((sprite: SpriteEnemigo, index) => (
                           <EditableSection
                              key={index}
                              title={sprite.nombre}
                              content={sprite.prompt}
                              onSave={(val) => handleUpdate(`visuales.sprites_enemigos.${index}.prompt`, val)}
                              isTextArea
                          />
                      ))}
                  </div>
              </div>

              <div className="mt-6">
                  <h3 className="text-2xl font-semibold text-violet-300 mb-4 font-orbitron">Sprites de Entornos</h3>
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {gdd.visuales.sprites_entornos.map((sprite: SpriteEntorno, index) => (
                          <EditableSection
                              key={index}
                              title={sprite.zona}
                              content={sprite.prompt}
                              onSave={(val) => handleUpdate(`visuales.sprites_entornos.${index}.prompt`, val)}
                              isTextArea
                          />
                      ))}
                  </div>
              </div>
          </>
      );
    case 'exportacion':
        return (
            <>
            <h2 className={sectionTitleClass}>Exportar a Godot</h2>
             <div className="bg-gray-900/70 p-4 rounded-lg border border-gray-700">
                    <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                        <div>
                            <h3 className="text-xl font-semibold text-violet-300 font-orbitron">Proyecto Completo</h3>
                            <p className="text-sm text-gray-400 mt-1">Descarga todo el GDD como un archivo JSON.</p>
                        </div>
                         <button onClick={handleDownloadJson} className="flex items-center gap-2 bg-yellow-500 hover:bg-yellow-600 text-black font-bold py-2 px-4 rounded-lg transition-colors text-sm">
                            <DownloadIcon /> Descargar JSON
                        </button>
                    </div>
                </div>
            <div className="bg-gray-900/70 p-4 rounded-lg border border-gray-700 mt-4">
                <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-4">
                    <div>
                        <h3 className="text-xl font-semibold text-violet-300 font-orbitron">Estructura de Mapa GDScript</h3>
                        <p className="text-sm text-gray-400 mt-1">Copia la estructura del mundo para tu script principal.</p>
                    </div>
                     <button onClick={handleCopyGdscript} className="flex items-center gap-2 bg-violet-700 hover:bg-violet-600 text-white font-bold py-2 px-3 rounded-lg transition-colors text-sm">
                        <CopyIcon /> {copySuccess || 'Copiar Código'}
                    </button>
                </div>
                <pre className="bg-gray-900 mt-4 p-3 rounded-md text-sm overflow-x-auto"><code className="language-gdscript">
                    {`var world_data = ${JSON.stringify(gdd.export_gdscript.world, null, 2).replace(/"([^"]+)":/g, '$1:')}`}
                </code></pre>
            </div>
            </>
        );
      default:
        return <div className="text-center text-gray-500">Selecciona una sección del menú para ver los detalles.</div>;
    }
  }
  
  const NavButton = ({ view, label, icon, isCollapsed }: { view: View, label: string, icon: React.ReactNode, isCollapsed: boolean }) => (
    <button
        onClick={() => setActiveView(view)}
        className={`w-full flex items-center p-3 my-1 rounded-lg transition-all duration-200 ${isCollapsed ? 'justify-center' : 'justify-start'} ${activeView === view ? 'bg-violet-600 text-white shadow-lg' : 'text-gray-400 hover:bg-gray-800 hover:text-white'}`}
        title={label}
    >
        {icon}
        {!isCollapsed && <span className="ml-4 font-semibold whitespace-nowrap">{label}</span>}
    </button>
  );

  if (!gdd && !isLoading) {
    return <LandingPage 
      handleGenerate={handleGenerate}
      prompt={prompt}
      setPrompt={setPrompt}
      isLoading={isLoading}
      error={error}
    />
  }
  
  if (isLoading && !gdd) {
     return <LandingPage 
      handleGenerate={handleGenerate}
      prompt={prompt}
      setPrompt={setPrompt}
      isLoading={isLoading}
      error={error}
    />
  }

  return (
    <div className="min-h-screen bg-black text-gray-300">
        <div className="flex">
            {/* Sidebar */}
            <nav className={`h-screen bg-gray-900 p-4 border-r border-gray-800 fixed flex flex-col transition-all duration-300 ${isSidebarCollapsed ? 'w-20' : 'w-64'}`}>
                <div>
                    <div className="text-center mb-6 overflow-hidden">
                        <h1 className={`text-2xl font-bold text-violet-400 font-orbitron whitespace-nowrap transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 h-0' : 'opacity-100 h-auto'}`}>World Synth</h1>
                        <p className={`text-xs text-gray-500 whitespace-nowrap transition-all duration-300 ${isSidebarCollapsed ? 'opacity-0 h-0' : 'opacity-100 h-auto'}`}>Metroidvania GDD</p>
                    </div>

                    <NavButton view="narrativa" label="Narrativa" icon={<BrainIcon className="h-5 w-5"/>} isCollapsed={isSidebarCollapsed} />
                    <NavButton view="mapa" label="Mapa" icon={<MapIcon className="h-5 w-5"/>} isCollapsed={isSidebarCollapsed} />
                    <NavButton view="progresion" label="Progresión" icon={<SwordIcon className="h-5 w-5"/>} isCollapsed={isSidebarCollapsed} />
                    <NavButton view="enemigos" label="Enemigos" icon={<SkullIcon className="h-5 w-5"/>} isCollapsed={isSidebarCollapsed} />
                    <NavButton view="lore" label="Lore" icon={<BookIcon className="h-5 w-5"/>} isCollapsed={isSidebarCollapsed} />
                    <NavButton view="visuales" label="Visuales" icon={<ImageIcon className="h-5 w-5"/>} isCollapsed={isSidebarCollapsed} />
                    <NavButton view="exportacion" label="Exportar" icon={<CodeIcon className="h-5 w-5"/>} isCollapsed={isSidebarCollapsed} />
                </div>
                <div className="mt-auto pt-4 border-t border-gray-800">
                    <button
                        onClick={() => setGdd(null)}
                         className={`w-full flex items-center p-3 my-1 rounded-lg transition-all duration-200 ${isSidebarCollapsed ? 'justify-center' : 'justify-start'} text-gray-400 hover:bg-yellow-600/20 hover:text-yellow-300`}
                        title="Empezar de nuevo"
                    >
                         <WandIcon />
                        {!isSidebarCollapsed && <span className="ml-4 font-semibold whitespace-nowrap">Nuevo GDD</span>}
                    </button>
                     <button 
                        onClick={() => setIsSidebarCollapsed(!isSidebarCollapsed)}
                        className="w-full flex items-center justify-center p-3 mt-2 rounded-lg text-gray-400 hover:bg-gray-800 hover:text-white transition-colors"
                        title={isSidebarCollapsed ? "Expandir Menú" : "Contraer Menú"}
                    >
                        <SidebarToggleIcon isCollapsed={isSidebarCollapsed} />
                    </button>
                </div>
            </nav>

            {/* Main Content */}
            <main className={`flex-1 p-6 sm:p-8 lg:p-10 transition-all duration-300 ${isSidebarCollapsed ? 'ml-20' : 'ml-64'}`}>
                {gdd ? (
                    <div className="space-y-6">
                        {renderContent()}
                    </div>
                 ) : (
                    <div className="flex items-center justify-center h-full">
                        <div className="text-center text-gray-500">
                             <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-violet-400 mx-auto mb-4"></div>
                             <p>Cargando tu universo...</p>
                        </div>
                    </div>
                )}
            </main>
        </div>
    </div>
  );
};

export default App;
