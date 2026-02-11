import api from "./axios";

export const getTransactions = (p = 0, s = 10) =>
  api.get(`/transactions?page=${p}&size=${s}`);

export const createTransaction = (d) => api.post("/transactions", d);

export const getMonthlyReport = () => api.get("/transactions/report/monthly");
