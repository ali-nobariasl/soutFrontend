import { useState } from "react";
import { 
  Plus, 
  LayoutDashboard, 
  Coins, 
  Gem, 
  SendHorizontal, 
  ArrowLeftRight, 
  Users, 
  FileText, 
  Wallet, 
  Receipt, 
  Sliders,
  ChevronRight,
  X
} from "lucide-react";

type MenuItem = {
  id: string;
  label: string;
  icon: React.ElementType;
  hasSubmenu?: boolean;
};

const menuItems: MenuItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard, hasSubmenu: true },
  { id: "currency", label: "Currency", icon: Coins, hasSubmenu: true },
  { id: "gold", label: "Gold", icon: Gem, hasSubmenu: true },
  { id: "swift", label: "Swift Orders", icon: SendHorizontal, hasSubmenu: true },
  { id: "transfers", label: "Transfers", icon: ArrowLeftRight, hasSubmenu: true },
  { id: "customers", label: "Customers", icon: Users, hasSubmenu: true },
  { id: "reports", label: "Reports", icon: FileText, hasSubmenu: true },
  { id: "assets", label: "My Assets", icon: Wallet, hasSubmenu: true },
  { id: "expenses", label: "Expenses", icon: Receipt, hasSubmenu: true },
];

interface SideNavigationProps {
  currentPage?: string;
  isOpen?: boolean;
  onClose?: () => void;
}

export function SideNavigation({ currentPage = "new", isOpen = true, onClose }: SideNavigationProps) {
  const [activeItem, setActiveItem] = useState(currentPage);

  return (
    <>
      {/* Mobile Overlay */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={onClose}
        />
      )}

      {/* Side Navigation */}
      <div className={`
        fixed lg:relative flex flex-col h-full w-64 bg-white dark:bg-gray-800 border-r border-gray-200 dark:border-gray-700 transition-all duration-300 z-50
        ${isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        {/* Mobile Close Button */}
        <div className="lg:hidden flex justify-end p-4 border-b border-gray-200 dark:border-gray-700">
          <button
            onClick={onClose}
            className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            aria-label="Close Menu"
          >
            <X className="w-5 h-5 text-gray-700 dark:text-gray-300" />
          </button>
        </div>

      {/* New Button */}
      <div className="p-4">
        <button
          onClick={() => setActiveItem("new")}
          className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors shadow-md hover:shadow-lg"
        >
          <Plus className="w-5 h-5" />
          <span>New</span>
        </button>
      </div>

      {/* Navigation Items */}
      <nav className="flex-1 overflow-y-auto px-2 py-2">
        <ul className="space-y-1">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const isActive = activeItem === item.id;
            
            return (
              <li key={item.id}>
                <button
                  onClick={() => setActiveItem(item.id)}
                  className={`
                    w-full flex items-center justify-between px-3 py-2.5 rounded-lg transition-all duration-200
                    ${
                      isActive
                        ? "bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                        : "text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700"
                    }
                  `}
                >
                  <div className="flex items-center gap-3">
                    <Icon className="w-5 h-5" />
                    <span className="text-sm">{item.label}</span>
                  </div>
                  {item.hasSubmenu && (
                    <ChevronRight className={`w-4 h-4 ${isActive ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-500"}`} />
                  )}
                </button>
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Customize Button */}
      <div className="p-4 border-t border-gray-200 dark:border-gray-700">
        <button
          onClick={() => setActiveItem("customize")}
          className={`
            w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border transition-all duration-200
            ${
              activeItem === "customize"
                ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400"
                : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
            }
          `}
        >
          <Sliders className="w-5 h-5" />
          <span className="text-sm">Customize</span>
        </button>
      </div>
    </div>
    </>
  );
}