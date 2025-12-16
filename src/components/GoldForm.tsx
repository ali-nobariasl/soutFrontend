import { useState, useEffect } from "react";
import { User, Coins, TrendingUp, TrendingDown, Plus, Trash2, Paperclip } from "lucide-react";
import { formatCurrency, formatWeight } from "../utils/formatters";
import { FormActions } from "./FormActions";

type TransactionDirection = "buy" | "sell";
type CaratBase = "750" | "995";
type TransferType = "pay" | "receive";
type TransferAsset = "gold" | "currency";

interface Transfer {
  id: string;
  datetime: string;
  amount: string;
  assetType: TransferAsset;
  goldCarat?: string; // For gold transfers
  type: TransferType;
  destinationAccount: string;
  reference: string;
  description: string;
  attachment: File | null;
}

// Mock customer data - replace with actual data source
const customers = [
  { 
    id: "1", 
    name: "Acme Corporation",
    goldBalance: 2500.00, // in grams at 995 carat equivalent
    balances: { "USD": -5000, "EUR": 10000, "GBP": 2500, "CAD": -1200, "AUD": 0, "JPY": 150000, "CHF": 3000, "CNY": -8000, "AED": 5000, "SAR": -2000 }
  },
  { 
    id: "2", 
    name: "Global Industries LLC",
    goldBalance: -1500.00,
    balances: { "USD": 15000, "EUR": -3000, "GBP": 0, "CAD": 5000, "AUD": -2000, "JPY": 0, "CHF": 1500, "CNY": 20000, "AED": -1000, "SAR": 0 }
  },
  { 
    id: "3", 
    name: "Smith & Associates",
    goldBalance: 5000.00,
    balances: { "USD": -8000, "EUR": 5000, "GBP": -1500, "CAD": 0, "AUD": 3000, "JPY": -50000, "CHF": 0, "CNY": 10000, "AED": 0, "SAR": 4000 }
  },
  { 
    id: "4", 
    name: "Tech Solutions Inc",
    goldBalance: 0,
    balances: { "USD": 0, "EUR": -7000, "GBP": 4000, "CAD": 2500, "AUD": 0, "JPY": 100000, "CHF": -2000, "CNY": 0, "AED": 3500, "SAR": -5000 }
  },
  { 
    id: "5", 
    name: "Modern Enterprises",
    goldBalance: -3200.00,
    balances: { "USD": 12000, "EUR": 0, "GBP": -3000, "CAD": 0, "AUD": 5000, "JPY": 0, "CHF": 4000, "CNY": -15000, "AED": 0, "SAR": 2500 }
  },
];

// Common currencies
const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "CNY", "AED", "SAR"];

