import { useEffect, useState } from "react";
import Navbar from "../components/navbar";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

interface Transaction {
  id: number;
  type: string;
  amount: number;
  description: string;
}

function TransactionForm({
  onAdd,
}: {
  onAdd: (data: { type: string; amount: number; description: string }) => void;
}) {
  const [type, setType] = useState<"income" | "expense">("income");
  const [displayAmount, setDisplayAmount] = useState("");
  const [rawAmount, setRawAmount] = useState<number | null>(null);
  const [description, setDescription] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;
    const digits = raw.replace(/\D/g, "");
    if (!digits) {
      setDisplayAmount("");
      setRawAmount(null);
      return;
    }
    const n = parseInt(digits, 10);
    setRawAmount(n);
    setDisplayAmount(n.toLocaleString("id-ID"));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!rawAmount || rawAmount <= 0) {
      alert("Masukkan nominal yang valid.");
      return;
    }
    setSubmitting(true);
    try {
      await onAdd({
        type,
        amount: rawAmount,
        description,
      });
      setType("income");
      setDisplayAmount("");
      setRawAmount(null);
      setDescription("");
    } catch (err) {
      console.error(err);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-4 rounded-xl shadow">
      <h3 className="font-semibold mb-3">Tambah Transaksi</h3>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-sm mb-1">Tipe</label>
          <select
            value={type}
            onChange={(e) => setType(e.target.value as "income" | "expense")}
            className="w-full p-2 border rounded"
          >
            <option value="income">Pemasukan</option>
            <option value="expense">Pengeluaran</option>
          </select>
        </div>

        <div>
          <label className="block text-sm mb-1">Nominal</label>
          <input
            inputMode="numeric"
            value={displayAmount}
            onChange={handleAmountChange}
            placeholder="0"
            className="w-full p-2 border rounded"
          />
          <p className="text-xs text-gray-500 mt-1">Contoh: 300.000</p>
        </div>

        <div>
          <label className="block text-sm mb-1">Deskripsi</label>
          <input
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            placeholder="Catatan (opsional)"
            className="w-full p-2 border rounded"
          />
        </div>
      </div>

      <div className="mt-4 text-right">
        <button
          type="submit"
          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded disabled:opacity-60"
          disabled={submitting}
        >
          {submitting ? "Menyimpan..." : "Tambah"}
        </button>
      </div>
    </form>
  );
}

export default function Finance() {
  const { token } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [balance, setBalance] = useState({ balance: 0, income: 0, expense: 0 });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // 🔹 State untuk pagination
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  // Ambil semua data transaksi + saldo
  const fetchFinanceData = async () => {
    try {
      setLoading(true);
      const [txRes, balanceRes] = await Promise.all([
        api.get("/transactions", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        api.get("/balance", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);
      setTransactions(txRes.data);
      setBalance(balanceRes.data);
      setError("");
    } catch (err: any) {
      console.error("Error fetching finance data:", err);
      setError("Gagal memuat data transaksi");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchFinanceData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleAddTransaction = async (data: {
    type: string;
    amount: number;
    description: string;
  }) => {
    try {
      await api.post("/transaction", data, {
        headers: { Authorization: `Bearer ${token}` },
      });
      await fetchFinanceData();
    } catch (err: any) {
      console.error("Error adding transaction:", err);
      setError("Gagal menambahkan transaksi");
      throw err;
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Yakin hapus transaksi ini?")) return;
    try {
      await api.delete(`/transaction/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchFinanceData();
    } catch (err) {
      console.error(err);
      setError("Gagal menghapus transaksi");
    }
  };

  // 🔹 Hitung data yang ditampilkan berdasarkan halaman
  const totalPages = Math.ceil(transactions.length / itemsPerPage);
  const indexOfLast = currentPage * itemsPerPage;
  const indexOfFirst = indexOfLast - itemsPerPage;
  const currentTransactions = transactions.slice(indexOfFirst, indexOfLast);

  const goToNext = () => {
    if (currentPage < totalPages) setCurrentPage((p) => p + 1);
  };
  const goToPrev = () => {
    if (currentPage > 1) setCurrentPage((p) => p - 1);
  };

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div>
      <Navbar />

      <div className="max-w-4xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4 text-center">📊 Keuangan Saya</h1>

        {error && <p className="text-red-500 text-center">{error}</p>}

        {/* ==== Ringkasan saldo ==== */}
        <div className="grid grid-cols-3 gap-4 mb-6 text-center">
          <div className="bg-green-100 p-4 rounded-xl shadow">
            <h2 className="font-semibold text-green-700">Pemasukan</h2>
            <p className="text-xl font-bold">Rp {balance.income.toLocaleString()}</p>
          </div>
          <div className="bg-red-100 p-4 rounded-xl shadow">
            <h2 className="font-semibold text-red-700">Pengeluaran</h2>
            <p className="text-xl font-bold">Rp {balance.expense.toLocaleString()}</p>
          </div>
          <div className="bg-blue-100 p-4 rounded-xl shadow">
            <h2 className="font-semibold text-blue-700">Saldo</h2>
            <p className="text-xl font-bold">Rp {balance.balance.toLocaleString()}</p>
          </div>
        </div>

        <TransactionForm onAdd={handleAddTransaction} />

        {/* ==== Daftar transaksi ==== */}
        <div className="mt-8">
          <h2 className="text-lg font-semibold mb-3">Riwayat Transaksi</h2>
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100 text-left">
                <th className="p-2 border">Tipe</th>
                <th className="p-2 border">Nominal</th>
                <th className="p-2 border">Deskripsi</th>
                <th className="p-2 border text-center">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {currentTransactions.length === 0 ? (
                <tr>
                  <td colSpan={4} className="text-center p-4 text-gray-500">
                    Belum ada transaksi
                  </td>
                </tr>
              ) : (
                currentTransactions.map((t) => (
                  <tr key={t.id}>
                    <td
                      className={`p-2 border ${
                        t.type === "income" ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {t.type === "income" ? "Pemasukan" : "Pengeluaran"}
                    </td>
                    <td className="p-2 border">Rp {t.amount.toLocaleString()}</td>
                    <td className="p-2 border">{t.description || "-"}</td>
                    <td className="p-2 border text-center">
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="bg-red-500 hover:bg-red-600 text-white px-3 py-1 rounded"
                      >
                        Hapus
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>

          {/* 🔹 Pagination Controls */}
          {transactions.length > itemsPerPage && (
            <div className="flex justify-center items-center mt-4 gap-4">
              <button
                onClick={goToPrev}
                disabled={currentPage === 1}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Sebelumnya
              </button>
              <span className="text-sm">
                Halaman {currentPage} dari {totalPages}
              </span>
              <button
                onClick={goToNext}
                disabled={currentPage === totalPages}
                className="px-3 py-1 bg-gray-200 rounded disabled:opacity-50"
              >
                Berikutnya
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
