import { useEffect, useState } from "react";
import { getMonthlyReport } from "../api/transactionService";

function formatMonthLabel(monthString) {
  if (!monthString) return "";
  const [year, month] = monthString.split("-");
  const date = new Date(Number(year), Number(month) - 1, 1);
  return date.toLocaleString(undefined, { month: "short", year: "numeric" });
}

export default function MonthlyReport() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    (async () => {
      try {
        const data = await getMonthlyReport();
        setItems(Array.isArray(data) ? data : []);
      } catch (err) {
        const message =
          err.response?.data?.message ||
          err.response?.data?.error ||
          "Failed to load monthly report.";
        setError(message);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Monthly Report
            </h1>
            <p className="text-sm text-slate-600">
              Overview of income and expenses per month.
            </p>
          </div>
          <a
            href="/transactions"
            className="text-sm font-medium text-slate-900 hover:underline"
          >
            ← Back to transactions
          </a>
        </header>

        {loading && (
          <p className="text-sm text-slate-600">Loading monthly report...</p>
        )}
        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        {!loading && !error && items.length === 0 && (
          <p className="text-sm text-slate-600">
            No transactions yet. Create a few transactions to see the report.
          </p>
        )}

        {!loading && !error && items.length > 0 && (
          <div className="bg-white shadow rounded-lg overflow-hidden">
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Month
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Total income
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Total expense
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Net
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {items.map((item, idx) => {
                  const rawMonth = item.month || item.yearMonth || item.period;
                  const income =
                    item.totalIncome ??
                    item.incomeTotal ??
                    item.income ??
                    0;
                  const expense =
                    item.totalExpense ??
                    item.expenseTotal ??
                    item.expense ??
                    0;
                  const net = income - expense;

                  return (
                    <tr key={idx}>
                      <td className="px-4 py-3 text-sm text-slate-900">
                        {formatMonthLabel(rawMonth)}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-emerald-600">
                        {income.toFixed(2)}
                      </td>
                      <td className="px-4 py-3 text-sm text-right text-red-600">
                        {expense.toFixed(2)}
                      </td>
                      <td
                        className={`px-4 py-3 text-sm text-right ${
                          net >= 0 ? "text-emerald-700" : "text-red-700"
                        }`}
                      >
                        {net.toFixed(2)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

