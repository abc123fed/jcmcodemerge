// frontend/src/context/StudyContext.jsx
import React, { createContext, useState } from 'react';

export const StudyContext = createContext();

export const StudyProvider = ({ children }) => {
  const [selectedStudyId, setSelectedStudyId] = useState(null);
  const [selectedStudy, setSelectedStudy] = useState(null);

  // KEY FIX: The 'value' object must contain BOTH the state variables
  // AND the functions that update them.
  const value = {
    selectedStudyId,
    setSelectedStudyId,
    selectedStudy,
    setSelectedStudy
  };

  return (
    <StudyContext.Provider value={value}>
      {children}
    </StudyContext.Provider>
  );
};