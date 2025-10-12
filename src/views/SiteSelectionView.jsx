// frontend/src/views/SiteSelectionView.jsx
import React, { useState, useEffect, useContext, useMemo } from 'react';
import { StudyContext } from '../context/StudyContext';

function SiteSelectionView() {
  const { selectedStudy } = useContext(StudyContext);
  const [availableSites, setAvailableSites] = useState([]);
  const [selectedSites, setSelectedSites] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const fetchSites = async () => {
      if (!selectedStudy?.selected_scenario_id) {
        setIsLoading(false);
        return;
      }

      const scenariosResponse = await fetch(`/api/studies/${selectedStudy.id}/scenarios`);
      const allScenarios = await scenariosResponse.json();
      const selectedScenario = allScenarios.find(s => s.id === selectedStudy.selected_scenario_id);

      if (!selectedScenario) return;

      const countryIds = selectedScenario.countries.map(c => c.country_id);

      if (countryIds.length > 0) {
        const params = new URLSearchParams();
        countryIds.forEach(id => params.append('country_ids', id));

        // We need country names, so let's fetch all countries too
        const [sitesRes, countriesRes] = await Promise.all([
            fetch(`/api/sites?${params.toString()}`),
            fetch('/api/countries')
        ]);

        const sitesData = await sitesRes.json();
        const countriesData = await countriesRes.json();

        // Add country name to each site for easy display
        const countryMap = new Map(countriesData.map(c => [c.id, c.name]));
        const sitesWithCountry = sitesData.map(site => ({
            ...site,
            countryName: countryMap.get(site.country_id) || 'Unknown Country'
        }));

        setAvailableSites(sitesWithCountry);
      }
      setIsLoading(false);
    };

    setIsLoading(true);
    fetchSites();
  }, [selectedStudy]);

  // Group sites by country using useMemo for efficiency
  const groupedSites = useMemo(() => {
    return availableSites.reduce((acc, site) => {
      (acc[site.countryName] = acc[site.countryName] || []).push(site);
      return acc;
    }, {});
  }, [availableSites]);

  const handleSelectSite = (site) => {
    if (!selectedSites.find(s => s.id === site.id)) {
      setSelectedSites([...selectedSites, site]);
    }
  };

  const handleRemoveSite = (siteId) => {
    setSelectedSites(selectedSites.filter(s => s.id !== siteId));
  };

  if (isLoading) {
    return <div className="placeholder">Loading sites...</div>;
  }

  if (!selectedStudy?.selected_scenario_id) {
    return <div className="placeholder">No scenario has been selected for this study.</div>;
  }

  return (
    <div className="site-selection-layout">
      <div className="card available-sites-panel">
        <h3>Available Sites</h3>
        <p>Based on the countries in your selected scenario.</p>
        <div className="site-groups-container">
          {Object.entries(groupedSites).map(([countryName, sites]) => (
            <div key={countryName} className="site-group">
              <h4 className="country-header">{countryName}</h4>
              <table className="site-table">
                <thead>
                  <tr>
                    <th>Investigator</th>
                    <th>CRO Status</th>
                    <th>DS Status</th>
                    <th>History</th>
                    <th>Competing</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {sites.map(site => (
                    <tr key={site.id}>
                      <td>{site.investigator_name}</td>
                      <td><span className={`status-badge status-${site.cro_status.toLowerCase()}`}>{site.cro_status}</span></td>
                      <td><span className={`status-badge status-${site.ds_status.toLowerCase()}`}>{site.ds_status}</span></td>
                      <td>{site.historical_trials}</td>
                      <td>{site.competing_trials}</td>
                      <td>
                        <button
                          onClick={() => handleSelectSite(site)}
                          disabled={selectedSites.some(s => s.id === site.id)}
                          className="select-site-btn"
                        >
                          {selectedSites.some(s => s.id === site.id) ? '✓ Added' : '＋ Add'}
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ))}
        </div>
      </div>

      <div className="card selected-sites-panel">
        <h3>Selected Sites for Outreach ({selectedSites.length})</h3>
        {selectedSites.length === 0 ? (
            <p>Select sites from the list on the left.</p>
        ) : (
            <ul>
                {selectedSites.map(site => (
                    <li key={site.id}>
                       <div>
                         <span className="selected-site-investigator">{site.investigator_name}</span>
                         <span className="selected-site-country">{site.countryName}</span>
                       </div>
                        <button onClick={() => handleRemoveSite(site.id)} className="remove-btn">✖</button>
                    </li>
                ))}
            </ul>
        )}
        <button className="outreach-btn" disabled={selectedSites.length === 0}>
          Initiate Site Outreach
        </button>
      </div>
    </div>
  );
}

export default SiteSelectionView;