import { Bell, ChartLine } from "lucide-react";

interface HeaderProps {
  activeTab?: string;
}

export default function Header({ activeTab = "dashboard" }: HeaderProps) {
  return (
    <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-r from-primary to-purple-600 rounded-lg flex items-center justify-center">
                <ChartLine className="text-white h-4 w-4" />
              </div>
              <h1 className="text-xl font-bold text-gray-900">Structura</h1>
            </div>
            <nav className="hidden md:flex space-x-8">
              <a 
                href="#" 
                className={`font-medium pb-4 ${
                  activeTab === "dashboard" 
                    ? "text-primary border-b-2 border-primary" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Tableau de bord
              </a>
              <a 
                href="#" 
                className={`font-medium pb-4 ${
                  activeTab === "products" 
                    ? "text-primary border-b-2 border-primary" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Produits
              </a>
              <a 
                href="#" 
                className={`font-medium pb-4 ${
                  activeTab === "reports" 
                    ? "text-primary border-b-2 border-primary" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Rapports
              </a>
              <a 
                href="#" 
                className={`font-medium pb-4 ${
                  activeTab === "archives" 
                    ? "text-primary border-b-2 border-primary" 
                    : "text-gray-600 hover:text-gray-900"
                }`}
              >
                Archives
              </a>
            </nav>
          </div>
          <div className="flex items-center space-x-4">
            <button className="text-gray-600 hover:text-gray-900">
              <Bell className="h-5 w-5" />
            </button>
            <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
              <span className="text-white text-sm font-medium">JD</span>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
}
