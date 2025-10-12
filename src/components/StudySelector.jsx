// frontend/src/components/StudySelector.jsx
import React, { useState, useEffect, useContext } from 'react';
import { StudyContext } from '../context/StudyContext';

function StudySelector() {
  const [studies, setStudies] = useState([]);
  const { selectedStudyId, setSelectedStudyId, setSelectedStudy } = useContext(StudyContext);

  useEffect(() => {
    const fetchStudies = async () => {
      const response = await fetch('/api/studies');
      const data = await response.json();
      setStudies(data);
    };
    fetchStudies();
  }, []);

  const handleChange = async (e) => {
    const studyId = e.target.value ? parseInt(e.target.value, 10) : null;
    setSelectedStudyId(studyId);
    if (studyId) {
      const response = await fetch(`/api/studies/${studyId}`);
      const data = await response.json();
      setSelectedStudy(data);
    } else {
      setSelectedStudy(null);
    }
  };

  return (
    <div className="study-selector">
      <label htmlFor="study-select">Current Study:</label>
      <select id="study-select" value={selectedStudyId || ''} onChange={handleChange}>
        <option value="">-- Select a Study --</option>
        {studies.map((study) => (
          <option key={study.id} value={study.id}>{study.name}</option>
        ))}
      </select>
    </div>
  );
}

export default StudySelector;
