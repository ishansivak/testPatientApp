
import React, { useState, useEffect } from 'react';
import axios from 'axios';

const API_URL = 'http://localhost:5000';

const PatientForm = ({ onPatientSaved, patient }) => {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [photo, setPhoto] = useState(null);
    const [allergies, setAllergies] = useState('');
    const [bloodTransfusion, setBloodTransfusion] = useState('');
    const [diabetesMellitus, setDiabetesMellitus] = useState('');
    const [asthma, setAsthma] = useState('');
    const [ongoingDrugs, setOngoingDrugs] = useState('');
    const [seriousIllness, setSeriousIllness] = useState('');
    const [surgeries, setSurgeries] = useState('');
    const [other, setOther] = useState('');
    const [error, setError] = useState('');

    useEffect(() => {
        if (patient) {
            setName(patient.name || '');
            setAddress(patient.address || '');
            setPhoneNumber(patient.phone_number || '');
            setAllergies(patient.allergies || '');
            setBloodTransfusion(patient.blood_transfusion || '');
            setDiabetesMellitus(patient.diabetes_mellitus || '');
            setAsthma(patient.asthma || '');
            setOngoingDrugs(patient.ongoing_drugs || '');
            setSeriousIllness(patient.serious_illness || '');
            setSurgeries(patient.surgeries || '');
            setOther(patient.other || '');
        }
    }, [patient]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        if (!name || !phoneNumber) {
            setError('Name and Phone Number are required.');
            return;
        }

        const formData = new FormData();
        formData.append('name', name);
        formData.append('address', address);
        formData.append('phone_number', phoneNumber);
        formData.append('allergies', allergies);
        formData.append('blood_transfusion', bloodTransfusion);
        formData.append('diabetes_mellitus', diabetesMellitus);
        formData.append('asthma', asthma);
        formData.append('ongoing_drugs', ongoingDrugs);
        formData.append('serious_illness', seriousIllness);
        formData.append('surgeries', surgeries);
        formData.append('other', other);

        if (photo) {
            formData.append('photo', photo);
        }

        try {
            let response;
            if (patient) {
                response = await axios.put(`${API_URL}/api/patients/${patient.id}`, formData, {
                    headers: {
                        'Content-Type': 'application/json'
                    }
                });
            } else {
                response = await axios.post(`${API_URL}/api/patients`, formData, {
                    headers: {
                        'Content-Type': 'multipart/form-data'
                    }
                });
            }
            
            onPatientSaved(response.data);
            // Clear form
            if (!patient) {
                setName('');
                setAddress('');
                setPhoneNumber('');
                setPhoto(null);
                setAllergies('');
                setBloodTransfusion('');
                setDiabetesMellitus('');
                setAsthma('');
                setOngoingDrugs('');
                setSeriousIllness('');
                setSurgeries('');
                setOther('');
                e.target.reset(); // Reset file input
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to save patient.');
        }
    };

    return (
        <div className="form-container">
            <h2>{patient ? 'Edit Patient Information' : 'Create New Patient'}</h2>
            {error && <p style={{ color: 'red' }}>{error}</p>}
            <form onSubmit={handleSubmit}>
                <input
                    type="text"
                    placeholder="Name"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    required
                />
                <input
                    type="text"
                    placeholder="Address"
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                />
                <input
                    type="tel"
                    placeholder="Phone Number"
                    value={phoneNumber}
                    onChange={(e) => setPhoneNumber(e.target.value)}
                    required
                />
                <textarea
                    placeholder="Allergies"
                    value={allergies}
                    onChange={(e) => setAllergies(e.target.value)}
                ></textarea>
                <input
                    type="text"
                    placeholder="Blood Transfusion"
                    value={bloodTransfusion}
                    onChange={(e) => setBloodTransfusion(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Diabetes Mellitus"
                    value={diabetesMellitus}
                    onChange={(e) => setDiabetesMellitus(e.target.value)}
                />
                <input
                    type="text"
                    placeholder="Asthma"
                    value={asthma}
                    onChange={(e) => setAsthma(e.target.value)}
                />
                <textarea
                    placeholder="Ongoing Drugs"
                    value={ongoingDrugs}
                    onChange={(e) => setOngoingDrugs(e.target.value)}
                ></textarea>
                <textarea
                    placeholder="Serious Illness"
                    value={seriousIllness}
                    onChange={(e) => setSeriousIllness(e.target.value)}
                ></textarea>
                <textarea
                    placeholder="Surgeries"
                    value={surgeries}
                    onChange={(e) => setSurgeries(e.target.value)}
                ></textarea>
                <textarea
                    placeholder="Other"
                    value={other}
                    onChange={(e) => setOther(e.target.value)}
                ></textarea>
                <div>
                    <label>Patient Photo:</label>
                    <input 
                        type="file" 
                        onChange={(e) => setPhoto(e.target.files[0])} 
                    />
                </div>
                <button type="submit">{patient ? 'Save Changes' : 'Create Patient'}</button>
            </form>
        </div>
    );
};

export default PatientForm;
