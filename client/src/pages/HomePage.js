
import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';

const API_URL = 'http://localhost:5000';

const HomePage = () => {
    const [patients, setPatients] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const navigate = useNavigate();

    useEffect(() => {
        fetchPatients();
    }, []);

    const fetchPatients = async () => {
        try {
            const response = await axios.get(`${API_URL}/api/patients`, {
                params: { search: searchTerm }
            });
            setPatients(response.data);
        } catch (error) {
            console.error('Error fetching patients:', error);
        }
    };

    const handleSearch = (e) => {
        e.preventDefault();
        fetchPatients();
    };

    const handleLogout = () => {
        localStorage.removeItem('isAuthenticated');
        navigate('/');
    };

    return (
        <div>
            <div className="search-bar">
                <form onSubmit={handleSearch} style={{ display: 'flex', width: '100%' }}>
                    <input
                        type="text"
                        placeholder="Search by name or phone number..."
                        value={searchTerm}
                        onChange={(e) => setSearchTerm(e.target.value)}
                    />
                    <button type="submit">Search</button>
                </form>
                <button onClick={() => navigate('/new-patient')}>New Patient</button>
                <button onClick={handleLogout} className="btn-secondary">Logout</button>
            </div>

            <div className="patient-list">
                <h2>Patients</h2>
                <ul>
                    {patients.map(patient => (
                        <li key={patient.id} onClick={() => navigate(`/patient/${patient.id}`)}>
                            {patient.name} - {patient.phone_number}
                        </li>
                    ))}
                </ul>
            </div>
        </div>
    );
};

export default HomePage;
