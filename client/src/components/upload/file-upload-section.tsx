import { useState } from "react";
import { Upload, FileText, File } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { uploadFiles } from "@/lib/api";

interface FileUploadSectionProps {
  onFilesUploaded: (dic: string | null, ts: string | null) => void;
}

export default function FileUploadSection({ onFilesUploaded }: FileUploadSectionProps) {
  const [dicFile, setDicFile] = useState<File | null>(null);
  const [tsFile, setTsFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const { toast } = useToast();

  const handleDICUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setDicFile(file);
      setUploadSuccess(false);
    }
  };

  const handleTSUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setTsFile(file);
      setUploadSuccess(false);
    }
  };

  const handleUpload = async () => {
    if (!dicFile && !tsFile) {
      toast({
        title: "Erreur",
        description: "Veuillez sélectionner au moins un fichier.",
        variant: "destructive"
      });
      return;
    }

    setIsUploading(true);
    try {
      const response = await uploadFiles(dicFile || undefined, tsFile || undefined);
      setUploadSuccess(true);
      onFilesUploaded(response.dic || null, response.ts || null);
      toast({
        title: "Succès",
        description: "Fichiers uploadés avec succès.",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'upload des fichiers.",
        variant: "destructive"
      });
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Upload className="text-primary mr-2 h-5 w-5" />
          Documents requis
        </h3>
        <span className="text-sm text-gray-500">Étape 1/4</span>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* DIC Upload */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors">
          <div className="mb-4">
            <FileText className="h-12 w-12 text-gray-400 mx-auto" />
          </div>
          <h4 className="font-medium text-gray-900 mb-2">Document d'Information Clé (DIC)</h4>
          <p className="text-sm text-gray-500 mb-4">
            {dicFile ? dicFile.name : "Glissez-déposez ou cliquez pour sélectionner"}
          </p>
          <div className="relative">
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={handleDICUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Button variant="outline" className="pointer-events-none">
              {dicFile ? "Fichier sélectionné" : "Sélectionner le DIC"}
            </Button>
          </div>
        </div>

        {/* TS Upload */}
        <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center hover:border-primary transition-colors">
          <div className="mb-4">
            <File className="h-12 w-12 text-gray-400 mx-auto" />
          </div>
          <h4 className="font-medium text-gray-900 mb-2">Term Sheet (TS)</h4>
          <p className="text-sm text-gray-500 mb-4">
            {tsFile ? tsFile.name : "Glissez-déposez ou cliquez pour sélectionner"}
          </p>
          <div className="relative">
            <input
              type="file"
              accept=".pdf,image/*"
              onChange={handleTSUpload}
              className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            />
            <Button variant="outline" className="pointer-events-none">
              {tsFile ? "Fichier sélectionné" : "Sélectionner le TS"}
            </Button>
          </div>
        </div>
      </div>

      {(dicFile || tsFile) && !uploadSuccess && (
        <div className="mt-4 flex justify-center">
          <Button 
            onClick={handleUpload} 
            disabled={isUploading}
            className="bg-primary hover:bg-primary/90"
          >
            {isUploading ? "Upload en cours..." : "Uploader les fichiers"}
          </Button>
        </div>
      )}

      {uploadSuccess && (
        <div className="mt-4">
          <div className="bg-green-50 border border-green-200 rounded-md p-3">
            <div className="flex items-center">
              <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center mr-2">
                <span className="text-white text-xs">✓</span>
              </div>
              <span className="text-sm text-green-800">Fichiers uploadés avec succès</span>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
