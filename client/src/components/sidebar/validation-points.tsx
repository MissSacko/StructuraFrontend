import { useState } from "react";
import { CheckSquare, Square } from "lucide-react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient } from "@/lib/queryClient";
import { apiRequest } from "@/lib/queryClient";
import type { ValidationPoint } from "@shared/schema";

interface ValidationPointsProps {
  reportId: string | null;
}

export default function ValidationPoints({ reportId }: ValidationPointsProps) {
  const { data: validationPoints = [], isLoading } = useQuery<ValidationPoint[]>({
    queryKey: ['/api/reports', reportId, 'validation-points'],
    enabled: !!reportId
  });

  const updatePointMutation = useMutation({
    mutationFn: async ({ id, isValidated }: { id: string; isValidated: boolean }) => {
      return apiRequest('PATCH', `/api/validation-points/${id}`, { isValidated });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reports', reportId, 'validation-points'] });
    }
  });

  const handleToggleValidation = (point: ValidationPoint) => {
    updatePointMutation.mutate({
      id: point.id,
      isValidated: !point.isValidated
    });
  };

  const validatedCount = validationPoints.filter(p => p.isValidated).length;
  const totalCount = validationPoints.length;

  if (isLoading) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <CheckSquare className="text-yellow-500 mr-2 h-5 w-5" />
          Points à valider
        </h3>
        <div className="animate-pulse space-y-3">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-16 bg-gray-200 rounded-lg"></div>
          ))}
        </div>
      </div>
    );
  }

  if (!reportId || validationPoints.length === 0) {
    return (
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
          <CheckSquare className="text-yellow-500 mr-2 h-5 w-5" />
          Points à valider
        </h3>
        <div className="text-center py-4">
          <p className="text-gray-500 text-sm">Aucun point de validation disponible</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
        <CheckSquare className="text-yellow-500 mr-2 h-5 w-5" />
        Points à valider
      </h3>
      
      <div className="space-y-3">
        {validationPoints.map(point => (
          <div 
            key={point.id}
            className={`flex items-start space-x-3 p-3 border rounded-lg cursor-pointer transition-colors ${
              point.isValidated 
                ? 'bg-green-50 border-green-200' 
                : 'bg-yellow-50 border-yellow-200'
            }`}
            onClick={() => handleToggleValidation(point)}
          >
            <div className="mt-1">
              {point.isValidated ? (
                <CheckSquare className="h-5 w-5 text-green-600" />
              ) : (
                <Square className="h-5 w-5 text-yellow-600" />
              )}
            </div>
            <div className="flex-1">
              <p className="text-sm font-medium text-gray-900">{point.description}</p>
              {point.detail && (
                <p className="text-xs text-gray-600 mt-1">{point.detail}</p>
              )}
            </div>
          </div>
        ))}
      </div>
      
      <div className="mt-4 text-center">
        <span className="text-sm text-gray-500">
          {totalCount - validatedCount} point(s) restant(s) à valider
        </span>
      </div>
    </div>
  );
}
