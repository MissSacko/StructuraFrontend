import { useState } from "react";
import { FileText, Download, Edit, MessageCircle, History, Clock, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import { downloadReport } from "@/lib/api";
import type { Report } from "@shared/schema";

interface ReportPreviewProps {
  report: Report | null;
  isLoading: boolean;
}

export default function ReportPreview({ report, isLoading }: ReportPreviewProps) {
  const [isDownloading, setIsDownloading] = useState(false);
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!report) return;
    
    setIsDownloading(true);
    try {
      const response = await downloadReport(report.id);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.style.display = 'none';
      a.href = url;
      a.download = `rapport_${report.title.replace(/[^a-zA-Z0-9]/g, '_')}.pdf`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast({
        title: "Succès",
        description: "Rapport téléchargé avec succès.",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement du rapport.",
        variant: "destructive"
      });
    } finally {
      setIsDownloading(false);
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <FileText className="text-primary mr-2 h-5 w-5" />
            Génération en cours...
          </h3>
          <span className="text-sm text-gray-500">Étape 4/4</span>
        </div>
        <div className="animate-pulse space-y-4">
          <div className="h-4 bg-gray-200 rounded w-3/4"></div>
          <div className="h-4 bg-gray-200 rounded w-1/2"></div>
          <div className="h-32 bg-gray-200 rounded"></div>
        </div>
      </div>
    );
  }

  if (!report) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-lg font-semibold text-gray-900 flex items-center">
            <FileText className="text-primary mr-2 h-5 w-5" />
            Aperçu du rapport
          </h3>
          <span className="text-sm text-gray-500">Étape 4/4</span>
        </div>
        <div className="text-center py-8">
          <p className="text-gray-500">Aucun rapport généré pour le moment.</p>
        </div>
      </div>
    );
  }

  const formatReportContent = (content: string | object | null) => {
    if (!content) return "Contenu non disponible";
    
    if (typeof content === "string") {
      // Split by sections and format
      const sections = content.split(/\n\n+/);
      return sections.map((section, index) => {
        const lines = section.trim().split('\n');
        const title = lines[0];
        const body = lines.slice(1).join('\n');
        
        return (
          <div key={index} className="mb-4">
            {title.match(/^\d+\./) && (
              <h4 className="font-semibold text-gray-900 mb-2">{title}</h4>
            )}
            <div className="text-sm text-gray-700">
              {body.split(/\[([^\]]+)\]/).map((part, i) => {
                if (i % 2 === 1) {
                  return (
                    <span key={i} className="bg-yellow-100 px-1 rounded">
                      [{part}]
                    </span>
                  );
                }
                return part;
              })}
            </div>
          </div>
        );
      });
    }
    
    return JSON.stringify(content, null, 2);
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <FileText className="text-primary mr-2 h-5 w-5" />
          Aperçu du rapport généré
        </h3>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">Étape 4/4</span>
          <Button 
            onClick={handleDownload}
            disabled={isDownloading}
            className="bg-green-600 hover:bg-green-700"
          >
            <Download className="mr-2 h-4 w-4" />
            {isDownloading ? "Téléchargement..." : "Télécharger PDF"}
          </Button>
        </div>
      </div>

      {/* Report Content Preview */}
      <div className="border border-gray-200 rounded-lg bg-gray-50">
        <div className="p-4 border-b border-gray-200 bg-white rounded-t-lg">
          <h4 className="font-semibold text-gray-900">{report.title}</h4>
          <p className="text-sm text-gray-500">
            Généré le {report.createdAt ? new Date(report.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
          </p>
        </div>
        
        <ScrollArea className="h-96 p-6">
          <div className="space-y-4">
            {formatReportContent(report.content as string | null)}
            
            {typeof report.content === "string" && report.content.includes('[') && (
              <div className="mt-4 p-3 bg-white border border-yellow-300 rounded-md">
                <div className="text-xs text-yellow-700 flex items-center">
                  <AlertTriangle className="h-4 w-4 mr-1" />
                  Éléments surlignés à vérifier
                </div>
              </div>
            )}
          </div>
        </ScrollArea>
      </div>

      {/* Collaborative Editor Actions */}
      <div className="mt-4 flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Button variant="ghost" size="sm" className="text-primary hover:text-primary/80">
            <Edit className="mr-1 h-4 w-4" />
            Modifier
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-700">
            <MessageCircle className="mr-1 h-4 w-4" />
            Commenter
          </Button>
          <Button variant="ghost" size="sm" className="text-gray-600 hover:text-gray-700">
            <History className="mr-1 h-4 w-4" />
            Historique
          </Button>
        </div>
        <div className="flex items-center space-x-2 text-sm text-gray-500">
          <Clock className="h-4 w-4" />
          <span>
            Dernière modification: {
              report.updatedAt 
                ? new Date(report.updatedAt).toLocaleString('fr-FR')
                : 'N/A'
            }
          </span>
        </div>
      </div>
    </div>
  );
}
