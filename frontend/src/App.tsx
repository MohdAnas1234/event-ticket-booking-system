import MyBookings from "./pages/MyBookings";
import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Events from "./pages/Events";
import Admin from "./pages/Admin";

function App() {
  const { isAuthenticated } = useAuth();

  return (
    <Routes>
      <Route
        path="/"
        element={
          <Navigate
            to={isAuthenticated ? "/events" : "/login"}
            replace
          />
        }
      />

      <Route
        path="/login"
        element={
          isAuthenticated ? <Navigate to="/events" replace /> : <Login />
        }
      />

      <Route
        path="/register"
        element={
          isAuthenticated ? <Navigate to="/events" replace /> : <Register />
        }
      />

      <Route
        path="/events"
        element={
          isAuthenticated ? <Events /> : <Navigate to="/login" replace />
        }
      />

      <Route
  path="/my-bookings"
  element={
    isAuthenticated ? <MyBookings /> : <Navigate to="/login" replace />
  }
/>
      <Route
  path="/admin"
  element={
    isAuthenticated ? <Admin /> : <Navigate to="/login" replace />
  }
/>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
