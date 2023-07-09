import React, { useState, useEffect } from 'react';
import '../styles/styles.less';

import ThreeScene from './ThreeScene.jsx';

// Load helpers.

// const appID = '#app-root-2023-gcrg_debt_globe';

function App() {
  // Data states.
  const [data, setData] = useState({});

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
        .then((body) => setData(JSON.parse(body)));
    } catch (error) {
      console.error(error);
    }
  }, []);

  // const [idData, setIdData] = useState({});
  // useEffect(() => {
  //   const data_file = window.location.href.includes('unctad.org')
  //     ? 'https://storage.unctad.org/2023-gcrg_debt_globe/assets/data/UNWorldmap.geojson'
  //     : './assets/data/id_key.csv';
  //   try {
  //     fetch(data_file)
  //       .then((response) => {
  //         if (!response.ok) {
  //           throw Error(response.statusText);
  //         }
  //         return response.text();
  //       })
  //       .then((body) => setIdData(CSVtoJSON(body)));
  //   } catch (error) {
  //     console.error(error);
  //   }
  // }, []);

  // if (data && idData && data.features) {
  //   console.log(idData.find((g) => g.id === 'GB'));
  //   const newmap = data.features.map((d) => {
  //     const name = d.properties.name_en;
  //     const info = idData.find((i) => i.id_display === name || i.new === name);
  //     const id = info ? info.id : 'none';
  //     if (!info) {
  //       console.log(name);
  //     }
  //     return {
  //       geometry: d.geometry,
  //       properties: { id_display: d.properties.name_en, id },
  //       type: 'Feature',
  //     };
  //   });

  //   const newfilter = newmap.filter((d) => d.properties.id !== 'none');
  //   console.log(newfilter);
  // }

  return (
    <div className="app">
      {data && <ThreeScene geoJSON={data.features || []} />}
      <noscript>Your browser does not support JavaScript!</noscript>
    </div>
  );
}

export default App;
