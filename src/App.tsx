import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { PrivateRoute } from './components/PrivateRoute';

// Pages
import { ReportForm } from './pages/ReportForm';
import { Success } from './pages/Success';
import { Login } from './pages/Login';
import { Dashboard } from './pages/Dashboard';
import { ReportDetails } from './pages/ReportDetails';

const App: React.FC = () => {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          {/* Public Visitor Routes */}
          <Route path="/" element={<ReportForm />} />
          <Route path="/success" element={<Success />} />
          
          {/* Authentication Page */}
          <Route path="/login" element={<Login />} />
          
          {/* Protected Safety Responder Routes */}
          <Route 
            path="/dashboard" 
            element={
              <PrivateRoute>
                <Dashboard />
              </PrivateRoute>
            } 
          />
          <Route 
            path="/report/:id" 
            element={
              <PrivateRoute>
                <ReportDetails />
              </PrivateRoute>
            } 
          />

          {/* Wildcard Fallback */}
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
};

export default App;
