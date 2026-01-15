import React from 'react';
import { BrowserRouter as Router, Route, Routes } from 'react-router-dom';
import HomePage from './pages/HomePage';
import PatientProfilePage from './pages/PatientProfilePage';
import NewPatientPage from './pages/NewPatientPage';
import LoginPage from './pages/LoginPage';
import ProtectedRoute from './components/ProtectedRoute';
import './index.css';

function App() {
    return (
        <Router>
            <div className="container">
                <h1>Patient Management System</h1>
                <Routes>
                    <Route path="/" element={<LoginPage />} />
                    <Route path="/patients" element={<ProtectedRoute><HomePage /></ProtectedRoute>} />
                    <Route path="/patient/:id" element={<ProtectedRoute><PatientProfilePage /></ProtectedRoute>} />
                    <Route path="/new-patient" element={<ProtectedRoute><NewPatientPage /></ProtectedRoute>} />
                </Routes>
            </div>
        </Router>
    );
}

export default App;