import React, { useState, useEffect, useContext } from 'react';
import { StudyContext } from '../context/StudyContext';

function EnrollmentUploader() {
  const { selectedStudyId } = useContext(StudyContext);
  const [countries, setCountries] = useState([]);
  const [selectedCountryId, setSelectedCountryId] = useState('');
  const [enrollmentRate, setEnrollmentRate] = useState('');
  const [message, setMessage] = useState('');

  useEffect(() => {
    const fetchCountries = async () => {
      const response = await fetch('/api/countries');
      const data = await response.json();
      setCountries(data);
    };
    fetchCountries();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedCountryId || !enrollmentRate) {
      setMessage('Please select a country and enter a rate.');
      return;
    }

    const payload = {
      rates: [{
        country_id: parseInt(selectedCountryId, 10),
        enrollment_rate: parseFloat(enrollmentRate),
      }],
    };

    try {
      const response = await fetch(`/api/studies/${selectedStudyId}/enrollment-rates`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        setMessage('Enrollment rate added successfully!');
        setSelectedCountryId('');
        setEnrollmentRate('');
      } else {
        setMessage('Error adding rate.');
      }
    } catch (error) {
      console.error('Error uploading enrollment rate:', error);
      setMessage('A network error occurred.');
    }
  };

  return (
    <div className="card">
      <p>Add/Update enrollment rates (patients/site/month) for this study.</p>
      <form onSubmit={handleSubmit} className="enrollment-form">
        <select
          value={selectedCountryId}
          onChange={(e) => setSelectedCountryId(e.target.value)}
        >
          <option value="">Select Country</option>
          {countries.map((country) => (
            <option key={country.id} value={country.id}>
              {country.name}
            </option>
          ))}
        </select>
        <input
          type="number"
          step="0.001"
          placeholder="Enrollment Rate"
          value={enrollmentRate}
          onChange={(e) => setEnrollmentRate(e.target.value)}
        />
        <button type="submit">Add/Update Rate</button>
      </form>
      {message && <p className="message">{message}</p>}
    </div>
  );
}

export default EnrollmentUploader;