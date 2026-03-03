"use client";

import { useState, useEffect, useCallback } from "react";
import { Plus, Pencil, Trash2, ArrowLeftRight } from "lucide-react";
import { toast } from "sonner";
import { Card } from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Modal from "@/components/ui/Modal";
import { useCurrency } from "@/context/CurrencyContext";
import { FinancialAccount } from "@/types";

const ACCOUNT_TYPES = ["cash", "bank", "credit", "savings"] as const;
const ACCOUNT_COLORS = [
  "#3B82F6", "#10B981", "#F59E0B", "#EF4444", "#8B5CF6",
  "#EC4899", "#14B8A6", "#F97316", "#6366F1", "#6B7280"
];

interface AccountForm {
  name: string;
  type: "cash" | "bank" | "credit" | "savings";
  balance: string;
  color: string;
}

const defaultForm: AccountForm = {
  name: "",
  type: "bank",
  balance: "0",
  color: "#3B82F6",
};

interface TransferForm {
  fromAccountId: string;
  toAccountId: string;
  amount: string;
}

export default function AccountsPage() {
  const { format: formatAmount } = useCurrency();
  const [accounts, setAccounts] = useState<FinancialAccount[]>([]);
  const [loading, setLoading] = useState(true);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingAcc, setEditingAcc] = useState<FinancialAccount | null>(null);
  const [form, setForm] = useState<AccountForm>(defaultForm);
  const [saving, setSaving] = useState(false);

  const [transferOpen, setTransferOpen] = useState(false);
  const [transferForm, setTransferForm] = useState<TransferForm>({
    fromAccountId: "",
    toAccountId: "",
    amount: "",
  });

  const fetchAccounts = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/accounts");
    const data = await res.json();
    setAccounts(data);
    setLoading(false);
  }, []);

  useEffect(() => {
    fetchAccounts();
  }, [fetchAccounts]);

  const openCreateModal = () => {
    setEditingAcc(null);
    setForm(defaultForm);
    setModalOpen(true);
  };

  const openEditModal = (acc: FinancialAccount) => {
    setEditingAcc(acc);
    setForm({
      name: acc.name,
      type: acc.type as AccountForm["type"],
      balance: String(acc.balance),
      color: acc.color,
    });
    setModalOpen(true);
  };

  const handleSave = async () => {
    if (!form.name) {
      toast.error("Account name is required");
      return;
    }
    setSaving(true);
    try {
      const payload = { ...form, balance: parseFloat(form.balance) || 0 };
      const url = editingAcc ? `/api/accounts/${editingAcc.id}` : "/api/accounts";
      const method = editingAcc ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "Failed to save account");
        return;
      }
      toast.success(editingAcc ? "Account updated!" : "Account created!");
      setModalOpen(false);
      fetchAccounts();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this account? All transactions will be removed.")) return;
    const res = await fetch(`/api/accounts/${id}`, { method: "DELETE" });
    if (res.ok) {
      toast.success("Account deleted");
      fetchAccounts();
    } else {
      toast.error("Failed to delete account");
    }
  };

  const handleTransfer = async () => {
    if (!transferForm.fromAccountId || !transferForm.toAccountId || !transferForm.amount) {
      toast.error("Please fill all fields");
      return;
    }
    if (transferForm.fromAccountId === transferForm.toAccountId) {
      toast.error("Cannot transfer to the same account");
      return;
    }
    setSaving(true);
    try {
      const res = await fetch("/api/transfer", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...transferForm,
          amount: parseFloat(transferForm.amount),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        toast.error(err.error || "Transfer failed");
        return;
      }
      toast.success("Transfer successful!");
      setTransferOpen(false);
      fetchAccounts();
    } catch {
      toast.error("Something went wrong");
    } finally {
      setSaving(false);
    }
  };

  const totalBalance = accounts.reduce((sum, acc) => sum + acc.balance, 0);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Accounts</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
            Total balance: <span className="font-semibold text-gray-900 dark:text-white">{formatAmount(totalBalance)}</span>
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={() => { setTransferForm({ fromAccountId: accounts[0]?.id || "", toAccountId: accounts[1]?.id || "", amount: "" }); setTransferOpen(true); }}>
            <ArrowLeftRight className="w-4 h-4" />
            Transfer
          </Button>
          <Button onClick={openCreateModal}>
            <Plus className="w-4 h-4" />
            Add Account
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-48">
          <div className="w-6 h-6 border-4 border-blue-600 border-t-transparent rounded-full animate-spin" />
        </div>
      ) : accounts.length === 0 ? (
        <Card className="text-center py-16">
          <p className="text-gray-500 dark:text-gray-400 mb-4">No accounts yet</p>
          <Button onClick={openCreateModal} size="sm">
            <Plus className="w-4 h-4" />
            Create your first account
          </Button>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {accounts.map((acc) => (
            <Card key={acc.id} className="p-6 hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-4">
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-lg"
                  style={{ backgroundColor: acc.color }}
                >
                  {acc.name[0].toUpperCase()}
                </div>
                <div className="flex gap-1">
                  <button
                    onClick={() => openEditModal(acc)}
                    className="p-1.5 text-gray-400 hover:text-blue-600 dark:hover:text-blue-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Pencil className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleDelete(acc.id)}
                    className="p-1.5 text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
              <h3 className="text-base font-semibold text-gray-900 dark:text-white mb-1">{acc.name}</h3>
              <p className="text-sm text-gray-500 dark:text-gray-400 capitalize mb-3">{acc.type} account</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">{formatAmount(acc.balance)}</p>
            </Card>
          ))}
        </div>
      )}

      {/* Account Modal */}
      <Modal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editingAcc ? "Edit Account" : "Add Account"}
        footer={
          <>
            <Button variant="secondary" onClick={() => setModalOpen(false)}>Cancel</Button>
            <Button onClick={handleSave} loading={saving}>Save</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Input
            label="Account Name"
            value={form.name}
            onChange={(e) => setForm(f => ({ ...f, name: e.target.value }))}
            placeholder="e.g. Main Bank Account"
          />
          <Select
            label="Account Type"
            value={form.type}
            onChange={(e) => setForm(f => ({ ...f, type: e.target.value as AccountForm["type"] }))}
          >
            {ACCOUNT_TYPES.map((t) => (
              <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>
            ))}
          </Select>
          <Input
            label="Initial Balance"
            type="number"
            step="0.01"
            value={form.balance}
            onChange={(e) => setForm(f => ({ ...f, balance: e.target.value }))}
            placeholder="0.00"
          />
          <div className="space-y-2">
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">Color</label>
            <div className="flex flex-wrap gap-2">
              {ACCOUNT_COLORS.map((color) => (
                <button
                  key={color}
                  onClick={() => setForm(f => ({ ...f, color }))}
                  className={`w-8 h-8 rounded-lg transition-transform ${form.color === color ? "scale-125 ring-2 ring-offset-2 ring-gray-400" : ""}`}
                  style={{ backgroundColor: color }}
                />
              ))}
            </div>
          </div>
        </div>
      </Modal>

      {/* Transfer Modal */}
      <Modal
        isOpen={transferOpen}
        onClose={() => setTransferOpen(false)}
        title="Transfer Funds"
        footer={
          <>
            <Button variant="secondary" onClick={() => setTransferOpen(false)}>Cancel</Button>
            <Button onClick={handleTransfer} loading={saving}>Transfer</Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="From Account"
            value={transferForm.fromAccountId}
            onChange={(e) => setTransferForm(f => ({ ...f, fromAccountId: e.target.value }))}
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({formatAmount(a.balance)})</option>
            ))}
          </Select>
          <Select
            label="To Account"
            value={transferForm.toAccountId}
            onChange={(e) => setTransferForm(f => ({ ...f, toAccountId: e.target.value }))}
          >
            {accounts.map((a) => (
              <option key={a.id} value={a.id}>{a.name} ({formatAmount(a.balance)})</option>
            ))}
          </Select>
          <Input
            label="Amount"
            type="number"
            step="0.01"
            min="0"
            value={transferForm.amount}
            onChange={(e) => setTransferForm(f => ({ ...f, amount: e.target.value }))}
            placeholder="0.00"
          />
        </div>
      </Modal>
    </div>
  );
}
