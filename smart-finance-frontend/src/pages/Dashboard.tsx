import { useEffect, useState } from "react";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/navbar";
import api from "../api/api";
import { getAIInsights } from "../api/ai"; // ⬅️ import API AI
import {
  LineChart,
  Line,
  CartesianGrid,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

interface SummaryItem {
  month: string;
  income: number;
  expense: number;
}

export default function Dashboard() {
  const { token } = useAuth();
  const [summary, setSummary] = useState<SummaryItem[]>([]);
  const [balance, setBalance] = useState({
    balance: 0,
    income: 0,
    expense: 0,
  });
  const [aiInsight, setAiInsight] = useState<string>(""); // insight AI
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // ==========================
  // Fetch data dari backend
  // ==========================
  const fetchDashboardData = async () => {
    if (!token) {
      setError("Token tidak ditemukan. Silakan login kembali.");
      setLoading(false);
      return;
    }

    try {
      // Ambil summary & balance
      const [summaryRes, balanceRes] = await Promise.all([
        api.get("/summary", {
          headers: { Authorization: `Bearer ${token}` },
        }),
        api.get("/balance", {
          headers: { Authorization: `Bearer ${token}` },
        }),
      ]);

      setSummary(summaryRes.data.summary);
      setBalance(balanceRes.data);

      // Ambil AI insight secara terpisah supaya tidak menggagalkan request utama
      try {
        const aiRes = await getAIInsights(token);

        const recommendations = aiRes.data.insights?.recommendations;
        const summaryAI = aiRes.data.insights?.summary;

        if (recommendations && recommendations.length > 0) {
          setAiInsight(recommendations[0]);
        } else if (summaryAI) {
          setAiInsight(
            `Saldo saat ini: Rp ${summaryAI.balance.toLocaleString()}, Prediksi bulan depan: Rp ${summaryAI.predicted_balance_next_month.toLocaleString()}`
          );
        } else {
          setAiInsight("Belum ada insight dari AI.");
        }
      } catch (aiErr) {
        console.error("Error fetching AI insight:", aiErr);
        setAiInsight("Gagal memuat insight dari AI.");
      }
    } catch (err: any) {
      console.error("Error fetching dashboard:", err.response?.data || err.message);
      setError("Gagal memuat data dashboard");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  if (loading) return <p className="text-center mt-10">Loading...</p>;

  return (
    <div>
      <Navbar />

      <div className="max-w-5xl mx-auto p-6">
        <h1 className="text-2xl font-bold mb-4 text-center">📈 Dashboard Keuangan</h1>

        {error && <p className="text-red-500 text-center">{error}</p>}

        {/* ==== Ringkasan saldo ==== */}
        <div className="grid grid-cols-3 gap-4 mb-8 text-center">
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

        {/* ==== Grafik Keuangan Bulanan ==== */}
        <div className="bg-white p-6 rounded-2xl shadow mb-8">
          <h2 className="text-lg font-semibold mb-4 text-center">
            Tren Keuangan Bulanan
          </h2>
          {summary.length === 0 ? (
            <p className="text-gray-500 text-center">
              Belum ada data transaksi untuk ditampilkan.
            </p>
          ) : (
            <ResponsiveContainer width="100%" height={400}>
              <LineChart data={summary}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip />
                <Legend />
                <Line
                  type="monotone"
                  dataKey="income"
                  stroke="#16a34a"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  name="Pemasukan"
                />
                <Line
                  type="monotone"
                  dataKey="expense"
                  stroke="#dc2626"
                  strokeWidth={3}
                  dot={{ r: 4 }}
                  name="Pengeluaran"
                />
              </LineChart>
            </ResponsiveContainer>
          )}
        </div>

        {/* ==== Insight AI ==== */}
        <div className="bg-purple-100 p-6 rounded-2xl shadow text-center">
          <h2 className="text-lg font-semibold text-purple-700 mb-2">
            💡 Insight dari AI
          </h2>
          <p className="text-gray-700">
            {aiInsight || "Belum ada insight dari AI."}
          </p>
        </div>
      </div>
    </div>
  );
}
