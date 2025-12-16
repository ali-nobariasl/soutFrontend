import { useState } from "react";
import { Coins, Gem, SendHorizontal, ArrowLeftRight } from "lucide-react";
import { CurrencyForm } from "./CurrencyForm";
import { GoldForm } from "./GoldForm";
import { SwiftOrderForm } from "./SwiftOrderForm";
import { TransferForm } from "./TransferForm";

type TransactionType = "currency" | "gold" | "swift" | "transfer";

export function TransactionTypeSelector() {
  const [activeType, setActiveType] = useState<TransactionType>("currency");

  const transactionTypes = [
    {
      id: "currency" as TransactionType,
      label: "Currency",
      icon: Coins,
      color: "blue",
    },
    {
      id: "gold" as TransactionType,
      label: "Gold",
      icon: Gem,
      color: "amber",
    },
    {
      id: "swift" as TransactionType,
      label: "Swift Order",
      icon: SendHorizontal,
      color: "purple",
    },
    {
      id: "transfer" as TransactionType,
      label: "Transfer",
      icon: ArrowLeftRight,
      color: "green",
    },
  ];

  return (
    <div className="space-y-4">
      {/* Transaction Type Buttons */}
      <div>
        <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">Transaction Type</label>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {transactionTypes.map((type) => {
            const Icon = type.icon;
            const isActive = activeType === type.id;
            
            return (
              <button
                key={type.id}
                onClick={() => setActiveType(type.id)}
                className={`
                  relative p-3 rounded-md border-2 transition-all duration-200
                  ${
                    isActive
                      ? type.color === "blue"
                        ? "border-blue-500 bg-blue-50 dark:bg-blue-900/30"
                        : type.color === "amber"
                        ? "border-amber-500 bg-amber-50 dark:bg-amber-900/30"
                        : type.color === "purple"
                        ? "border-purple-500 bg-purple-50 dark:bg-purple-900/30"
                        : "border-green-500 bg-green-50 dark:bg-green-900/30"
                      : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-600"
                  }
                `}
              >
                <div className="flex items-center justify-center gap-2">
                  <Icon className={`w-4 h-4 ${
                    isActive
                      ? type.color === "blue"
                        ? "text-blue-600 dark:text-blue-400"
                        : type.color === "amber"
                        ? "text-amber-600 dark:text-amber-400"
                        : type.color === "purple"
                        ? "text-purple-600 dark:text-purple-400"
                        : "text-green-600 dark:text-green-400"
                      : "text-gray-600 dark:text-gray-400"
                  }`} />
                  <span className={`text-sm ${
                    isActive
                      ? type.color === "blue"
                        ? "text-blue-700 dark:text-blue-300"
                        : type.color === "amber"
                        ? "text-amber-700 dark:text-amber-300"
                        : type.color === "purple"
                        ? "text-purple-700 dark:text-purple-300"
                        : "text-green-700 dark:text-green-300"
                      : "text-gray-700 dark:text-gray-300"
                  }`}>
                    {type.label}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Form Fields Section */}
      <div className="border-t border-gray-200 dark:border-gray-600 pt-4">
        {activeType === "currency" && <CurrencyForm />}
        {activeType === "gold" && <GoldForm />}
        {activeType === "swift" && <SwiftOrderForm />}
        {activeType === "transfer" && <TransferForm />}
      </div>
    </div>
  );
}