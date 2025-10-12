// frontend/src/components/ScenarioBuilder.jsx
import React, { useState, useEffect, useContext } from 'react';
import { StudyContext } from '../context/StudyContext';

function ScenarioBuilder({ onSave }) {
  const { selectedStudyId } = useContext(StudyContext);
  const [allCountries, setAllCountries] = useState([]);
  const [scenarioName, setScenarioName] = useState("");
  const [scenarioCountries, setScenarioCountries] = useState([]);
  const [countryToAdd, setCountryToAdd] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    const fetchCountries = async () => {
      const response = await fetch('/api/countries');
      setAllCountries(await response.json());
    };
    fetchCountries();
  }, []);

  const handleAddCountry = () => {
    if (countryToAdd && !scenarioCountries.find(c => c.id === parseInt(countryToAdd))) {
      const country = allCountries.find(c => c.id === parseInt(countryToAdd));
      setScenarioCountries([...scenarioCountries, { ...country, sites_count: 1, patients_count: 10 }]);
      setCountryToAdd('');
    }
  };

  const handleRemoveCountry = (countryId) => {
    setScenarioCountries(scenarioCountries.filter(c => c.id !== countryId));
  };

  const handleInputChange = (countryId, field, value) => {
    const updatedCountries = scenarioCountries.map(c =>
      c.id === countryId ? { ...c, [field]: value } : c
    );
    setScenarioCountries(updatedCountries);
  };

  const handleSaveScenario = async () => {
    if (!scenarioName || scenarioCountries.length === 0) {
      alert("Please provide a scenario name and add at least one country.");
      return;
    }
    setIsSaving(true);
    const payload = {
      name: scenarioName,
      countries: scenarioCountries.map(({ id, sites_count, patients_count }) => ({
        country_id: id,
        sites_count: parseInt(sites_count, 10) || 0,
        patients_count: parseInt(patients_count, 10) || 0,
      })),
    };

    try {
      const response = await fetch(`/api/studies/${selectedStudyId}/scenarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
      if (response.ok) {
        onSave();
      } else {
        alert("Failed to save scenario.");
      }
    } catch (error) {
      console.error("Error saving scenario:", error)
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="builder-container">
      <div className="scenario-name-input">
        <input
          type="text"
          placeholder="Enter Scenario Name (e.g., US & EU Focus)"
          value={scenarioName}
          onChange={e => setScenarioName(e.target.value)}
        />
      </div>
      <div className="country-adder">
        <select value={countryToAdd} onChange={e => setCountryToAdd(e.target.value)}>
          <option value="">Add a country to scenario...</option>
          {allCountries.map(c => (
            <option key={c.id} value={c.id}>{c.name}</option>
          ))}
        </select>
        <button onClick={handleAddCountry}>Add</button>
      </div>

      <div className="scenario-table">
        {scenarioCountries.map(country => (
          <div key={country.id} className="scenario-row">
            <span className="country-name">{country.name}</span>
            <input
              type="number" min="1" value={country.sites_count}
              onChange={e => handleInputChange(country.id, 'sites_count', e.target.value)}
            />
            <input
              type="number" min="1" value={country.patients_count}
              onChange={e => handleInputChange(country.id, 'patients_count', e.target.value)}
            />
            <button className="remove-btn" onClick={() => handleRemoveCountry(country.id)}>✖</button>
          </div>
        ))}
      </div>

      {scenarioCountries.length > 0 && (
        <button onClick={handleSaveScenario} disabled={isSaving} className="calculate-btn">
          {isSaving ? 'Saving...' : 'Save Scenario'}
        </button>
      )}
    </div>
  );
}
export default ScenarioBuilder;