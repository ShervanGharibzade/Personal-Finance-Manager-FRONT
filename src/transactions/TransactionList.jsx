import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getTransactions, createTransaction } from "../api/transactionService";
import { getCategories, createCategory } from "../api/categoryService";
import { logout } from "../api/authService";

const PAGE_SIZE = 10;

export default function TransactionList() {
  const [transactions, setTransactions] = useState([]);
  const [page, setPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState({
    amount: "",
    description: "",
    categoryId: "",
  });
  const [creating, setCreating] = useState(false);

  const [filterType, setFilterType] = useState("");
  const [filterFrom, setFilterFrom] = useState("");
  const [filterTo, setFilterTo] = useState("");

  const [newCategoryName, setNewCategoryName] = useState("");
  const [newCategoryType, setNewCategoryType] = useState("EXPENSE");
  const [creatingCategory, setCreatingCategory] = useState(false);

  const navigate = useNavigate();

  console.log(filterType, filterFrom, filterTo);

  const loadTransactions = async ({ pageIndex = page } = {}) => {
    setLoading(true);
    setError("");
    try {
      const data = await getTransactions(pageIndex || 0 , PAGE_SIZE, filterType || undefined, filterFrom || undefined, filterTo || undefined);


      setTransactions(data.data.content ?? []);
      setTotalPages(data.totalPages ?? 0);
      setPage(data.number ?? pageIndex);
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to load transactions.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    (async () => {
      try {
        const cats = await getCategories();
        setCategories(Array.isArray(cats) ? cats : []);
      } catch {
        // Non-blocking, user can still submit with manual category id.
      }
    })();
  }, []);

  useEffect(() => {
    loadTransactions({ pageIndex: 0 });
  }, [filterType, filterFrom, filterTo]);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    setCreating(true);
    setError("");
    try {
      const selectedCategory = categories.find(
        (c) => String(c.id) === String(form.categoryId),
      );

      const payload = {
        amount: Number(form.amount),
        description: form.description,
        categoryId: Number(form.categoryId),
      };

      if (selectedCategory?.type) {
        payload.type = selectedCategory.type;
      }

      await createTransaction(payload);
      setForm({ amount: "", description: "", categoryId: "" });
      await loadTransactions({ pageIndex: 0 });
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to create transaction.";
      setError(message);
    } finally {
      setCreating(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategoryName) return;
    setCreatingCategory(true);
    setError("");
    try {
      const created = await createCategory({
        name: newCategoryName,
        type: newCategoryType,
      });
      setCategories((prev) => [...prev, created]);
      setNewCategoryName("");
      setNewCategoryType("EXPENSE");
    } catch (err) {
      if (err.response?.status === 401) {
        logout();
        navigate("/login");
        return;
      }
      const message =
        err.response?.data?.message ||
        err.response?.data?.error ||
        "Failed to create category.";
      setError(message);
    } finally {
      setCreatingCategory(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <div className="max-w-5xl mx-auto py-10 px-4">
        <header className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-semibold text-slate-900">
              Transactions
            </h1>
            <p className="text-sm text-slate-600">
              Create and view your personal finance transactions.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => navigate("/report")}
              className="text-sm font-medium text-slate-900 hover:underline"
            >
              Monthly report
            </button>
            <button
              type="button"
              onClick={handleLogout}
              className="text-sm font-medium text-slate-500 hover:text-slate-900"
            >
              Logout
            </button>
          </div>
        </header>

        {error && (
          <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-sm text-red-700">
            {error}
          </div>
        )}

        <section className="mb-8 grid gap-6 md:grid-cols-2">
          <form
            onSubmit={handleCreate}
            className="bg-white rounded-lg shadow p-4 space-y-4"
          >
            <h2 className="text-sm font-semibold text-slate-900">
              New transaction
            </h2>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Amount
              </label>
              <input
                name="amount"
                type="number"
                step="0.01"
                required
                value={form.amount}
                onChange={handleFormChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                placeholder="0.00"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Description
              </label>
              <input
                name="description"
                type="text"
                required
                value={form.description}
                onChange={handleFormChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                placeholder="What was this for?"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-slate-700 mb-1">
                Category
              </label>
              <select
                name="categoryId"
                required
                value={form.categoryId}
                onChange={handleFormChange}
                className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
              >
                <option value="">Select category</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} ({c.type})
                  </option>
                ))}
              </select>
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full inline-flex justify-center items-center rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white hover:bg-slate-800 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-slate-900 disabled:opacity-60"
            >
              {creating ? "Saving..." : "Add transaction"}
            </button>

            <div className="pt-4 border-t border-slate-200 space-y-3">
              <h3 className="text-xs font-semibold text-slate-700">
                Quick add category
              </h3>
              <div className="grid grid-cols-3 gap-2 items-center">
                <input
                  type="text"
                  placeholder="Category name"
                  value={newCategoryName}
                  onChange={(e) => setNewCategoryName(e.target.value)}
                  className="rounded-md border border-slate-300 px-3 py-2 text-xs focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                />
                <select
                  value={newCategoryType}
                  onChange={(e) => setNewCategoryType(e.target.value)}
                  className="rounded-md border border-slate-300 px-3 py-2 text-xs bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                >
                  <option value="INCOME">Income</option>
                  <option value="EXPENSE">Expense</option>
                </select>
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  disabled={creatingCategory}
                  className="inline-flex items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-50 disabled:cursor-default hover:bg-slate-50"
                >
                  {creatingCategory ? "Adding..." : "Add"}
                </button>
              </div>
            </div>
          </form>

          <div className="bg-white rounded-lg shadow p-4 space-y-4">
            <h2 className="text-sm font-semibold text-slate-900">
              Filters
            </h2>
            <div className="grid gap-3 md:grid-cols-3">
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  Type
                </label>
                <select
                  value={filterType}
                  onChange={(e) => setFilterType(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                >
                  <option value="">All</option>
                  <option value="INCOME">Income</option>
                  <option value="EXPENSE">Expense</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  From
                </label>
                <input
                  type="date"
                  value={filterFrom}
                  onChange={(e) => setFilterFrom(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-slate-700 mb-1">
                  To
                </label>
                <input
                  type="date"
                  value={filterTo}
                  onChange={(e) => setFilterTo(e.target.value)}
                  className="w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-slate-900 focus:border-slate-900"
                />
              </div>
            </div>
            <p className="text-xs text-slate-500">
              Dates are sent in your browser&apos;s default format; Spring Boot
              must be configured to parse them.
            </p>
          </div>
        </section>

        <section className="bg-white rounded-lg shadow overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-200 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-slate-900">
              Transaction history
            </h2>
            <p className="text-xs text-slate-500">
              Page {page + 1} of {Math.max(totalPages, 1)}
            </p>
          </div>

          {loading ? (
            <p className="px-4 py-4 text-sm text-slate-600">
              Loading transactions...
            </p>
          ) : transactions.length === 0 ? (
            <p className="px-4 py-4 text-sm text-slate-600">
              No transactions found.
            </p>
          ) : (
            <table className="min-w-full divide-y divide-slate-200">
              <thead className="bg-slate-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Date
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Description
                  </th>
                  <th className="px-4 py-3 text-left text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Category
                  </th>
                  <th className="px-4 py-3 text-right text-xs font-semibold text-slate-600 uppercase tracking-wider">
                    Amount
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white">
                {transactions.map((t) => (
                  <tr key={t.id}>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {t.createdAt
                        ? new Date(t.createdAt).toLocaleString()
                        : "-"}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-900">
                      {t.description}
                    </td>
                    <td className="px-4 py-3 text-sm text-slate-600">
                      {t.category?.name}{" "}
                      {t.category?.type && `(${t.category.type})`}
                    </td>
                    <td
                      className={`px-4 py-3 text-sm text-right ${
                        t.type === "INCOME" ? "text-emerald-600" : "text-red-600"
                      }`}
                    >
                      {t.amount?.toFixed
                        ? t.amount.toFixed(2)
                        : Number(t.amount).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}

          <div className="px-4 py-3 border-t border-slate-200 flex items-center justify-between">
            <button
              type="button"
              disabled={page === 0}
              onClick={() => loadTransactions({ pageIndex: page - 1 })}
              className="inline-flex items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-50 disabled:cursor-default hover:bg-slate-50"
            >
              Previous
            </button>
            <button
              type="button"
              disabled={page + 1 >= totalPages}
              onClick={() => loadTransactions({ pageIndex: page + 1 })}
              className="inline-flex items-center rounded-md border border-slate-300 px-3 py-1.5 text-xs font-medium text-slate-700 disabled:opacity-50 disabled:cursor-default hover:bg-slate-50"
            >
              Next
            </button>
          </div>
        </section>
      </div>
    </div>
  );
}

