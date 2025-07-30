import { useState, useEffect } from "react";
import { Edit, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { parseDescription } from "@/lib/api";

interface ProductData {
  issuer?: string;
  underlying?: string;
  duration?: string;
  rate?: string;
  barrier?: string;
  paymentMode?: string;
  description?: string;
}

interface ProductFormSectionProps {
  productData: ProductData;
  onProductChange: (data: ProductData) => void;
}

export default function ProductFormSection({ productData, onProductChange }: ProductFormSectionProps) {
  const [description, setDescription] = useState(productData.description || "");
  const [isParsing, setIsParsing] = useState(false);
  const { toast } = useToast();

  const handleDescriptionChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setDescription(value);
    onProductChange({ ...productData, description: value });
  };

  const handleParseDescription = async () => {
    if (!description.trim()) {
      toast({
        title: "Erreur",
        description: "Veuillez saisir une description du produit.",
        variant: "destructive"
      });
      return;
    }

    setIsParsing(true);
    try {
      const parsedData = await parseDescription(description);
      onProductChange({ ...productData, ...parsedData });
      toast({
        title: "Succès",
        description: "Description analysée avec succès.",
      });
    } catch (error) {
      toast({
        title: "Erreur",
        description: "Erreur lors de l'analyse de la description.",
        variant: "destructive"
      });
    } finally {
      setIsParsing(false);
    }
  };

  const handleFieldChange = (field: keyof ProductData, value: string) => {
    onProductChange({ ...productData, [field]: value });
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <div className="flex items-center justify-between mb-6">
        <h3 className="text-lg font-semibold text-gray-900 flex items-center">
          <Edit className="text-primary mr-2 h-5 w-5" />
          Description du produit
        </h3>
        <span className="text-sm text-gray-500">Étape 2/4</span>
      </div>

      <div className="space-y-4">
        {/* Natural Language Input */}
        <div>
          <Label className="text-sm font-medium text-gray-700 mb-2">
            Décrivez votre produit en langage naturel
          </Label>
          <div className="relative">
            <Textarea 
              className="w-full p-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary focus:border-transparent resize-none min-h-[120px]" 
              placeholder="Ex: Autocall sur EuroStoxx50, durée 6 ans, coupon annuel 7%, barrière à -40%, capital protégé à 100%..."
              value={description}
              onChange={handleDescriptionChange}
            />
            <div className="absolute bottom-2 right-2">
              <Sparkles className="h-5 w-5 text-purple-500" />
            </div>
          </div>
          <div className="flex items-center justify-between mt-2">
            <p className="text-xs text-gray-500">L'IA analysera automatiquement votre description pour extraire les caractéristiques techniques</p>
            <Button 
              onClick={handleParseDescription}
              disabled={isParsing || !description.trim()}
              size="sm"
              variant="outline"
            >
              {isParsing ? "Analyse..." : "Analyser avec IA"}
            </Button>
          </div>
        </div>

        {/* Structured Fields */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1">Émetteur</Label>
            <Input 
              type="text" 
              placeholder="Ex: BNP Paribas" 
              value={productData.issuer || ""}
              onChange={(e) => handleFieldChange("issuer", e.target.value)}
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1">Sous-jacent</Label>
            <Input 
              type="text" 
              placeholder="Ex: EuroStoxx50" 
              value={productData.underlying || ""}
              onChange={(e) => handleFieldChange("underlying", e.target.value)}
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1">Durée</Label>
            <Input 
              type="text" 
              placeholder="Ex: 6 ans" 
              value={productData.duration || ""}
              onChange={(e) => handleFieldChange("duration", e.target.value)}
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1">Taux/Coupon</Label>
            <Input 
              type="text" 
              placeholder="Ex: 7% annuel" 
              value={productData.rate || ""}
              onChange={(e) => handleFieldChange("rate", e.target.value)}
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1">Barrière</Label>
            <Input 
              type="text" 
              placeholder="Ex: -40%" 
              value={productData.barrier || ""}
              onChange={(e) => handleFieldChange("barrier", e.target.value)}
            />
          </div>
          <div>
            <Label className="text-sm font-medium text-gray-700 mb-1">Mode de paiement</Label>
            <Input 
              type="text" 
              placeholder="Ex: Annuel" 
              value={productData.paymentMode || ""}
              onChange={(e) => handleFieldChange("paymentMode", e.target.value)}
            />
          </div>
        </div>
      </div>
    </div>
  );
}
