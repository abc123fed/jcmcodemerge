
// frontend/src/components/ComparisonView.jsx
import React, { useContext } from 'react';
import { StudyContext } from '../context/StudyContext.jsx';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';

function ComparisonView({ scenarios, comparisonData, deleteScenario, onSelectScenario }) {
  const { selectedStudy } = useContext(StudyContext);

  if (!scenarios || scenarios.length === 0) {
    return <div className="placeholder" style={{padding: '20px'}}>No scenarios saved yet. Click "New Scenario" to create one.</div>;
  }

  const costData = comparisonData.map(s => ({
    name: s.name,
    "Total Cost ($M)": s.total_cost / 1000000,
    "Total Timeline (Months)": s.total_months,
  }));

  const colors = ['#8884d8', '#82ca9d', '#ffc658', '#ff7300', '#387908'];

  return (
    <div className="comparison-container">
      <div className="scenario-list">
        <h4>Saved Scenarios:</h4>
        <table>
          <tbody>
            {scenarios.map(s => (
              <tr key={s.id} className={selectedStudy?.selected_scenario_id === s.id ? 'selected-scenario' : ''}>
                <td>{s.name}</td>
                <td>
                  <button className="select-btn" onClick={() => onSelectScenario(s.id)} disabled={selectedStudy?.selected_scenario_id === s.id}>
                    {selectedStudy?.selected_scenario_id === s.id ? '✓ Selected' : 'Select for Study'}
                  </button>
                </td>
                <td>
                  <button className="remove-btn-text" onClick={() => deleteScenario(s.id)}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h4>Enrollment Curves</h4>
      <ResponsiveContainer width="100%" height={300}>
        <LineChart margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis type="number" dataKey="month" name="Month" domain={[0, 'dataMax']} allowDecimals={false} />
          <YAxis label={{ value: 'Cumulative Patients', angle: -90, position: 'insideLeft' }} />
          <Tooltip />
          <Legend />
          {comparisonData.map((s, index) => (
            <Line key={s.id} type="monotone" data={s.enrollment_curve} dataKey="patients" name={s.name} stroke={colors[index % colors.length]} strokeWidth={2} />
          ))}
        </LineChart>
      </ResponsiveContainer>

      <h4>Cost & Timeline Comparison</h4>
       <ResponsiveContainer width="100%" height={300}>
        <BarChart data={costData}>
          <CartesianGrid strokeDasharray="3 3" />
          <XAxis dataKey="name" />
          <YAxis yAxisId="left" orientation="left" stroke="#8884d8" label={{ value: 'Cost ($M)', angle: -90, position: 'insideLeft' }}/>
          <YAxis yAxisId="right" orientation="right" stroke="#82ca9d" label={{ value: 'Months', angle: -90, position: 'insideRight' }}/>
          <Tooltip formatter={(value, name) => name === 'Total Cost ($M)' ? `$${value.toFixed(2)}M` : `${value.toFixed(1)} mos.`} />
          <Legend />
          <Bar yAxisId="left" dataKey="Total Cost ($M)" fill="#8884d8" />
          <Bar yAxisId="right" dataKey="Total Timeline (Months)" fill="#82ca9d" />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
export default ComparisonView;
