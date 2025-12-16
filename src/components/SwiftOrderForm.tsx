import { useState, useEffect } from "react";
import { Users, ArrowRight, Building2, Plus, Trash2, Paperclip } from "lucide-react";
import { formatCurrency } from "../utils/formatters";
import { NotesAndAttachments } from "./NotesAndAttachments";
import { FormActions } from "./FormActions";

interface Transfer {
  id: string;
  datetime: string;
  amount: string;
  senderCustomerId: string;
  recipientCustomerId: string;
  reference: string;
  description: string;
  attachment: File | null;
}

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

export function SwiftOrderForm() {
  const [senderId, setSenderId] = useState("");
  const [recipientId, setRecipientId] = useState("");
  const [transferCurrency, setTransferCurrency] = useState("USD");
  const [transferAmount, setTransferAmount] = useState("");
  const [senderFeeCurrency, setSenderFeeCurrency] = useState("USD");
  const [senderFeeAmount, setSenderFeeAmount] = useState("");
  const [recipientFeeCurrency, setRecipientFeeCurrency] = useState("USD");
  const [recipientFeeAmount, setRecipientFeeAmount] = useState("");
  const [transfers, setTransfers] = useState<Transfer[]>([]);

  // Calculated totals
  const [totalSenderAmount, setTotalSenderAmount] = useState<number>(0);
  const [totalRecipientAmount, setTotalRecipientAmount] = useState<number>(0);

  // Calculate totals
  useEffect(() => {
    const transfer = parseFloat(transferAmount) || 0;
    const senderFee = parseFloat(senderFeeAmount) || 0;
    const recipientFee = parseFloat(recipientFeeAmount) || 0;

    // For simplification, we're calculating totals in their respective currencies
    // In a real system, you'd need to convert to a common currency
    setTotalSenderAmount(transfer + senderFee);
    setTotalRecipientAmount(transfer + recipientFee);
  }, [transferAmount, senderFeeAmount, recipientFeeAmount]);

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
      senderCustomerId: senderId, // Auto-fill with main sender
      recipientCustomerId: recipientId, // Auto-fill with main recipient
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

  // Calculate transfer impact on customer balances
  const calculateTransferImpact = () => {
    const impactMap: { [customerId: string]: number } = {};

    transfers.forEach(transfer => {
      const amount = parseFloat(transfer.amount) || 0;
      const { senderCustomerId, recipientCustomerId } = transfer;

      if (senderCustomerId && amount) {
        // Sender pays (we receive from sender)
        impactMap[senderCustomerId] = (impactMap[senderCustomerId] || 0) + amount;
      }

      if (recipientCustomerId && amount) {
        // Recipient receives (we pay to recipient)
        impactMap[recipientCustomerId] = (impactMap[recipientCustomerId] || 0) - amount;
      }
    });

    return impactMap;
  };

  // Calculate remaining amounts to be filled
  const calculateRemaining = () => {
    if (!senderId || !recipientId || !transferAmount) {
      return { senderRemaining: 0, recipientRemaining: 0 };
    }

    const transferAmt = parseFloat(transferAmount) || 0;
    const senderFee = parseFloat(senderFeeAmount) || 0;
    const recipientFee = parseFloat(recipientFeeAmount) || 0;

    // Calculate total amounts for main transaction
    const senderTotalPayment = senderFeeCurrency === transferCurrency 
      ? transferAmt + senderFee 
      : transferAmt;
    
    const recipientTotalReceived = recipientFeeCurrency === transferCurrency
      ? transferAmt + recipientFee
      : transferAmt;

    // Calculate transfer totals
    const transferImpact = calculateTransferImpact();
    const senderTransferTotal = transferImpact[senderId] || 0;
    const recipientTransferTotal = transferImpact[recipientId] || 0;

    // Remaining = What should be filled - What has been filled via transfers
    // Sender should pay (positive), so remaining = senderTotalPayment - senderTransferTotal
    // Recipient should receive (negative from our perspective), so remaining = -recipientTotalReceived - recipientTransferTotal
    return {
      senderRemaining: senderTotalPayment - senderTransferTotal,
      recipientRemaining: -recipientTotalReceived - recipientTransferTotal
    };
  };

  const { senderRemaining, recipientRemaining } = calculateRemaining();

  // Helper function to get customer balances
  const getCustomerBalances = () => {
    if (!senderId || !recipientId) return null;
    
    const sender = customers.find(c => c.id === senderId);
    const recipient = customers.find(c => c.id === recipientId);
    
    if (!sender || !recipient) return null;

    const senderBalance = sender.balances[transferCurrency] || 0;
    const recipientBalance = recipient.balances[transferCurrency] || 0;
    
    // Calculate balance changes from main transaction
    let senderBalanceAfter = senderBalance;
    let recipientBalanceAfter = recipientBalance;
    
    if (transferAmount) {
      const transferAmt = parseFloat(transferAmount);
      const senderFee = parseFloat(senderFeeAmount) || 0;
      const recipientFee = parseFloat(recipientFeeAmount) || 0;
      
      // Sender pays transfer amount + sender fee (if in same currency)
      const senderTotalPayment = senderFeeCurrency === transferCurrency 
        ? transferAmt + senderFee 
        : transferAmt;
      
      // Recipient receives transfer amount + recipient fee (if in same currency)
      const recipientTotalReceived = recipientFeeCurrency === transferCurrency
        ? transferAmt + recipientFee
        : transferAmt;
      
      // From our perspective:
      // Sender owes us more (or we owe them less) = increase their balance
      senderBalanceAfter = senderBalance + senderTotalPayment;
      
      // Recipient receives from us (we owe them more or they owe us less) = decrease their balance
      recipientBalanceAfter = recipientBalance - recipientTotalReceived;
    }

    // Apply transfer impacts
    const transferImpact = calculateTransferImpact();
    const senderTransferImpact = transferImpact[senderId] || 0;
    const recipientTransferImpact = transferImpact[recipientId] || 0;

    const senderFinalBalance = senderBalanceAfter - senderTransferImpact;
    const recipientFinalBalance = recipientBalanceAfter - recipientTransferImpact;
    
    return {
      sender,
      recipient,
      senderBalance,
      senderBalanceAfter,
      senderTransferImpact,
      senderFinalBalance,
      recipientBalance,
      recipientBalanceAfter,
      recipientTransferImpact,
      recipientFinalBalance,
      senderFeeInTransferCurrency: senderFeeCurrency === transferCurrency,
      recipientFeeInTransferCurrency: recipientFeeCurrency === transferCurrency
    };
  };

  const balanceInfo = getCustomerBalances();

  return (
    <div className="space-y-6">
      {/* Sender and Recipient */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label htmlFor="sender-swift" className="block text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4" />
              <span>Sender / From</span>
            </div>
          </label>
          <select
            id="sender-swift"
            value={senderId}
            onChange={(e) => setSenderId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
          <label htmlFor="recipient-swift" className="block text-gray-700 dark:text-gray-300 mb-2">
            <div className="flex items-center gap-2">
              <ArrowRight className="w-4 h-4 text-purple-600 dark:text-purple-400" />
              <span>Recipient / To</span>
            </div>
          </label>
          <select
            id="recipient-swift"
            value={recipientId}
            onChange={(e) => setRecipientId(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
          <label htmlFor="transfer-currency-swift" className="block text-gray-700 dark:text-gray-300 mb-2">
            Transfer Currency
          </label>
          <select
            id="transfer-currency-swift"
            value={transferCurrency}
            onChange={(e) => setTransferCurrency(e.target.value)}
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
          >
            {currencies.map((currency) => (
              <option key={currency} value={currency}>
                {currency}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="transfer-amount-swift" className="block text-gray-700 dark:text-gray-300 mb-2">
            Transfer Amount
          </label>
          <input
            type="number"
            id="transfer-amount-swift"
            value={transferAmount}
            onChange={(e) => setTransferAmount(e.target.value)}
            placeholder="0.00"
            step="0.01"
            min="0"
            className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
          />
        </div>
      </div>

      {/* Transfer Fees */}
      <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 rounded-lg p-4">
        <h4 className="text-purple-900 dark:text-purple-200 flex items-center gap-2 mb-3 text-sm">
          <Building2 className="w-4 h-4" />
          Transfer Fees
        </h4>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Fee Collected from Sender */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">Fee Collected from Sender</label>
            <div className="grid grid-cols-2 gap-2">
              <select
                id="sender-fee-currency"
                value={senderFeeCurrency}
                onChange={(e) => setSenderFeeCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
              <input
                type="number"
                id="sender-fee-amount"
                value={senderFeeAmount}
                onChange={(e) => setSenderFeeAmount(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>
          </div>

          {/* Fee Paid to Recipient */}
          <div>
            <label className="block text-gray-700 dark:text-gray-300 mb-2 text-sm">Fee Paid to Recipient</label>
            <div className="grid grid-cols-2 gap-2">
              <select
                id="recipient-fee-currency"
                value={recipientFeeCurrency}
                onChange={(e) => setRecipientFeeCurrency(e.target.value)}
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
              >
                {currencies.map((currency) => (
                  <option key={currency} value={currency}>
                    {currency}
                  </option>
                ))}
              </select>
              <input
                type="number"
                id="recipient-fee-amount"
                value={recipientFeeAmount}
                onChange={(e) => setRecipientFeeAmount(e.target.value)}
                placeholder="0.00"
                step="0.01"
                min="0"
                className="w-full px-3 py-2 text-sm border border-gray-300 dark:border-gray-600 rounded-md focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Transfers Section */}
      <div className="bg-purple-50 dark:bg-purple-900/30 border border-purple-200 dark:border-purple-700 rounded-lg p-4">
        <div className="flex items-center justify-between mb-4">
          <h4 className="text-purple-900 dark:text-purple-200">Transfers</h4>
          <button
            type="button"
            onClick={addTransfer}
            className="flex items-center gap-2 px-3 py-1.5 bg-purple-600 hover:bg-purple-700 text-white rounded-md transition-colors text-sm"
          >
            <Plus className="w-4 h-4" />
            Add Transfer
          </button>
        </div>

        {/* Remaining Amount Summary */}
        {senderId && recipientId && transferAmount && (
          <div className="mb-4 p-3 bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-md">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Sender Remaining to Fill:</p>
                <p className={`font-mono ${Math.abs(senderRemaining) < 0.01 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {formatCurrency(Math.abs(senderRemaining), transferCurrency)} {senderRemaining >= 0 ? 'DR' : 'CR'}
                </p>
              </div>
              <div>
                <p className="text-gray-600 dark:text-gray-400 mb-1">Recipient Remaining to Fill:</p>
                <p className={`font-mono ${Math.abs(recipientRemaining) < 0.01 ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`}>
                  {formatCurrency(Math.abs(recipientRemaining), transferCurrency)} {recipientRemaining >= 0 ? 'DR' : 'CR'}
                </p>
              </div>
            </div>
            {Math.abs(senderRemaining) < 0.01 && Math.abs(recipientRemaining) < 0.01 && (
              <p className="text-xs text-green-600 dark:text-green-400 mt-2">✓ Transaction fully allocated</p>
            )}
          </div>
        )}

        {/* Transfers Table */}
        {transfers.length > 0 && (
          <div className="space-y-2">
            {/* Table Header */}
            <div className="grid grid-cols-12 gap-2 text-xs text-gray-600 dark:text-gray-400 px-2 pb-2 border-b border-purple-200 dark:border-purple-700">
              <div className="col-span-2">Date/Time</div>
              <div className="col-span-1">Amount</div>
              <div className="col-span-2">Sender</div>
              <div className="col-span-2">Recipient</div>
              <div className="col-span-2">Reference</div>
              <div className="col-span-2">Description</div>
              <div className="col-span-1 text-right">Actions</div>
            </div>

            {/* Transfer Rows */}
            {transfers.map((transfer) => (
              <div key={transfer.id} className="grid grid-cols-12 gap-2 items-center bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-md p-2">
                {/* Date/Time */}
                <div className="col-span-2">
                  <input
                    type="datetime-local"
                    value={transfer.datetime}
                    onChange={(e) => updateTransfer(transfer.id, 'datetime', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>

                {/* Amount */}
                <div className="col-span-1">
                  <input
                    type="number"
                    value={transfer.amount}
                    onChange={(e) => updateTransfer(transfer.id, 'amount', e.target.value)}
                    placeholder="0.00"
                    step="0.01"
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  />
                </div>

                {/* Sender */}
                <div className="col-span-2">
                  <select
                    value={transfer.senderCustomerId}
                    onChange={(e) => updateTransfer(transfer.id, 'senderCustomerId', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
                  >
                    <option value="">Select...</option>
                    {customers.map((customer) => (
                      <option key={customer.id} value={customer.id}>
                        {customer.name}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Recipient */}
                <div className="col-span-2">
                  <select
                    value={transfer.recipientCustomerId}
                    onChange={(e) => updateTransfer(transfer.id, 'recipientCustomerId', e.target.value)}
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100"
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
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                {/* Description */}
                <div className="col-span-2">
                  <input
                    type="text"
                    value={transfer.description}
                    onChange={(e) => updateTransfer(transfer.id, 'description', e.target.value)}
                    placeholder="Description"
                    className="w-full px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded focus:outline-none focus:ring-1 focus:ring-purple-500 bg-white dark:bg-gray-700 text-gray-900 dark:text-gray-100 placeholder-gray-400 dark:placeholder-gray-500"
                  />
                </div>

                {/* Actions */}
                <div className="col-span-1 flex items-center justify-end gap-1">
                  <label className="cursor-pointer p-1 hover:bg-purple-100 dark:hover:bg-purple-900/50 rounded transition-colors">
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
      {senderId && recipientId && transferAmount && balanceInfo && (
        <div className="bg-purple-50 dark:bg-purple-900/30 border-2 border-purple-300 dark:border-purple-700 rounded-lg p-6">
          <h4 className="text-purple-900 dark:text-purple-200 mb-4">Transaction Summary</h4>
          <div className="space-y-4">
            {/* Parties */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pb-4 border-b border-purple-200 dark:border-purple-700">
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
            <div className="space-y-2 pb-4 border-b border-purple-200 dark:border-purple-700">
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Transfer Method:</span>
                <span className="text-gray-900 dark:text-gray-100 capitalize flex items-center gap-2">
                  <Building2 className="w-4 h-4" />
                  Bank Transfer (SWIFT)
                </span>
              </div>
              
              <div className="flex justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">Transfer Amount:</span>
                <span className="font-mono text-gray-900 dark:text-gray-100">
                  {formatCurrency(parseFloat(transferAmount), transferCurrency)}
                </span>
              </div>

              {senderFeeAmount && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Fee from Sender:</span>
                  <span className="font-mono text-red-600 dark:text-red-400">
                    {formatCurrency(parseFloat(senderFeeAmount), senderFeeCurrency)}
                  </span>
                </div>
              )}

              {recipientFeeAmount && (
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Fee to Recipient:</span>
                  <span className="font-mono text-green-600 dark:text-green-400">
                    {formatCurrency(parseFloat(recipientFeeAmount), recipientFeeCurrency)}
                  </span>
                </div>
              )}
            </div>

            {/* Balance Changes */}
            <div className="space-y-4">
              <h5 className="text-purple-900 dark:text-purple-200 text-sm">Account Balance Impact - {transferCurrency}</h5>
              
              {/* Sender Balance */}
              <div className="bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-md p-4">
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
                    <span className="text-gray-600 dark:text-gray-400">Transfer Amount:</span>
                    <span className="font-mono text-green-700 dark:text-green-400">
                      +{formatCurrency(parseFloat(transferAmount), transferCurrency)}
                    </span>
                  </div>
                  {senderFeeAmount && balanceInfo.senderFeeInTransferCurrency && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Sender Fee:</span>
                      <span className="font-mono text-green-700 dark:text-green-400">
                        +{formatCurrency(parseFloat(senderFeeAmount), senderFeeCurrency)}
                      </span>
                    </div>
                  )}
                  {balanceInfo.senderTransferImpact !== 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Transfers:</span>
                      <span className={`font-mono ${-balanceInfo.senderTransferImpact >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        {-balanceInfo.senderTransferImpact >= 0 ? "+" : ""}{formatCurrency(Math.abs(-balanceInfo.senderTransferImpact), transferCurrency)}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.senderFinalBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.senderFinalBalance), transferCurrency)} {balanceInfo.senderFinalBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Recipient Balance */}
              <div className="bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-md p-4">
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
                    <span className="text-gray-600 dark:text-gray-400">Transfer Amount:</span>
                    <span className="font-mono text-red-700 dark:text-red-400">
                      -{formatCurrency(parseFloat(transferAmount), transferCurrency)}
                    </span>
                  </div>
                  {recipientFeeAmount && balanceInfo.recipientFeeInTransferCurrency && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Recipient Fee:</span>
                      <span className="font-mono text-red-700 dark:text-red-400">
                        -{formatCurrency(parseFloat(recipientFeeAmount), recipientFeeCurrency)}
                      </span>
                    </div>
                  )}
                  {balanceInfo.recipientTransferImpact !== 0 && (
                    <div className="flex justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Transfers:</span>
                      <span className={`font-mono ${-balanceInfo.recipientTransferImpact >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                        {-balanceInfo.recipientTransferImpact >= 0 ? "+" : ""}{formatCurrency(Math.abs(-balanceInfo.recipientTransferImpact), transferCurrency)}
                      </span>
                    </div>
                  )}
                  <div className="border-t border-gray-200 dark:border-gray-600 pt-2 flex justify-between">
                    <span className="text-gray-900 dark:text-gray-100">Closing Balance:</span>
                    <span className={`font-mono ${balanceInfo.recipientFinalBalance >= 0 ? 'text-green-700 dark:text-green-400' : 'text-red-700 dark:text-red-400'}`}>
                      {formatCurrency(Math.abs(balanceInfo.recipientFinalBalance), transferCurrency)} {balanceInfo.recipientFinalBalance >= 0 ? 'DR' : 'CR'}
                    </span>
                  </div>
                </div>
              </div>

              {/* Balance Legend */}
              <div className="bg-purple-100 dark:bg-purple-900/50 border border-purple-300 dark:border-purple-700 rounded-md p-3">
                <p className="text-xs text-purple-800 dark:text-purple-300">
                  <strong>DR (Debit)</strong> = Customer owes us (Receivable) • <strong>CR (Credit)</strong> = We owe customer (Payable)
                </p>
              </div>

              {/* Transaction Flow Summary */}
              <div className="bg-white dark:bg-gray-800 border border-purple-200 dark:border-purple-700 rounded-md p-4">
                <p className="text-xs text-gray-600 dark:text-gray-400 mb-2">Transaction Flow:</p>
                <div className="space-y-1 text-xs">
                  <p className="text-gray-700 dark:text-gray-300">
                    • We receive from {balanceInfo.sender.name}: {formatCurrency(parseFloat(transferAmount) + (balanceInfo.senderFeeInTransferCurrency ? parseFloat(senderFeeAmount || "0") : 0), transferCurrency)}
                  </p>
                  <p className="text-gray-700 dark:text-gray-300">
                    • We pay to {balanceInfo.recipient.name}: {formatCurrency(parseFloat(transferAmount) + (balanceInfo.recipientFeeInTransferCurrency ? parseFloat(recipientFeeAmount || "0") : 0), transferCurrency)}
                  </p>
                  {!balanceInfo.senderFeeInTransferCurrency && senderFeeAmount && (
                    <p className="text-gray-700 dark:text-gray-300">
                      • Sender fee in {senderFeeCurrency} (not included in {transferCurrency} balance)
                    </p>
                  )}
                  {!balanceInfo.recipientFeeInTransferCurrency && recipientFeeAmount && (
                    <p className="text-gray-700 dark:text-gray-300">
                      • Recipient fee in {recipientFeeCurrency} (not included in {transferCurrency} balance)
                    </p>
                  )}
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