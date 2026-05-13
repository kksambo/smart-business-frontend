import React, { useState, useEffect } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import { authAPI } from "./api";

// Components
import Login from "./components/Login.jsx";
import Register from "./components/Register.jsx";
import Dashboard from "./components/Dashboard.jsx";
import Products from "./components/Products.jsx";
import Sales from "./components/Sales.jsx";
import Map from "./components/Map.jsx";
import PublicMarket from "./components/PublicMarket.jsx";
import NavBar from "./components/NavBar.jsx";

// Protected Route Component
function ProtectedRoute({ children, isAuthenticated }) {
  return isAuthenticated ? children : <Navigate to="/login" />;
}

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check authentication on mount
  useEffect(() => {
    const token = localStorage.getItem("access_token");
    if (token) {
      authAPI
        .getCurrentUser()
        .then((response) => {
          setCurrentUser(response.data);
          setIsAuthenticated(true);
        })
        .catch(() => {
          localStorage.removeItem("access_token");
          setIsAuthenticated(false);
        })
        .finally(() => setLoading(false));
    } else {
      setLoading(false);
    }
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen bg-gradient-to-br from-blue-50 to-indigo-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      {isAuthenticated && currentUser && (
        <NavBar
          user={currentUser}
          onLogout={() => {
            localStorage.removeItem("access_token");
            setIsAuthenticated(false);
            setCurrentUser(null);
          }}
        />
      )}
      <Routes>
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/" />
            ) : (
              <Login
                onSuccess={(user) => {
                  setCurrentUser(user);
                  setIsAuthenticated(true);
                }}
              />
            )
          }
        />
        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to="/" />
            ) : (
              <Register
                onSuccess={(user) => {
                  setCurrentUser(user);
                  setIsAuthenticated(true);
                }}
              />
            )
          }
        />
        <Route
          path="/"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Dashboard user={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/products"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Products user={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/sales"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Sales user={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route
          path="/map"
          element={
            <ProtectedRoute isAuthenticated={isAuthenticated}>
              <Map user={currentUser} />
            </ProtectedRoute>
          }
        />
        <Route path="/explore" element={<PublicMarket />} />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </>
  );
}

export default App;
