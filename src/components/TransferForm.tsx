import { useState } from "react";
import { Users, ArrowRight, Banknote, Hash } from "lucide-react";
import { formatCurrency } from "../utils/formatters";
import { NotesAndAttachments } from "./NotesAndAttachments";
import { FormActions } from "./FormActions";

// Mock customer data - replace with actual data source
const customers = [
  { 
    id: "1", 
    name: "Acme Corporation",
    balances: { "USD": -5000, "EUR": 10000, "GBP": 2500, "CAD": -1200, "AUD": 0, "JPY": 150000, "CHF": 3000, "CNY": -8000, "AED": 5000, "SAR": -2000 }
  },
  { 
    id: "2", 
    name: "Global Industries LLC",
    balances: { "USD": 15000, "EUR": -3000, "GBP": 0, "CAD": 5000, "AUD": -2000, "JPY": 0, "CHF": 1500, "CNY": 20000, "AED": -1000, "SAR": 0 }
  },
  { 
    id: "3", 
    name: "Smith & Associates",
    balances: { "USD": -8000, "EUR": 5000, "GBP": -1500, "CAD": 0, "AUD": 3000, "JPY": -50000, "CHF": 0, "CNY": 10000, "AED": 0, "SAR": 4000 }
  },
  { 
    id: "4", 
    name: "Tech Solutions Inc",
    balances: { "USD": 0, "EUR": -7000, "GBP": 4000, "CAD": 2500, "AUD": 0, "JPY": 100000, "CHF": -2000, "CNY": 0, "AED": 3500, "SAR": -5000 }
  },
  { 
    id: "5", 
    name: "Modern Enterprises",
    balances: { "USD": 12000, "EUR": 0, "GBP": -3000, "CAD": 0, "AUD": 5000, "JPY": 0, "CHF": 4000, "CNY": -15000, "AED": 0, "SAR": 2500 }
  },
];

// Common currencies
const currencies = ["USD", "EUR", "GBP", "CAD", "AUD", "JPY", "CHF", "CNY", "AED", "SAR"];

