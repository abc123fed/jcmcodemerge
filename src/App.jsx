import React, { useState, useContext, useEffect } from 'react';
import { StudyProvider, StudyContext } from './context/StudyContext';
import StudySelector from './components/StudySelector';
import CountryBaselineChart from './components/CountryBaselineChart';
import CountrySelectionView from './views/CountrySelectionView';
import SiteSelectionView from './views/SiteSelectionView';
import './App.css';

function App() {
  return (
    <StudyProvider>
      <div className="App">
        <header className="App-header">
          <h1>🚀 Clinical Trial Scenario Planner</h1>
          <StudySelector />
        </header>
        <MainContent />
      </div>
    </StudyProvider>
  );
}

function MainContent() {
  const { selectedStudyId, selectedStudy, setSelectedStudy } = useContext(StudyContext);
  const [activeTab, setActiveTab] = useState('country');

  const fetchSelectedStudy = async () => {
    if (!selectedStudyId) return;
    try {
      const response = await fetch(`/api/studies/${selectedStudyId}`);
      const data = await response.json();
      setSelectedStudy(data);
    } catch (error) {
      console.error("Failed to fetch study details:", error);
    }
  };

  useEffect(() => {
    if (!selectedStudy?.selected_scenario_id) {
      setActiveTab('country');
    }
  }, [selectedStudy]);

  if (!selectedStudyId) {
    return <div className="placeholder">Please select a study to begin.</div>;
  }

  return (
    <div>
      <nav className="tabs">
        <button
          className={activeTab === 'country' ? 'active' : ''}
          onClick={() => setActiveTab('country')}>
            1. Country Selection
        </button>
        <button
          className={activeTab === 'site' ? 'active' : ''}
          onClick={() => setActiveTab('site')}
          disabled={!selectedStudy?.selected_scenario_id}>
            2. Site Selection
        </button>
      </nav>
      <main className="main-content">
        {activeTab === 'country' && (
          <section>
            <h2>Country Baseline Analysis</h2>
            <CountryBaselineChart />
          </section>
        )}
       
        {activeTab === 'country' ?
          <CountrySelectionView onStudyUpdate={fetchSelectedStudy} /> :
          <SiteSelectionView />}
      </main>
    </div>
  );
}

export default App;