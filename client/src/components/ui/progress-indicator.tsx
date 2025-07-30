interface ProgressIndicatorProps {
  currentStep: number;
  totalSteps: number;
  isVisible: boolean;
}

export default function ProgressIndicator({ currentStep, totalSteps, isVisible }: ProgressIndicatorProps) {
  if (!isVisible) return null;

  const progress = Math.round((currentStep / totalSteps) * 100);

  return (
    <div className="fixed bottom-6 right-6 bg-white rounded-full shadow-lg border border-gray-200 p-4 z-50">
      <div className="flex items-center space-x-3">
        <div className="relative">
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
            <span className="text-primary font-bold text-sm">{progress}%</span>
          </div>
          <div className="absolute inset-0 rounded-full border-4 border-primary border-t-transparent animate-pulse"></div>
        </div>
        <div>
          <p className="text-sm font-medium text-gray-900">Rapport en cours</p>
          <p className="text-xs text-gray-500">{currentStep}/{totalSteps} étapes terminées</p>
        </div>
      </div>
    </div>
  );
}
