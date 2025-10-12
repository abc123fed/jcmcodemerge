// frontend/src/components/ResultsDisplay.jsx
import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function ResultsDisplay({ data }) {
  if (!data || !data.country_breakdown) return null;

  return (
    <div className="results-container">
      <h3>Scenario Results</h3>
      <h4>
        Overall Timeline to Last Patient Enrolled:
        <strong> {data.overall_timeline} months</strong>
      </h4>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={data.country_breakdown}
          margin={{ top: 20, right: 30, left: 20, bottom: 5 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis label={{ value: 'Months', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          <Bar dataKey="approval_time" stackId="timeline" name="Approval" fill="#6B46C1" />
          <Bar dataKey="activation_time" stackId="timeline" name="Site Activation" fill="#4299E1" />
          <Bar dataKey="enrollment_time" stackId="timeline" name="Enrollment" fill="#48BB78" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}

export default ResultsDisplay;
