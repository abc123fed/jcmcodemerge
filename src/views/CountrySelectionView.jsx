// frontend/src/views/CountrySelectionView.jsx
import React, { useState, useEffect, useContext, useCallback } from 'react';
import { StudyContext } from '../context/StudyContext';
import ScenarioBuilder from '../components/ScenarioBuilder';
import ComparisonView from '../components/ComparisonView';

function CountrySelectionView() {
  const { selectedStudyId, setSelectedStudy } = useContext(StudyContext); // Now correctly receives setSelectedStudy
  const [scenarios, setScenarios] = useState([]);
  const [comparisonData, setComparisonData] = useState([]);
  const [showBuilder, setShowBuilder] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAllData = useCallback(async () => {
    if (!selectedStudyId) return;
    try {
      setIsLoading(true);
      const [scenariosRes, comparisonRes] = await Promise.all([
        fetch(`/api/studies/${selectedStudyId}/scenarios`),
        fetch(`/api/studies/${selectedStudyId}/comparison`)
      ]);
      const scenariosData = await scenariosRes.json();
      const comparisonJson = await comparisonRes.json();
      setScenarios(scenariosData);
      setComparisonData(comparisonJson.scenarios);
    } catch (error) {
      console.error("Failed to fetch scenarios:", error);
    } finally {
      setIsLoading(false);
    }
  }, [selectedStudyId]);

  useEffect(() => {
    fetchAllData();
  }, [fetchAllData]);

  const handleScenarioSave = () => {
    setShowBuilder(false);
    fetchAllData();
  };

  const deleteScenario = async (scenarioId) => {
    if (window.confirm("Are you sure you want to delete this scenario?")) {
      await fetch(`/api/scenarios/${scenarioId}`, { method: 'DELETE' });
      fetchAllData();
    }
  };

  const selectScenario = async (scenarioId) => {
    try {
      const response = await fetch(`/api/studies/${selectedStudyId}/select-scenario/${scenarioId}`, { method: 'POST' });
      const updatedStudy = await response.json();
      // This will now work correctly, updating the global state and enabling the next tab.
      setSelectedStudy(updatedStudy);
    } catch (error) {
      console.error("Failed to select scenario:", error);
    }
  };

  return (
    <div>
      <div className="view-header">
        <h2>Scenario Management</h2>
        <button onClick={() => setShowBuilder(!showBuilder)}>
          {showBuilder ? 'Cancel' : '＋ New Scenario'}
        </button>
      </div>

      {showBuilder && (
        <div className="card">
          <h3>Create New Scenario</h3>
          <ScenarioBuilder onSave={handleScenarioSave} />
        </div>
      )}

      {isLoading ? <div className="card"><p>Loading scenarios...</p></div> : (
        <div className="card">
          <h3>Scenario Comparison</h3>
          <p>Create and compare scenarios. Select one to proceed to Site Selection.</p>
          <ComparisonView
            scenarios={scenarios}
            comparisonData={comparisonData}
            deleteScenario={deleteScenario}
            onSelectScenario={selectScenario}
          />
        </div>
      )}
    </div>
  );
}

export default CountrySelectionView;