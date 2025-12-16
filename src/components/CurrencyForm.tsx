import { useState, useEffect } from "react";
import { User, Repeat, TrendingUp, TrendingDown, Plus, Trash2, Paperclip, Calculator, ArrowRight } from "lucide-react";
import { formatCurrency } from "../utils/formatters";
import { FormActions } from "./FormActions";

type TransactionDirection = "buy" | "sell";
type TransferType = "pay" | "receive";

interface Transfer {
  id: string;
  datetime: string;
  amount: string;
  currency: string;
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
    balances: { "USD": -5000, "EUR": 10000, "GBP": 2500, "CAD": -1200, "AUD": 0, "JPY": 150000, "CHF": 3000, "CNY": -8000, "AED": 5000, "SAR": -2000, "USDT": 0 }
  },
  { 
    id: "2", 
    name: "Global Industries LLC",
    balances: { "USD": 15000, "EUR": -3000, "GBP": 0, "CAD": 5000, "AUD": -2000, "JPY": 0, "CHF": 1500, "CNY": 20000, "AED": -1000, "SAR": 0, "USDT": 5000 }
  },
  { 
    id: "3", 
    name: "Smith & Associates",
    balances: { "USD": -8000, "EUR": 5000, "GBP": -1500, "CAD": 0, "AUD": 3000, "JPY": -50000, "CHF": 0, "CNY": 10000, "AED": 0, "SAR": 4000, "USDT": -2000 }
  },
  { 
    id: "4", 
    name: "Tech Solutions Inc",
    balances: { "USD": 0, "EUR": -7000, "GBP": 4000, "CAD": 2500, "AUD": 0, "JPY": 100000, "CHF": -2000, "CNY": 0, "AED": 3500, "SAR": -5000, "USDT": 0 }
  },
  { 
    id: "5", 
    name: "Modern Enterprises",
    balances: { "USD": 12000, "EUR": 0, "GBP": -3000, "CAD": 0, "AUD": 5000, "JPY": 0, "CHF": 4000, "CNY": -15000, "AED": 0, "SAR": 2500, "USDT": 10000 }
  },
];

// Common currencies
const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "CNY", "AED", "SAR", "USDT"];

// Helper function for number formatting
const formatNumber = (num: number, decimals: number = 2): string => {
  return num.toLocaleString('en-US', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals
  });
};

