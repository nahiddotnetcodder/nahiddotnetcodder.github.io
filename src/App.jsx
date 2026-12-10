import { HashRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useTheme } from './hooks/useTheme';
import { usePortfolio } from './hooks/usePortfolio';
import { useAuth } from './hooks/useAuth';
import { Home } from './pages/Home';
import { Login } from './pages/Login';
import { AdminDashboard } from './pages/AdminDashboard';

export default function App() {
  const { isDark, toggleTheme } = useTheme();
  const portfolio = usePortfolio();
  const auth = useAuth();

  return (
    <HashRouter>
      <Routes>
        <Route
          path="/"
          element={<Home portfolio={portfolio} isDark={isDark} toggleTheme={toggleTheme} />}
        />
        <Route
          path="/login"
          element={<Login auth={auth} isDark={isDark} toggleTheme={toggleTheme} />}
        />
        <Route
          path="/admin"
          element={
            <AdminDashboard
              auth={auth}
              portfolio={portfolio}
              isDark={isDark}
              toggleTheme={toggleTheme}
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </HashRouter>
  );
}
