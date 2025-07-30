import { Bot, Search, Cog, AlertTriangle } from "lucide-react";

interface AIGenerationSectionProps {
  isGenerating: boolean;
  progress: number;
}

export default function AIGenerationSection({ isGenerating, progress }: AIGenerationSectionProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Bot className="text-purple-600 mr-2 h-5 w-5" />
          Génération IA du rapport
        </h3>
        <span className="text-sm text-gray-500">Étape 3/4</span>
      </div>

      <div className="space-y-4">
        {/* Generation Status */}
        <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center">
              {isGenerating && (
                <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-purple-600 mr-3"></div>
              )}
              <span className="text-purple-800 font-medium">
                {isGenerating ? "Génération du rapport en cours..." : "Rapport généré avec succès"}
              </span>
            </div>
            <span className="text-sm text-purple-600">
              {isGenerating ? "~30 secondes" : "Terminé"}
            </span>
          </div>
          {isGenerating && (
            <div className="mt-2">
              <div className="bg-purple-200 rounded-full h-2">
                <div 
                  className="bg-purple-600 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${progress}%` }}
                ></div>
              </div>
            </div>
          )}
        </div>

        {/* AI Insights */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="text-center">
            <div className="bg-blue-100 rounded-full w-12 h-12 mx-auto flex items-center justify-center mb-2">
              <Search className="text-blue-600 h-5 w-5" />
            </div>
            <p className="text-sm text-gray-600">Analyse des documents</p>
          </div>
          <div className="text-center">
            <div className="bg-green-100 rounded-full w-12 h-12 mx-auto flex items-center justify-center mb-2">
              <Cog className="text-green-600 h-5 w-5" />
            </div>
            <p className="text-sm text-gray-600">Structuration du contenu</p>
          </div>
          <div className="text-center">
            <div className="bg-yellow-100 rounded-full w-12 h-12 mx-auto flex items-center justify-center mb-2">
              <AlertTriangle className="text-yellow-600 h-5 w-5" />
            </div>
            <p className="text-sm text-gray-600">Identification des points critiques</p>
          </div>
        </div>
      </div>
    </div>
  );
}