export function CurrencyForm() {
  const [customerId, setCustomerId] = useState("");
  const [transactionDirection, setTransactionDirection] = useState<TransactionDirection>("buy");
  const [sourceCurrency, setSourceCurrency] = useState("USD");
  const [sourceAmount, setSourceAmount] = useState("");
  const [exchangeRate, setExchangeRate] = useState("");
  const [rateOperation, setRateOperation] = useState<"multiply" | "divide" | "percentage">("multiply");
  const [destinationCurrency, setDestinationCurrency] = useState("EUR");
  const [destinationAmount, setDestinationAmount] = useState<number>(0);
  const [transactionDescription, setTransactionDescription] = useState("");
  const [transfers, setTransfers] = useState<Transfer[]>([]);

  // Generate current date and time in ISO format for datetime-local
  const getCurrentDateTime = () => {
    const now = new Date();
    const year = now.getFullYear();
    const month = String(now.getMonth() + 1).padStart(2, '0');
    const day = String(now.getDate()).padStart(2, '0');
    const hours = String(now.getHours()).padStart(2, '0');
    const minutes = String(now.getMinutes()).padStart(2, '0');
    return `${year}-${month}-${day}T${hours}:${minutes}`;
  };

  // Add new transfer
  const addTransfer = () => {
    const newTransfer: Transfer = {
      id: Date.now().toString(),
      datetime: getCurrentDateTime(),
      amount: "",
      currency: sourceCurrency,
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

  // Calculate remaining amounts for each currency
  const calculateRemaining = () => {
    if (!sourceAmount || !destinationAmount) {
      return { sourceRemaining: 0, destRemaining: 0 };
    }

    let sourceTotal = 0;
    let destTotal = 0;

    transfers.forEach(transfer => {
      const amount = parseFloat(transfer.amount) || 0;
      if (transfer.currency === sourceCurrency) {
        sourceTotal += transfer.type === "receive" ? amount : -amount;
      } else if (transfer.currency === destinationCurrency) {
        destTotal += transfer.type === "receive" ? amount : -amount;
      }
    });

    // Based on transaction direction, calculate what needs to be filled
    const sourceAmt = parseFloat(sourceAmount);
    
    if (transactionDirection === "sell") {
      // We sell source currency (we give source, receive dest)
      // Customer owes us destination, we owe customer source
      return {
        sourceRemaining: -sourceAmt - sourceTotal, // Negative because we owe customer
        destRemaining: destinationAmount - destTotal // Positive because customer owes us
      };
    } else {
      // We buy source currency (we receive source, give dest)
      // Customer owes us source, we owe customer destination
      return {
        sourceRemaining: sourceAmt - sourceTotal, // Positive because customer owes us
        destRemaining: -destinationAmount - destTotal // Negative because we owe customer
      };
    }
  };

  const { sourceRemaining, destRemaining } = calculateRemaining();

  // Helper function to get customer balances
  const getCustomerBalances = () => {
    if (!customerId) return null;
    const customer = customers.find(c => c.id === customerId);
    if (!customer) return null;

    const sourceBalance = customer.balances[sourceCurrency] || 0;
    const destBalance = customer.balances[destinationCurrency] || 0;
    
    // Calculate balance changes based on transaction direction
    let sourceBalanceAfter = sourceBalance;
    let destBalanceAfter = destBalance;
    
    if (sourceAmount && destinationAmount > 0) {
      const sourceAmt = parseFloat(sourceAmount);
      
      if (transactionDirection === "sell") {
        // We sell source currency to customer (we give source, receive destination)
        sourceBalanceAfter = sourceBalance - sourceAmt; // Decrease receivable or increase payable
        destBalanceAfter = destBalance + destinationAmount; // Increase receivable or decrease payable
      } else {
        // We buy source currency from customer (we receive source, give destination)
        sourceBalanceAfter = sourceBalance + sourceAmt; // Increase receivable or decrease payable
        destBalanceAfter = destBalance - destinationAmount; // Decrease receivable or increase payable
      }
    }

    // Calculate transfer effects
    let sourceTransferTotal = 0;
    let destTransferTotal = 0;

    transfers.forEach(transfer => {
      const amount = parseFloat(transfer.amount) || 0;
      if (transfer.currency === sourceCurrency) {
        // Pay decreases customer balance (they owe us less), Receive increases (they owe us more)
        sourceTransferTotal += transfer.type === "receive" ? amount : -amount;
      } else if (transfer.currency === destinationCurrency) {
        destTransferTotal += transfer.type === "receive" ? amount : -amount;
      }
    });

    // Apply transfers to the balances
    const sourceFinalBalance = sourceBalanceAfter - sourceTransferTotal;
    const destFinalBalance = destBalanceAfter - destTransferTotal;
    
    return {
      customer,
      sourceBalance,
      sourceBalanceAfter,
      sourceFinalBalance,
      sourceTransferTotal,
      destBalance,
      destBalanceAfter,
      destFinalBalance,
      destTransferTotal
    };
  };

  const balanceInfo = getCustomerBalances();

  // Auto-calculate destination amount
  useEffect(() => {
    if (sourceAmount && exchangeRate) {
      const source = parseFloat(sourceAmount);
      const rate = parseFloat(exchangeRate);
      
      if (!isNaN(source) && !isNaN(rate) && rate !== 0) {
        let result = 0;
        if (rateOperation === "multiply") {
          result = source * rate;
        } else if (rateOperation === "divide") {
          result = source / rate;
        } else if (rateOperation === "percentage") {
          // Percentage calculation: source +/- (source * rate%)
          result = source * (1 + rate / 100);
        }
        setDestinationAmount(result);
      } else {
        setDestinationAmount(0);
      }
    } else {
      setDestinationAmount(0);
    }
  }, [sourceAmount, exchangeRate, rateOperation]);

  // Auto-select percentage mode when USDT is selected as source currency
  useEffect(() => {
    if (sourceCurrency === "USDT") {
      setRateOperation("percentage");
    }
  }, [sourceCurrency]);

  return (
    <div className="space-y-6">
      {/* Customer Selection */}
      <div>
        <label htmlFor="customer" className="block text-gray-700 dark:text-gray-300 mb-2">
          <div className="flex items-center gap-2">
            <User className="w-4 h-4" />
            <span>Customer / Client</span>
          </div>
        </label>
        <select
          id="customer"
          value={customerId}
          onChange={(e) => setCustomerId(e.target.value)}
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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

      {/* Source Currency and Amount */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="source-currency" className="block text-gray-700 dark:text-gray-300 mb-2">
            Source Currency
          </label>
          <select
            id="source-currency"
            value={sourceCurrency}
            onChange={(e) => setSourceCurrency(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="source-amount" className="block text-gray-700 dark:text-gray-300 mb-2">
            Source Amount
          </label>
          <input
            type="number"
            id="source-amount"
            value={sourceAmount}
            onChange={(e) => setSourceAmount(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
        </div>
      </div>

      {/* Exchange Rate and Operation */}
      <div className="bg-gray-50 dark:bg-gray-700/50 border border-gray-200 dark:border-gray-600 rounded-lg p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label htmlFor="exchange-rate" className="block text-gray-700 dark:text-gray-300 mb-2">
              <div className="flex items-center gap-2">
                <Calculator className="w-4 h-4" />
                <span>Exchange Rate</span>
              </div>
            </label>
            <input
              type="number"
              id="exchange-rate"
              value={exchangeRate}
              onChange={(e) => setExchangeRate(e.target.value)}
              placeholder="0.0000"
              step="0.0001"
              min="0"
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
            />
          </div>

          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-2">Calculation Method</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setRateOperation("multiply")}
                className={`
                  px-2 py-2 rounded-md border transition-all duration-200 text-sm
                  ${
                    rateOperation === "multiply"
                      ? "border-blue-500 bg-blue-500 text-white"
                      : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                  }
                `}
              >
                × Multiply
              </button>
              <button
                type="button"
                onClick={() => setRateOperation("divide")}
                className={`
                  px-2 py-2 rounded-md border transition-all duration-200 text-sm
                  ${
                    rateOperation === "divide"
                      ? "border-blue-500 bg-blue-500 text-white"
                      : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                  }
                `}
              >
                ÷ Divide
              </button>
              <button
                type="button"
                onClick={() => setRateOperation("percentage")}
                className={`
                  px-2 py-2 rounded-md border transition-all duration-200 text-sm
                  ${
                    rateOperation === "percentage"
                      ? "border-blue-500 bg-blue-500 text-white"
                      : "border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-600"
                  }
                `}
              >
                % Percentage
              </button>
            </div>
          </div>
        </div>

        {/* Calculation Display */}
        {sourceAmount && exchangeRate && (
          <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-md">
            <p className="text-sm text-blue-800 dark:text-blue-300 font-mono">
              {rateOperation === "percentage" ? (
                <>
                  {formatNumber(parseFloat(sourceAmount))} {sourceCurrency} {parseFloat(exchangeRate) >= 0 ? "+" : ""}{formatNumber(parseFloat(exchangeRate), 4)}% = {formatNumber(destinationAmount)} {destinationCurrency}
                </>
              ) : (
                <>
                  {formatNumber(parseFloat(sourceAmount))} {sourceCurrency} {rateOperation === "multiply" ? "×" : "÷"} {formatNumber(parseFloat(exchangeRate), 4)} = {formatNumber(destinationAmount)} {destinationCurrency}
                </>
              )}
            </p>
          </div>
        )}
      </div>

      {/* Destination Currency and Amount */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="destination-currency" className="block text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span>Destination Currency</span>
            </div>
          </label>
          <select
            id="destination-currency"
            value={destinationCurrency}
            onChange={(e) => setDestinationCurrency(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="destination-amount" className="block text-gray-700 dark:text-gray-300 mb-2">
            Destination Amount
          </label>
          <div className="relative">
            <input
              type="text"
              id="destination-amount"
              value={destinationAmount > 0 ? formatNumber(destinationAmount) : ''}
              readOnly
              className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-gray-100 cursor-not-allowed"
              placeholder="Auto-calculated"
            />
          </div>
          <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">Auto-calculated</p>
        </div>
      </div>

      {/* Description */}
      <div>
        <label htmlFor="transaction-description" className="block text-gray-700 dark:text-gray-300 mb-2">
          Transaction Description
        </label>
        <input
          type="text"
          id="transaction-description"
          value={transactionDescription}
          onChange={(e) => setTransactionDescription(e.target.value)}
          placeholder="Brief description..."
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
        />
      </div>

      {/* Transfers Section */}
      <div className="bg-blue-50 dark:bg-blue-900/30 border border-blue-200 dark:border-blue-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-blue-900 dark:text-blue-200">Transfers</h4>
          <button
            type="button"
            onClick={addTransfer}
            className="flex items-center gap-2 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Transfer
          </button>
        </div>

        {/* Remaining Amount Summary */}
        {sourceAmount && destinationAmount > 0 && (
          <div className="mb-4 p-3 bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 rounded-md">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">{sourceCurrency} Remaining to Fill:</p>
                <p className={`font-mono ${Math.abs(sourceRemaining) < 0.01 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {formatCurrency(Math.abs(sourceRemaining), sourceCurrency)} {sourceRemaining >= 0 ? 'DR' : 'CR'}
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">{destinationCurrency} Remaining to Fill:</p>
                <p className={`font-mono ${Math.abs(destRemaining) < 0.01 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {formatCurrency(Math.abs(destRemaining), destinationCurrency)} {destRemaining >= 0 ? 'DR' : 'CR'}
                </p>
              </div>
            </div>
            {Math.abs(sourceRemaining) < 0.01 && Math.abs(destRemaining) < 0.01 && (
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">✓ Transaction fully allocated</p>
            )}
          </div>
        )}

        {/* Transfers Table */}
        {transfers.length > 0 && (
          <div className="space-y-2">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 text-xs text-gray-600 dark:text-gray-400 px-2 pb-2 border-b border-blue-200 dark:border-blue-700">
              <div className="col-span-2">Date/Time</div>
              <div className="col-span-2">Amount</div>
              <div className="col-span-1">Type</div>
              <div className="col-span-2">Account</div>
              <div className="col-span-2">Reference</div>
              <div className="col-span-2">Description</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>

            {/* Transfer Rows */}
            {transfers.map((transfer) => (
              <div key={transfer.id} className="grid grid-cols-12 gap-2 items-center bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 rounded-md p-2">
                {/* Date/Time */}
                <div className="col-span-2 space-y-1">
                  <input
                    type="datetime-local"
                    value={transfer.datetime}
                    onChange={(e) => updateTransfer(transfer.id, 'datetime', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>

                {/* Amount & Currency */}
                <div className="col-span-2 space-y-1">
                  <input
                    type="number"
                    value={transfer.amount}
                    onChange={(e) => updateTransfer(transfer.id, 'amount', e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                  <select
                    value={transfer.currency}
                    onChange={(e) => updateTransfer(transfer.id, 'currency', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value={sourceCurrency}>{sourceCurrency}</option>
                    <option value={destinationCurrency}>{destinationCurrency}</option>
                  </select>
                </div>

                {/* Type */}
                <div className="col-span-1">
                  <select
                    value={transfer.type}
                    onChange={(e) => updateTransfer(transfer.id, 'type', e.target.value as TransferType)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <input
                    type="text"
                    value={transfer.description}
                    onChange={(e) => updateTransfer(transfer.id, 'description', e.target.value)}
                    placeholder="Description"
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-blue-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                {/* Actions */}
                <div className="col-span-1 flex items-center justify-end gap-1">
                  <label className="cursor-pointer p-1 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded transition-colors">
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
      {customerId && sourceAmount && destinationAmount > 0 && balanceInfo && (
        <div className="bg-blue-50 dark:bg-blue-900/30 border-2 border-blue-300 dark:border-blue-700 rounded-lg p-6">
          <h4 className="text-blue-900 dark:text-blue-200 mb-4">Transaction Summary</h4>
          <div className="space-y-4">
            {/* Customer and Transaction Type */}
            <div className="grid grid-cols-2 gap-4 pb-4 border-b border-blue-200 dark:border-blue-700">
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
            <div className="space-y-2 pb-4 border-b border-blue-200 dark:border-blue-700">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {transactionDirection === "sell" ? "We Deliver:" : "We Receive:"}
                </span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{formatCurrency(parseFloat(sourceAmount), sourceCurrency)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Exchange Rate:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{formatNumber(parseFloat(exchangeRate), 4)}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  {transactionDirection === "sell" ? "We Receive:" : "We Deliver:"}
                </span>
                <span className="font-mono text-gray-900 dark:text-gray-100">{formatCurrency(destinationAmount, destinationCurrency)}</span>
              </div>
            </div>

            {/* Balance Changes */}
            <div className="space-y-4">
              <h5 className="text-blue-900 dark:text-blue-200 text-sm">Account Balance Impact</h5>
              
              {/* Source Currency Balance */}
              <div className="bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 rounded-md p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-700 dark:text-gray-300">{sourceCurrency} Account</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Opening Balance:</span>
                    <span className={`font-mono ${balanceInfo.sourceBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.sourceBalance), sourceCurrency)} {balanceInfo.sourceBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Transaction:</span>
                    <span className={`font-mono ${(transactionDirection === "sell" ? -1 : 1) * parseFloat(sourceAmount) >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {transactionDirection === "sell" ? "-" : "+"}{formatCurrency(parseFloat(sourceAmount), sourceCurrency)}
                    </span>
                  </div>
                  {balanceInfo.sourceTransferTotal !== 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Transfers:</span>
                      <span className={`font-mono ${-balanceInfo.sourceTransferTotal >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        {-balanceInfo.sourceTransferTotal >= 0 ? "+" : ""}{formatCurrency(-balanceInfo.sourceTransferTotal, sourceCurrency)}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.sourceFinalBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.sourceFinalBalance), sourceCurrency)} {balanceInfo.sourceFinalBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Destination Currency Balance */}
              <div className="bg-white dark:bg-gray-800 border border-blue-200 dark:border-blue-700 rounded-md p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-700 dark:text-gray-300">{destinationCurrency} Account</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Opening Balance:</span>
                    <span className={`font-mono ${balanceInfo.destBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.destBalance), destinationCurrency)} {balanceInfo.destBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Transaction:</span>
                    <span className={`font-mono ${(transactionDirection === "sell" ? 1 : -1) * destinationAmount >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {transactionDirection === "sell" ? "+" : "-"}{formatCurrency(destinationAmount, destinationCurrency)}
                    </span>
                  </div>
                  {balanceInfo.destTransferTotal !== 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Transfers:</span>
                      <span className={`font-mono ${-balanceInfo.destTransferTotal >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        {-balanceInfo.destTransferTotal >= 0 ? "+" : ""}{formatCurrency(-balanceInfo.destTransferTotal, destinationCurrency)}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.destFinalBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.destFinalBalance), destinationCurrency)} {balanceInfo.destFinalBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Balance Legend */}
              <div className="bg-blue-100 dark:bg-blue-900/50 border border-blue-300 dark:border-blue-700 rounded-md p-3">
                <p className="text-xs text-blue-800 dark:text-blue-300">
                  <strong>DR (Debit)</strong> = Customer owes us (Receivable) • <strong>CR (Credit)</strong> = We owe customer (Payable)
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