import { Plus, FolderOpen, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";

interface QuickActionsProps {
  onNewReport?: () => void;
}

export default function QuickActions({ onNewReport }: QuickActionsProps) {
  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4">Actions rapides</h3>
      
      <div className="space-y-3">
        <Button 
          onClick={onNewReport}
          className="w-full bg-primary hover:bg-primary/90 justify-center"
        >
          <Plus className="mr-2 h-4 w-4" />
          Nouveau rapport
        </Button>
        
        <Button 
          variant="secondary" 
          className="w-full justify-center"
        >
          <FolderOpen className="mr-2 h-4 w-4" />
          Ouvrir modèle
        </Button>
        
        <Button 
          variant="secondary" 
          className="w-full justify-center"
        >
          <Settings className="mr-2 h-4 w-4" />
          Paramètres IA
        </Button>
      </div>
    </div>
  );
}
