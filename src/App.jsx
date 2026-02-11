import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import Login from "./auth/Login";
import TransactionList from "./transactions/TransactionList";
import MonthlyReport from "./transactions/MonthlyReport";
import PrivateRoute from "./layout/PrivateRoute";
export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Navigate to="/transactions" replace />} />
        <Route path="/login" element={<Login />} />
        <Route
          path="/transactions"
          element={
            <PrivateRoute>
              <TransactionList />
            </PrivateRoute>
          }
        />
        <Route
          path="/report"
          element={
            <PrivateRoute>
              <MonthlyReport />
            </PrivateRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  );
}
