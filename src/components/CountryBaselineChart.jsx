import React, { useState, useEffect, useContext } from 'react';
import { StudyContext } from '../context/StudyContext';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function CountryBaselineChart() {
  const { selectedStudyId } = useContext(StudyContext);
  const [chartData, setChartData] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  // Add state to manage the number of patients for the baseline calculation
  const [baselinePatients, setBaselinePatients] = useState(3);

  useEffect(() => {
    if (!selectedStudyId) return;

    const fetchData = async () => {
      setIsLoading(true);
      try {
        // Append the number of patients as a query parameter to the API call
        const response = await fetch(`/api/studies/${selectedStudyId}/baseline-data?patients=${baselinePatients}`);
        const data = await response.json();
        setChartData(data);
      } catch (error) {
        console.error("Failed to fetch baseline data:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
    // Re-run this effect whenever the selected study OR the number of baseline patients changes
  }, [selectedStudyId, baselinePatients]);

  if (isLoading) {
    return <div className="card">Loading Baseline Chart...</div>;
  }

  if (chartData.length === 0) {
    return <div className="card">No enrollment data found for this study. Please add rates.</div>;
  }

  return (
    <div className="card">
      <div className="chart-header">
        {/* Make the chart title dynamic */}
        <h3>Baseline Timelines (1 Site, {baselinePatients} Patients)</h3>
        {/* Add an input field for the user to change the number of patients */}
        <div className="baseline-input">
          <label htmlFor="baseline-patients">Patients:</label>
          <input
            id="baseline-patients"
            type="number"
            value={baselinePatients}
            onChange={(e) => setBaselinePatients(Number(e.target.value))}
            min="1"
          />
        </div>
      </div>
      <ResponsiveContainer width="100%" height={400}>
        <BarChart
          data={chartData}
          margin={{ top: 20, right: 30, left: 20, bottom: 80 }}
        >
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis
            dataKey="name"
            angle={-45}
            textAnchor="end"
            interval={0}
            height={100}
          />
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

export default CountryBaselineChart;