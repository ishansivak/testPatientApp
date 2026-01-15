
import React from 'react';
import { useNavigate } from 'react-router-dom';
import PatientForm from '../components/PatientForm';

const NewPatientPage = () => {
    const navigate = useNavigate();

    const handlePatientSaved = (patient) => {
        // After creating a patient, navigate to their new profile page
        navigate(`/patient/${patient.id}`);
    };

    return (
        <div>
            <button onClick={() => navigate('/')} className="btn-secondary">Back to Home</button>
            <PatientForm onPatientSaved={handlePatientSaved} />
        </div>
    );
};

export default NewPatientPage;
