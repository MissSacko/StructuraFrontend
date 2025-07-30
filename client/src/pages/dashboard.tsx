import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import Header from "@/components/layout/header";
import FileUploadSection from "@/components/upload/file-upload-section";
import ProductFormSection from "@/components/product/product-form-section";
import AIGenerationSection from "@/components/ai/ai-generation-section";
import ReportPreview from "@/components/report/report-preview";
import ValidationPoints from "@/components/sidebar/validation-points";
import RecentReports from "@/components/sidebar/recent-reports";
import QuickActions from "@/components/sidebar/quick-actions";
import ProgressIndicator from "@/components/ui/progress-indicator";

import type { StructuredProduct, Report } from "@shared/schema";

interface ProductData {
  issuer?: string;
  underlying?: string;
  duration?: string;
  rate?: string;
  barrier?: string;
  paymentMode?: string;
  description?: string;
}

export default function Dashboard() {
  const [currentStep, setCurrentStep] = useState(1);
  const [uploadedFiles, setUploadedFiles] = useState<{ dic: string | null; ts: string | null }>({ dic: null, ts: null });
  const [productData, setProductData] = useState<ProductData>({});
  const [currentProduct, setCurrentProduct] = useState<StructuredProduct | null>(null);
  const [currentReport, setCurrentReport] = useState<Report | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [aiProgress, setAiProgress] = useState(0);
  const { toast } = useToast();

  const createProductMutation = useMutation({
    mutationFn: async (data: ProductData) => {
      const response = await apiRequest('POST', '/api/products', {
        ...data,
        dicFileName: uploadedFiles.dic,
        tsFileName: uploadedFiles.ts
      });
      return response.json();
    },
    onSuccess: (product: StructuredProduct) => {
      setCurrentProduct(product);
      setCurrentStep(3);
    },
    onError: (error: any) => {
      toast({
        title: "Erreur",
        description: "Erreur lors de la création du produit.",
        variant: "destructive"
      });
    }
  });

  const generateReportMutation = useMutation({
    mutationFn: async (productId: string) => {
      const response = await apiRequest('POST', '/api/reports', { productId });
      return response.json();
    },
    onSuccess: (report: Report) => {
      setCurrentReport(report);
      setCurrentStep(4);
      setIsGenerating(false);
      setAiProgress(100);
      toast({
        title: "Succès",
        description: "Rapport généré avec succès.",
      });
    },
    onError: (error: any) => {
      setIsGenerating(false);
      toast({
        title: "Erreur",
        description: "Erreur lors de la génération du rapport.",
        variant: "destructive"
      });
    }
  });

  const handleFilesUploaded = (dic: string | null, ts: string | null) => {
    setUploadedFiles({ dic, ts });
    if (dic || ts) {
      setCurrentStep(2);
    }
  };

  const handleProductChange = (data: ProductData) => {
    setProductData(data);
  };

  const handleGenerateReport = async () => {
    if (!currentProduct) {
      // Create product first
      const hasRequiredData = productData.description || productData.issuer || productData.underlying;
      
      if (!hasRequiredData) {
        toast({
          title: "Erreur",
          description: "Veuillez remplir au moins une description du produit.",
          variant: "destructive"
        });
        return;
      }

      createProductMutation.mutate(productData);
      return;
    }

    // Generate report
    setIsGenerating(true);
    setAiProgress(0);
    
    // Simulate progress
    const progressInterval = setInterval(() => {
      setAiProgress(prev => {
        if (prev >= 90) {
          clearInterval(progressInterval);
          return 90;
        }
        return prev + 10;
      });
    }, 1000);

    generateReportMutation.mutate(currentProduct.id);
  };

  const handleNewReport = () => {
    setCurrentStep(1);
    setUploadedFiles({ dic: null, ts: null });
    setProductData({});
    setCurrentProduct(null);
    setCurrentReport(null);
    setIsGenerating(false);
    setAiProgress(0);
  };

  // Auto-advance steps based on data
  useEffect(() => {
    if (currentStep === 2 && currentProduct) {
      setCurrentStep(3);
    }
  }, [currentStep, currentProduct]);

  return (
    <div className="min-h-screen bg-gray-50">
      <Header activeTab="dashboard" />
      
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Page Header */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-2">Créer un nouveau rapport d'adéquation</h2>
          <p className="text-gray-600">Uploadez vos documents et laissez l'IA générer automatiquement votre rapport structuré</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main Workspace */}
          <div className="lg:col-span-2 space-y-6">
            {/* File Upload Section */}
            <FileUploadSection onFilesUploaded={handleFilesUploaded} />

            {/* Product Form Section */}
            {currentStep >= 2 && (
              <ProductFormSection 
                productData={productData}
                onProductChange={handleProductChange}
              />
            )}

            {/* Generate Report Button */}
            {currentStep >= 2 && !isGenerating && !currentReport && (
              <div className="flex justify-center">
                <button
                  onClick={handleGenerateReport}
                  disabled={createProductMutation.isPending || generateReportMutation.isPending}
                  className="bg-primary hover:bg-primary/90 text-white px-8 py-3 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  {createProductMutation.isPending ? "Création du produit..." : "Générer le rapport avec l'IA"}
                </button>
              </div>
            )}

            {/* AI Generation Section */}
            {(currentStep >= 3 || isGenerating) && (
              <AIGenerationSection 
                isGenerating={isGenerating}
                progress={aiProgress}
              />
            )}

            {/* Report Preview */}
            {currentStep >= 4 && (
              <ReportPreview 
                report={currentReport}
                isLoading={generateReportMutation.isPending}
              />
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            <ValidationPoints reportId={currentReport?.id || null} />
            <RecentReports />
            <QuickActions onNewReport={handleNewReport} />
          </div>
        </div>
      </div>

      {/* Progress Indicator */}
      <ProgressIndicator 
        currentStep={currentStep}
        totalSteps={4}
        isVisible={currentStep > 1 && currentStep < 4}
      />
    </div>
  );
}
