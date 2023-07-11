import React, { useState, useEffect } from 'react';
import '../styles/styles.less';

import ThreeScene from './ThreeScene.jsx';

function App() {
  // Data states.
  const [data, setData] = useState(null);

  useEffect(() => {
    const data_file = window.location.href.includes('unctad.org')
      ? 'https://storage.unctad.org/2023-gcrg_debt_globe/assets/data/Map.geojson'
      : './assets/data/Map.geojson';
    try {
      fetch(data_file)
        .then((response) => {
          if (!response.ok) {
            throw Error(response.statusText);
          }
          return response.text();
        })
        .then((body) => setData(JSON.parse(body).features));
    } catch (error) {
      console.error(error);
    }
  }, []);

  return (
    <div className="app">
      {data && <ThreeScene geoJSON={data || []} />}
      <noscript>Your browser does not support JavaScript!</noscript>
    </div>
  );
}

export default App;
