import { useState } from 'react';
import { GoogleGenAI } from '@google/genai';
import { Copy, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [context, setContext] = useState('');
  const [results, setResults] = useState<string[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');
  const [copied, setCopied] = useState(false);

  const generateTitles = async () => {
    if (!context.trim()) {
      setError('Veuillez entrer un contexte ou des thèmes.');
      return;
    }

    setIsLoading(true);
    setError('');
    setResults([]);
    setCopied(false);

    try {
      const prompt = `
Tu es un expert en relations de couple et en création de formations en ligne.
Le catalogue de Bruno Marchal se concentre sur : la gestion des crises de couple, la crise existentielle du conjoint, éviter les interdits pendant une rupture, et naviguer la "phase 3" (le doute) pour atteindre la "phase 4" (l'intimité profonde), avec une approche stratégique pour sauver son couple même quand l'autre veut faire un break.

L'utilisateur te donne le contexte suivant et des exemples de thèmes :
"${context}"

Ta mission :
Proposer 15 titres de formations TOTALEMENT COMPLÉMENTAIRES au catalogue de Bruno Marchal.
Ces formations doivent s'adresser spécifiquement à une personne qui est en crise de couple et qui veut sauver son couple SEULE, alors que pour l'instant le conjoint ne veut pas encore le sauver ou continuer.

Les titres doivent être accrocheurs, orientés solution, et apporter un angle nouveau (par exemple : travail sur soi, gestion des émotions de celui qui reste, communication indirecte, psychologie de l'attachement, reconstruction de l'estime de soi, etc.) qui complète l'approche de Bruno Marchal sans la répéter.

Format de réponse :
Uniquement une liste numérotée de 1 à 15 avec les titres des formations, un par ligne. Ne mets aucun texte d'introduction ou de conclusion. Ne mets pas de gras (**) sur les numéros.
      `;

      const response = await ai.models.generateContent({
        model: 'gemini-2.5-pro',
        contents: prompt,
        config: {
          temperature: 0.7,
        }
      });

      const text = response.text;
      if (text) {
        // Parse the numbered list
        const lines = text.split('\n')
          .map(line => line.replace(/^(\d+\.|\*|-)\s*/, '').replace(/\*\*/g, '').trim())
          .filter(line => line.length > 0);
        
        setResults(lines.slice(0, 15));
      } else {
        setError('Aucune réponse générée. Veuillez réessayer.');
      }
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'Une erreur est survenue lors de la génération.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleCopy = async () => {
    if (results.length === 0) return;
    
    const textToCopy = results.map((title, index) => `${index + 1}. ${title}`).join('\n');
    try {
      await navigator.clipboard.writeText(textToCopy);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (err) {
      console.error('Failed to copy text: ', err);
      // Fallback for environments where clipboard API might be restricted
      const textArea = document.createElement("textarea");
      textArea.value = textToCopy;
      document.body.appendChild(textArea);
      textArea.select();
      try {
        document.execCommand('copy');
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Fallback copy failed', err);
      }
      document.body.removeChild(textArea);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 font-sans selection:bg-indigo-100 selection:text-indigo-900">
      <div className="max-w-4xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
        
        <header className="text-center mb-12">
          <div className="inline-flex items-center justify-center p-3 bg-indigo-100 rounded-2xl mb-4">
            <Sparkles className="w-8 h-8 text-indigo-600" />
          </div>
          <h1 className="text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl mb-4">
            Générateur de Formations
          </h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Générez 15 idées de formations complémentaires au catalogue de Bruno Marchal, conçues pour aider une personne à sauver son couple seule.
          </p>
        </header>

        <main className="space-y-8">
          {/* Input Section */}
          <div className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 transition-all hover:shadow-md">
            <label htmlFor="context" className="block text-sm font-semibold text-slate-700 mb-2">
              Contexte et thèmes de formation
            </label>
            <p className="text-sm text-slate-500 mb-4">
              Décrivez le contexte ou donnez des exemples de thèmes pour orienter la génération.
            </p>
            <textarea
              id="context"
              rows={4}
              className="w-full rounded-xl border-slate-300 shadow-sm focus:border-indigo-500 focus:ring-indigo-500 bg-slate-50 p-4 text-slate-900 border resize-none transition-colors"
              placeholder="Ex: Comment gérer ses propres émotions quand l'autre est distant, retrouver confiance en soi après une annonce de rupture..."
              value={context}
              onChange={(e) => setContext(e.target.value)}
            />
            
            {error && (
              <div className="mt-4 p-4 bg-red-50 text-red-700 rounded-xl text-sm border border-red-100">
                {error}
              </div>
            )}

            <div className="mt-6 flex justify-end">
              <button
                onClick={generateTitles}
                disabled={isLoading || !context.trim()}
                className="inline-flex items-center justify-center px-6 py-3 border border-transparent text-base font-medium rounded-xl text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed transition-all shadow-sm hover:shadow"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                    Génération en cours...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Générer les 15 titres
                  </>
                )}
              </button>
            </div>
          </div>

          {/* Results Section */}
          {results.length > 0 && (
            <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50 flex items-center justify-between">
                <h3 className="text-lg font-semibold text-slate-800">
                  Titres de formations générés
                </h3>
                <button
                  onClick={handleCopy}
                  className="inline-flex items-center px-4 py-2 text-sm font-medium rounded-lg text-indigo-700 bg-indigo-50 hover:bg-indigo-100 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-colors"
                >
                  {copied ? (
                    <>
                      <CheckCircle2 className="w-4 h-4 mr-2 text-green-600" />
                      <span className="text-green-700">Copié !</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-4 h-4 mr-2" />
                      Copier les titres
                    </>
                  )}
                </button>
              </div>
              <div className="p-6 sm:p-8">
                <ul className="space-y-4">
                  {results.map((title, index) => (
                    <li key={index} className="flex items-start group">
                      <span className="flex-shrink-0 flex items-center justify-center w-8 h-8 rounded-full bg-indigo-100 text-indigo-700 font-semibold text-sm mr-4 mt-0.5 group-hover:bg-indigo-600 group-hover:text-white transition-colors">
                        {index + 1}
                      </span>
                      <p className="text-slate-700 text-lg leading-relaxed pt-1">
                        {title}
                      </p>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}
