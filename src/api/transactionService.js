import api from "./axios";

export const getTransactions = (
  p = 0,
  s = 10,
  type,
  from,
  to
) => {
  return api.get('/transactions', {
    params: {
      page: p,
      size: s,
      ...(type && { type }),
      ...(from && { from }),
      ...(to && { to }),
    },
  });
};

export const createTransaction = (d) => api.post("/transactions", d);

export const getMonthlyReport = () => api.get("/transactions/report/monthly");