export function GoldForm() {
  const [customerId, setCustomerId] = useState("");
  const [transactionDirection, setTransactionDirection] = useState<TransactionDirection>("buy");
  const [caratBase, setCaratBase] = useState<CaratBase>("995");
  const [carat, setCarat] = useState("");
  const [weightGrams, setWeightGrams] = useState("");
  const [currency, setCurrency] = useState("USD");
  const [pricePerGram, setPricePerGram] = useState("");
  const [transactionDescription, setTransactionDescription] = useState("");
  const [transfers, setTransfers] = useState<Transfer[]>([]);
  
  // Calculated values
  const [adjustedWeight, setAdjustedWeight] = useState<number>(0);
  const [totalPrice, setTotalPrice] = useState<number>(0);

  // Add new transfer
  const addTransfer = () => {
    // Get current date and time in YYYY-MM-DDTHH:MM format for datetime-local input
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const currentDateTime = `${year}-${month}-${day}T${hours}:${minutes}`;
    
    const newTransfer: Transfer = {
      id: Date.now().toString(),
      datetime: currentDateTime,
      amount: "",
      assetType: "currency",
      goldCarat: carat || "", // Default to main transaction carat
      type: "pay",
      destinationAccount: "",
      reference: "",
      description: "",
      attachment: null
    };
    setTransfers([...transfers, newTransfer]);
  };

  // Remove transfer
  const removeTransfer = (id: string) => {
    setTransfers(transfers.filter(t => t.id !== id));
  };

  // Update transfer
  const updateTransfer = (id: string, field: keyof Transfer, value: any) => {
    setTransfers(transfers.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  // Calculate remaining amounts for gold and currency
  const calculateRemaining = () => {
    if (!adjustedWeight || !totalPrice) {
      return { goldRemaining: 0, currencyRemaining: 0 };
    }

    let goldTotal = 0;
    let currencyTotal = 0;
    const baseValue = parseFloat(caratBase);

    transfers.forEach(transfer => {
      const amount = parseFloat(transfer.amount) || 0;
      if (transfer.assetType === "gold") {
        // Convert gold amount to base standard
        const transferCarat = parseFloat(transfer.goldCarat || "0");
        const adjustedGoldAmount = (amount * transferCarat) / baseValue;
        goldTotal += transfer.type === "receive" ? adjustedGoldAmount : -adjustedGoldAmount;
      } else if (transfer.assetType === "currency") {
        currencyTotal += transfer.type === "receive" ? amount : -amount;
      }
    });

    // Based on transaction direction, calculate what needs to be filled
    if (transactionDirection === "sell") {
      // We sell gold (we give gold, receive currency)
      // Customer owes us currency, we owe customer gold
      return {
        goldRemaining: -adjustedWeight - goldTotal, // Negative because we owe customer
        currencyRemaining: totalPrice - currencyTotal // Positive because customer owes us
      };
    } else {
      // We buy gold (we receive gold, give currency)
      // Customer owes us gold, we owe customer currency
      return {
        goldRemaining: adjustedWeight - goldTotal, // Positive because customer owes us
        currencyRemaining: -totalPrice - currencyTotal // Negative because we owe customer
      };
    }
  };

  const { goldRemaining, currencyRemaining } = calculateRemaining();

  // Perform calculations
  useEffect(() => {
    if (weightGrams && carat) {
      const weight = parseFloat(weightGrams);
      const caratValue = parseFloat(carat);
      const baseValue = parseFloat(caratBase);
      
      if (!isNaN(weight) && !isNaN(caratValue) && !isNaN(baseValue)) {
        // Calculate adjusted weight: (Weight × Carat) / Base Carat
        const adjusted = (weight * caratValue) / baseValue;
        setAdjustedWeight(adjusted);
      } else {
        setAdjustedWeight(0);
      }
    } else {
      setAdjustedWeight(0);
    }
  }, [weightGrams, carat, caratBase]);

  // Calculate price separately
  useEffect(() => {
    if (adjustedWeight > 0 && pricePerGram) {
      const price = parseFloat(pricePerGram);
      if (!isNaN(price)) {
        setTotalPrice(adjustedWeight * price);
      } else {
        setTotalPrice(0);
      }
    } else {
      setTotalPrice(0);
    }
  }, [adjustedWeight, pricePerGram]);

  // Helper function to get customer balances
  const getCustomerBalances = () => {
    if (!customerId) return null;
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return null;

    const goldBalance = customer.goldBalance || 0;
    const currencyBalance = customer.balances[currency] || 0;
    
    // Calculate balance changes based on transaction direction
    let goldBalanceAfter = goldBalance;
    let currencyBalanceAfter = currencyBalance;
    
    if (adjustedWeight > 0 && totalPrice > 0) {
      if (transactionDirection === "sell") {
        // We sell gold to customer (we give gold, receive currency)
        goldBalanceAfter = goldBalance - adjustedWeight; // Decrease gold receivable or increase gold payable
        currencyBalanceAfter = currencyBalance + totalPrice; // Increase currency receivable or decrease currency payable
      } else {
        // We buy gold from customer (we receive gold, give currency)
        goldBalanceAfter = goldBalance + adjustedWeight; // Increase gold receivable or decrease gold payable
        currencyBalanceAfter = currencyBalance - totalPrice; // Decrease currency receivable or increase currency payable
      }
    }

    // Calculate transfer effects
    let goldTransferTotal = 0;
    let currencyTransferTotal = 0;
    const baseValue = parseFloat(caratBase);

    transfers.forEach(transfer => {
      const amount = parseFloat(transfer.amount) || 0;
      if (transfer.assetType === "gold") {
        // Convert gold amount to base standard
        const transferCarat = parseFloat(transfer.goldCarat || "0");
        const adjustedGoldAmount = (amount * transferCarat) / baseValue;
        goldTransferTotal += transfer.type === "receive" ? adjustedGoldAmount : -adjustedGoldAmount;
      } else if (transfer.assetType === "currency") {
        currencyTransferTotal += transfer.type === "receive" ? amount : -amount;
      }
    });

    // Apply transfers to the balances
    const goldFinalBalance = goldBalanceAfter - goldTransferTotal;
    const currencyFinalBalance = currencyBalanceAfter - currencyTransferTotal;
    
    return {
      customer,
      goldBalance,
      goldBalanceAfter,
      goldFinalBalance,
      goldTransferTotal,
      currencyBalance,
      currencyBalanceAfter,
      currencyFinalBalance,
      currencyTransferTotal
    };
  };

  const balanceInfo = getCustomerBalances();

  return (
    <div className="space-y-6">
      {/* Customer Selection */}
      <div>
        <label htmlFor="customer-gold" className="block text-gray-700 dark:text-gray-300 mb-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span>Customer / Client</span>
          </div>
        </label>
        <select
          id="customer-gold"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
        >
          <option value="">Select a customer...</option>
          {customers.map((customer) => (
            <option key={customer.id} value={customer.id}>
              {customer.name}
            </option>
          ))}
        </select>
      </div>

      {/* Transaction Direction */}
      <div>
        <label className="block text-gray-700 dark:text-gray-300 mb-2">Transaction Direction</label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setTransactionDirection("buy")}
            className={`
              p-4 rounded-lg border-2 transition-all duration-200
              ${
                transactionDirection === "buy"
                  ? "border-green-500 bg-green-50 dark:bg-green-900/30"
                  : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-600"
              }
            `}
          >
            <div className="flex items-center justify-center gap-2">
              <TrendingUp className={`w-5 h-5 ${transactionDirection === "buy" ? "text-green-600 dark:text-green-400" : "text-gray-600 dark:text-gray-400"}`} />
              <span className={transactionDirection === "buy" ? "text-green-700 dark:text-green-300" : "text-gray-700 dark:text-gray-300"}>
                Buy
              </span>
            </div>
          </button>
          
          <button
            type="button"
            onClick={() => setTransactionDirection("sell")}
            className={`
              p-4 rounded-lg border-2 transition-all duration-200
              ${
                transactionDirection === "sell"
                  ? "border-red-500 bg-red-50 dark:bg-red-900/30"
                  : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-600"
              }
            `}
          >
            <div className="flex items-center justify-center gap-2">
              <TrendingDown className={`w-5 h-5 ${transactionDirection === "sell" ? "text-red-600 dark:text-red-400" : "text-gray-600 dark:text-gray-400"}`} />
              <span className={transactionDirection === "sell" ? "text-red-700 dark:text-red-300" : "text-gray-700 dark:text-gray-300"}>
                Sell
              </span>
            </div>
          </button>
        </div>
      </div>

      {/* Carat Base Selection */}
      <div>
        <label className="block text-gray-700 dark:text-gray-300 mb-2">Carat Base Standard</label>
        <div className="grid grid-cols-2 gap-4">
          <button
            type="button"
            onClick={() => setCaratBase("750")}
            className={`
              p-4 rounded-lg border-2 transition-all duration-200
              ${
                caratBase === "750"
                  ? "border-amber-500 bg-amber-50 dark:bg-amber-900/30"
                  : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-600"
              }
            `}
          >
            <div className="text-center">
              <div className={`text-lg ${caratBase === "750" ? "text-amber-700 dark:text-amber-300" : "text-gray-700 dark:text-gray-300"}`}>
                750
              </div>
              <div className={`text-xs ${caratBase === "750" ? "text-amber-600 dark:text-amber-400" : "text-gray-500 dark:text-gray-400"}`}>
                18K Standard
              </div>
            </div>
          </button>
          
          <button
            type="button"
            onClick={() => setCaratBase("995")}
            className={`
              p-4 rounded-lg border-2 transition-all duration-200
              ${
                caratBase === "995"
                  ? "border-amber-500 bg-amber-50 dark:bg-amber-900/30"
                  : "border-gray-200 dark:border-gray-600 bg-white dark:bg-gray-700 hover:border-gray-300 dark:hover:border-gray-500 hover:bg-gray-50 dark:hover:bg-gray-600"
              }
            `}
          >
            <div className="text-center">
              <div className={`text-lg ${caratBase === "995" ? "text-amber-700 dark:text-amber-300" : "text-gray-700 dark:text-gray-300"}`}>
                995
              </div>
              <div className={`text-xs ${caratBase === "995" ? "text-amber-600 dark:text-amber-400" : "text-gray-500 dark:text-gray-400"}`}>
                24K Standard
              </div>
            </div>
          </button>
        </div>
      </div>

      {/* Carat and Weight */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="carat" className="block text-gray-700 dark:text-gray-300 mb-2">
            Gold Carat (Purity)
          </label>
          <input
            type="number"
            id="carat"
            value={carat}
            onChange={(e) => setCarat(e.target.value)}
            placeholder="e.g., 730, 916, 999"
            step="1"
            min="1"
            max="999"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Purity value (1-999)</p>
        </div>

        <div>
          <label htmlFor="weight" className="block text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4" />
              <span>Actual Weight (grams)</span>
            </div>
          </label>
          <input
            type="number"
            id="weight"
            value={weightGrams}
            onChange={(e) => setWeightGrams(e.target.value)}
            placeholder="0.000"
            step="0.001"
            min="0"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Up to 3 decimal places</p>
        </div>
      </div>

      {/* Weight Conversion Display */}
      {weightGrams && carat && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
          <h4 className="text-amber-900 dark:text-amber-200 mb-2">Weight Conversion</h4>
          <div className="space-y-1 text-sm">
            <p className="text-amber-800 dark:text-amber-300">
              <span className="text-gray-600 dark:text-gray-400">Formula:</span>{" "}
              <span className="font-mono">
                ({weightGrams} g × {carat}) ÷ {caratBase} = {formatWeight(adjustedWeight)} g
              </span>
            </p>
            <p className="text-amber-800 dark:text-amber-300">
              <span className="text-gray-600 dark:text-gray-400">Adjusted Weight ({caratBase} base):</span>{" "}
              <span className="text-lg">{formatWeight(adjustedWeight)} grams</span>
            </p>
          </div>
        </div>
      )}

      {/* Currency and Price */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="currency-gold" className="block text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <Coins className="w-4 h-4" />
              <span>Currency</span>
            </div>
          </label>
          <select
            id="currency-gold"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            {currencies.map((curr) => (
              <option key={curr} value={curr}>
                {curr}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="price-per-gram" className="block text-gray-700 dark:text-gray-300 mb-2">
            Price per Gram
          </label>
          <input
            type="number"
            id="price-per-gram"
            value={pricePerGram}
            onChange={(e) => setPricePerGram(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="transaction-description-gold" className="block text-gray-700 dark:text-gray-300 mb-2">
          Transaction Description
        </label>
        <input
          type="text"
          id="transaction-description-gold"
          value={transactionDescription}
          onChange={(e) => setTransactionDescription(e.target.value)}
          placeholder="Brief description..."
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-amber-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
        />
      </div>

      {/* Transfers Section */}
      <div className="bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-amber-900 dark:text-amber-200">Transfers</h4>
          <button
            type="button"
            onClick={addTransfer}
            className="flex items-center gap-2 px-3 py-1.5 bg-amber-600 hover:bg-amber-700 text-white rounded-md transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Transfer
          </button>
        </div>

        {/* Remaining Amount Summary */}
        {adjustedWeight > 0 && totalPrice > 0 && (
          <div className="mb-4 p-3 bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-md">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Gold Remaining to Fill ({caratBase} base):</p>
                <p className={`font-mono ${Math.abs(goldRemaining) < 0.001 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {formatWeight(Math.abs(goldRemaining))} g {goldRemaining >= 0 ? 'DR' : 'CR'}
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">{currency} Remaining to Fill:</p>
                <p className={`font-mono ${Math.abs(currencyRemaining) < 0.01 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {formatCurrency(Math.abs(currencyRemaining), currency)} {currencyRemaining >= 0 ? 'DR' : 'CR'}
                </p>
              </div>
            </div>
            {Math.abs(goldRemaining) < 0.001 && Math.abs(currencyRemaining) < 0.01 && (
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">✓ Transaction fully allocated</p>
            )}
          </div>
        )}

        {/* Transfers Table */}
        {transfers.length > 0 && (
          <div className="space-y-2">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 text-xs text-gray-600 dark:text-gray-400 px-2 pb-2 border-b border-amber-200 dark:border-amber-700">
              <div className="col-span-2">Date/Time</div>
              <div className="col-span-2">Amount & Asset</div>
              <div className="col-span-1">Type</div>
              <div className="col-span-2">Account</div>
              <div className="col-span-2">Reference</div>
              <div className="col-span-2">Description</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>

            {/* Transfer Rows */}
            {transfers.map((transfer) => (
              <div key={transfer.id} className="grid grid-cols-12 gap-2 items-center bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-md p-2">
                {/* Date/Time */}
                <div className="col-span-2 space-y-1">
                  <input
                    type="datetime-local"
                    value={transfer.datetime}
                    onChange={(e) => updateTransfer(transfer.id, 'datetime', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>

                {/* Amount & Asset Type */}
                <div className="col-span-2 space-y-1">
                  {transfer.assetType === "gold" ? (
                    <>
                      <input
                        type="number"
                        value={transfer.amount}
                        onChange={(e) => updateTransfer(transfer.id, 'amount', e.target.value)}
                        placeholder="Weight (g)"
                        step="0.001"
                        className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      />
                      <input
                        type="number"
                        value={transfer.goldCarat || ""}
                        onChange={(e) => updateTransfer(transfer.id, 'goldCarat', e.target.value)}
                        placeholder="Carat"
                        step="1"
                        min="1"
                        max="999"
                        className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                      />
                    </>
                  ) : (
                    <input
                      type="number"
                      value={transfer.amount}
                      onChange={(e) => updateTransfer(transfer.id, 'amount', e.target.value)}
                      placeholder="0.00"
                      step="0.01"
                      className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                    />
                  )}
                  <select
                    value={transfer.assetType}
                    onChange={(e) => updateTransfer(transfer.id, 'assetType', e.target.value as TransferAsset)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="gold">Gold (g)</option>
                    <option value="currency">{currency}</option>
                  </select>
                </div>

                {/* Type */}
                <div className="col-span-1">
                  <select
                    value={transfer.type}
                    onChange={(e) => updateTransfer(transfer.id, 'type', e.target.value as TransferType)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="pay">Pay</option>
                    <option value="receive">Receive</option>
                  </select>
                </div>

                {/* Destination Account */}
                <div className="col-span-2">
                  <select
                    value={transfer.destinationAccount}
                    onChange={(e) => updateTransfer(transfer.id, 'destinationAccount', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Select...</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Reference */}
                <div className="col-span-2">
                  <input
                    type="text"
                    value={transfer.reference}
                    onChange={(e) => updateTransfer(transfer.id, 'reference', e.target.value)}
                    placeholder="Optional"
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <input
                    type="text"
                    value={transfer.description}
                    onChange={(e) => updateTransfer(transfer.id, 'description', e.target.value)}
                    placeholder="Description"
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-amber-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                {/* Actions */}
                <div className="col-span-1 flex items-center justify-end gap-1">
                  <label className="cursor-pointer p-1 hover:bg-amber-100 dark:hover:bg-amber-900/50 rounded transition-colors">
                    <Paperclip className="w-3.5 h-3.5 text-gray-600 dark:text-gray-400" />
                    <input
                      type="file"
                      onChange={(e) => updateTransfer(transfer.id, 'attachment', e.target.files?.[0] || null)}
                      className="hidden"
                    />
                  </label>
                  {transfer.attachment && (
                    <span className="text-xs text-green-600 dark:text-green-400">✓</span>
                  )}
                  <button
                    type="button"
                    onClick={() => removeTransfer(transfer.id)}
                    className="p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded transition-colors"
                  >
                    <Trash2 className="w-3.5 h-3.5 text-red-600 dark:text-red-400" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}

        {transfers.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400 text-sm">
            No transfers added yet. Click "Add Transfer" to begin.
          </div>
        )}
      </div>

      {/* Transaction Summary */}
      {customerId && adjustedWeight > 0 && totalPrice > 0 && balanceInfo && (
        <div className="bg-amber-50 dark:bg-amber-900/30 border-2 border-amber-300 dark:border-amber-700 rounded-lg p-6">
          <h4 className="text-amber-900 dark:text-amber-200 mb-4">Transaction Summary</h4>
          <div className="space-y-4">
            {/* Customer and Transaction Type */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-amber-200 dark:border-amber-700">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">Customer</p>
                <p className="text-gray-900 dark:text-gray-100">{balanceInfo.customer.name}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">Transaction Type</p>
                <p className={`capitalize ${transactionDirection === "buy" ? "text-green-700 dark:text-green-400" : "text-red-700 dark:text-red-400"}`}>
                  {transactionDirection}
                </p>
              </div>
            </div>

            {/* Transaction Details */}
            <div className="space-y-2 pb-4 border-b border-amber-200 dark:border-amber-700">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Gold Purity (Carat):</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{carat}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Actual Weight:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{formatWeight(parseFloat(weightGrams))} g</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Base Standard:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{caratBase}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Adjusted Weight ({caratBase} base):</span>
                <span className="font-mono text-amber-700 dark:text-amber-400">{formatWeight(adjustedWeight)} g</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Price per Gram:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{formatCurrency(parseFloat(pricePerGram), currency)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {transactionDirection === "sell" ? "We Receive:" : "We Pay:"}
                </span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{formatCurrency(totalPrice, currency)}</span>
              </div>
            </div>

            {/* Balance Changes */}
            <div className="space-y-4">
              <h5 className="text-amber-900 dark:text-amber-200 text-sm">Account Balance Impact</h5>
              
              {/* Gold Account Balance */}
              <div className="bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-md p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-700 dark:text-gray-300">Gold Account (995 base)</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Opening Balance:</span>
                    <span className={`font-mono ${balanceInfo.goldBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatWeight(Math.abs(balanceInfo.goldBalance))} g {balanceInfo.goldBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Transaction:</span>
                    <span className={`font-mono ${(transactionDirection === "sell" ? -1 : 1) * adjustedWeight >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {transactionDirection === "sell" ? "-" : "+"}{formatWeight(adjustedWeight)} g
                    </span>
                  </div>
                  {balanceInfo.goldTransferTotal !== 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Transfers:</span>
                      <span className={`font-mono ${-balanceInfo.goldTransferTotal >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        {-balanceInfo.goldTransferTotal >= 0 ? "+" : ""}{formatWeight(Math.abs(-balanceInfo.goldTransferTotal))} g
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.goldFinalBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatWeight(Math.abs(balanceInfo.goldFinalBalance))} g {balanceInfo.goldFinalBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Currency Account Balance */}
              <div className="bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-md p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-700 dark:text-gray-300">{currency} Account</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Opening Balance:</span>
                    <span className={`font-mono ${balanceInfo.currencyBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.currencyBalance), currency)} {balanceInfo.currencyBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Transaction:</span>
                    <span className={`font-mono ${(transactionDirection === "sell" ? 1 : -1) * totalPrice >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {transactionDirection === "sell" ? "+" : "-"}{formatCurrency(totalPrice, currency)}
                    </span>
                  </div>
                  {balanceInfo.currencyTransferTotal !== 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Transfers:</span>
                      <span className={`font-mono ${-balanceInfo.currencyTransferTotal >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        {-balanceInfo.currencyTransferTotal >= 0 ? "+" : ""}{formatCurrency(Math.abs(-balanceInfo.currencyTransferTotal), currency)}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.currencyFinalBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.currencyFinalBalance), currency)} {balanceInfo.currencyFinalBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Balance Legend */}
              <div className="bg-amber-100 dark:bg-amber-900/50 border border-amber-300 dark:border-amber-700 rounded-md p-3">
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  <strong>DR (Debit)</strong> = Customer owes us (Receivable) • <strong>CR (Credit)</strong> = We owe customer (Payable)
                </p>
              </div>

              {/* Calculation Display */}
              <div className="bg-white dark:bg-gray-800 border border-amber-200 dark:border-amber-700 rounded-md p-3">
                <p className="text-xs text-gray-600 dark:text-gray-400 font-mono">
                  Price Calculation: {formatWeight(adjustedWeight)} g × {formatCurrency(parseFloat(pricePerGram), currency)}/g = {formatCurrency(totalPrice, currency)}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Form Actions */}
      <FormActions />
    </div>
  );
}