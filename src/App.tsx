import { FormHeader } from "./components/FormHeader";
import { TransactionTypeSelector } from "./components/TransactionTypeSelector";
import { SideNavigation } from "./components/SideNavigation";
import { TopNavigation } from "./components/TopNavigation";
import { useState } from "react";

export default function App() {
  const [isSideNavOpen, setIsSideNavOpen] = useState(false);

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors">
      {/* Top Navigation - Fixed at top */}
      <div className="fixed top-0 left-0 right-0 z-30">
        <TopNavigation onMenuClick={() => setIsSideNavOpen(!isSideNavOpen)} />
      </div>
      
      {/* Content Area with Side Nav - Below top nav */}
      <div className="flex pt-16">
        {/* Side Navigation - Fixed below top nav */}
        <div className="lg:fixed lg:left-0 lg:top-16 lg:bottom-0 lg:z-20">
          <SideNavigation 
            isOpen={isSideNavOpen} 
            onClose={() => setIsSideNavOpen(false)} 
          />
        </div>
        
        {/* Main Content - With left margin for side nav */}
        <main className="flex-1 lg:ml-64 overflow-auto p-4 sm:p-8">
          <div className="max-w-4xl mx-auto">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-md p-6 transition-colors">
              {/* Title */}
              <h1 className="dark:text-white mb-4">Accounting Transaction Form</h1>
              
              <FormHeader />
              
              {/* Transaction Type Selector */}
              <div className="mt-6">
                <TransactionTypeSelector />
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}