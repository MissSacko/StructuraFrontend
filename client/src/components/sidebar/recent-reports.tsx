import { Download, Circle } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { downloadReport } from "@/lib/api";
import { useToast } from "@/hooks/use-toast";
import type { Report } from "@shared/schema";

export default function RecentReports() {
  const { toast } = useToast();
  
  const { data: reports = [], isLoading } = useQuery<Report[]>({
    queryKey: ['/api/reports']
  });

  const handleDownload = async (report: Report) => {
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
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors du téléchargement du rapport.",
        variant: "destructive"
      });
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-500';
      case 'generating':
        return 'text-yellow-500';
      case 'error':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <Circle className="text-gray-600 mr-2 h-5 w-5" />
          Rapports récents
        </h3>
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <Circle className="text-gray-600 mr-2 h-5 w-5" />
        Rapports récents
      </h3>
      
      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="text-center py-4">
            <p className="text-gray-500 text-sm">Aucun rapport récent</p>
          </div>
        ) : (
          reports.slice(0, 5).map(report => (
            <div 
              key={report.id}
              className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
            >
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900 truncate">{report.title}</p>
                <p className="text-xs text-gray-500">
                  {report.createdAt ? new Date(report.createdAt).toLocaleDateString('fr-FR') : 'N/A'}
                </p>
              </div>
              <div className="flex items-center space-x-2">
                <Circle className={`w-2 h-2 rounded-full ${getStatusColor(report.status || 'draft')}`} />
                {report.status === 'completed' && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleDownload(report)}
                    className="text-gray-400 hover:text-gray-600 p-1"
                  >
                    <Download className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </div>
          ))
        )}
      </div>
      
      {reports.length > 0 && (
        <div className="mt-4">
          <Button variant="ghost" className="w-full text-primary hover:text-primary/80">
            Voir tous les rapports
          </Button>
        </div>
      )}
    </div>
  );
}
