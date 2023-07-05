import React, { useState, useEffect } from "react";
import "../styles/styles.less";

import ThreeScene from "./ThreeScene.jsx";

// Load helpers.
// import formatNr from './helpers/FormatNr.js';
// import roundNr from './helpers/RoundNr.js';

// const appID = '#app-root-2023-gcrg_debt_globe';

function App() {
  // Data states.
  const [data, setData] = useState({});

  useEffect(() => {
    const data_file = window.location.href.includes("unctad.org")
      ? "https://storage.unctad.org/2023-gcrg_debt_globe/assets/data/UNWorldmap.geojson"
      : "./assets/data/UNWorldmap.geojson";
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

  return (
    <div className="app">
      <ThreeScene geoJSON={data.features || []} />
      <noscript>Your browser does not support JavaScript!</noscript>
    </div>
  );
}

export default App;