export function TransferForm() {
  const [senderId, setSenderId] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [transferCurrency, setTransferCurrency] = useState("USD");
  const [transferAmount, setTransferAmount] = useState("");
  const [trackingNumber, setTrackingNumber] = useState("");

  // Helper function to get customer balances
  const getCustomerBalances = () => {
    if (!senderId || !recipientId) return null;
    
    const sender = customers.find(c => c.id === senderId);
    const recipient = customers.find(c => c.id === recipientId);
    
    if (!sender || !recipient) return null;

    const senderBalance = sender.balances[transferCurrency] || 0;
    const recipientBalance = recipient.balances[transferCurrency] || 0;
    
    // Calculate balance changes
    let senderBalanceAfter = senderBalance;
    let recipientBalanceAfter = recipientBalance;
    
    if (transferAmount) {
      const transferAmt = parseFloat(transferAmount);
      
      // From our perspective:
      // Sender pays us (they owe us more or we owe them less) = increase their balance
      senderBalanceAfter = senderBalance + transferAmt;
      
      // Recipient receives from us (we owe them more or they owe us less) = decrease their balance
      recipientBalanceAfter = recipientBalance - transferAmt;
    }
    
    return {
      sender,
      recipient,
      senderBalance,
      senderBalanceAfter,
      recipientBalance,
      recipientBalanceAfter
    };
  };

  const balanceInfo = getCustomerBalances();

  return (
    <div className="space-y-6">
      {/* Sender and Recipient */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="sender" className="block text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Sender / From</span>
            </div>
          </label>
          <select
            id="sender"
            value={senderId}
            onChange={(e) => setSenderId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select sender...</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="recipient" className="block text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-green-600 dark:text-green-400" />
              <span>Recipient / To</span>
            </div>
          </label>
          <select
            id="recipient"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
          >
            <option value="">Select recipient...</option>
            {customers
              .filter(c => c.id !== senderId) // Don't allow same sender/recipient
              .map((customer) => (
                <option key={customer.id} value={customer.id}>
                  {customer.name}
                </option>
              ))}
          </select>
        </div>
      </div>

      {/* Transfer Amount */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="transfer-currency" className="block text-gray-700 dark:text-gray-300 mb-2">
            Transfer Currency
          </label>
          <select
            id="transfer-currency"
            value={transferCurrency}
            onChange={(e) => setTransferCurrency(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="transfer-amount" className="block text-gray-700 dark:text-gray-300 mb-2">
            Transfer Amount
          </label>
          <input
            type="number"
            id="transfer-amount"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
        </div>
      </div>

      {/* Tracking Number */}
      <div>
        <label htmlFor="tracking-number" className="block text-gray-700 dark:text-gray-300 mb-2">
          <div className="flex items-center gap-2">
            <Hash className="w-4 h-4" />
            <span>Transaction Reference / Tracking Number</span>
            <span className="text-sm text-gray-500 dark:text-gray-400">(Optional)</span>
          </div>
        </label>
        <input
          type="text"
          id="tracking-number"
          value={trackingNumber}
          onChange={(e) => setTrackingNumber(e.target.value)}
          placeholder="e.g., TRK-2025-123456"
          className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
        />
      </div>

      {/* Transaction Summary */}
      {senderId && recipientId && transferAmount && balanceInfo && (
        <div className="bg-green-50 dark:bg-green-900/30 border-2 border-green-300 dark:border-green-700 rounded-lg p-6">
          <h4 className="text-green-900 dark:text-green-200 mb-4">Transaction Summary</h4>
          <div className="space-y-4">
            {/* Parties */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-green-200 dark:border-green-700">
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">Sender</p>
                <p className="text-gray-900 dark:text-gray-100">{balanceInfo.sender.name}</p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 text-sm mb-1">Recipient</p>
                <p className="text-gray-900 dark:text-gray-100">{balanceInfo.recipient.name}</p>
              </div>
            </div>

            {/* Transfer Details */}
            <div className="space-y-2 pb-4 border-b border-green-200 dark:border-green-700">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Transfer Method:</span>
                <span className="text-gray-900 dark:text-gray-100 capitalize flex items-center gap-2">
                  <Banknote className="w-4 h-4" />
                  Cash Transfer
                </span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Transfer Amount:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">
                  {formatCurrency(parseFloat(transferAmount), transferCurrency)}
                </span>
              </div>
            </div>

            {/* Balance Changes */}
            <div className="space-y-4">
              <h5 className="text-green-900 dark:text-green-200 text-sm">Account Balance Impact - {transferCurrency}</h5>
              
              {/* Sender Balance */}
              <div className="bg-white dark:bg-gray-800 border border-green-200 dark:border-green-700 rounded-md p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-700 dark:text-gray-300">{balanceInfo.sender.name}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Sender</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Opening Balance:</span>
                    <span className={`font-mono ${balanceInfo.senderBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.senderBalance), transferCurrency)} {balanceInfo.senderBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Transaction:</span>
                    <span className="font-mono text-green-700 dark:text-green-400">
                      +{formatCurrency(parseFloat(transferAmount), transferCurrency)}
                    </span>
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.senderBalanceAfter >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.senderBalanceAfter), transferCurrency)} {balanceInfo.senderBalanceAfter >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Recipient Balance */}
              <div className="bg-white dark:bg-gray-800 border border-green-200 dark:border-green-700 rounded-md p-4">
                <div className="flex justify-between items-center mb-3">
                  <span className="text-gray-700 dark:text-gray-300">{balanceInfo.recipient.name}</span>
                  <span className="text-xs text-gray-500 dark:text-gray-400">Recipient</span>
                </div>
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Opening Balance:</span>
                    <span className={`font-mono ${balanceInfo.recipientBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.recipientBalance), transferCurrency)} {balanceInfo.recipientBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Transaction:</span>
                    <span className="font-mono text-red-700 dark:text-red-400">
                      -{formatCurrency(parseFloat(transferAmount), transferCurrency)}
                    </span>
                  </div>
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.recipientBalanceAfter >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.recipientBalanceAfter), transferCurrency)} {balanceInfo.recipientBalanceAfter >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Balance Legend */}
              <div className="bg-green-100 dark:bg-green-900/50 border border-green-300 dark:border-green-700 rounded-md p-3">
                <p className="text-xs text-green-800 dark:text-green-300">
                  <strong>DR (Debit)</strong> = Customer owes us (Receivable) • <strong>CR (Credit)</strong> = We owe customer (Payable)
                </p>
              </div>

              {/* Transaction Flow Summary */}
              <div className="bg-white dark:bg-gray-800 border border-green-200 dark:border-green-700 rounded-md p-4">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Transaction Flow:</p>
                <div className="space-y-1 text-xs">
                  <p className="text-gray-700 dark:text-gray-300">
                    • We receive from {balanceInfo.sender.name}: {formatCurrency(parseFloat(transferAmount), transferCurrency)}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    • We pay to {balanceInfo.recipient.name}: {formatCurrency(parseFloat(transferAmount), transferCurrency)}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Notes and Attachments */}
      <NotesAndAttachments />

      {/* Form Actions */}
      <FormActions />
    </div>
  );
}