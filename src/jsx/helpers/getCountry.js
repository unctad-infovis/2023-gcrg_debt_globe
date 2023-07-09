import pointInPoly from './pointInPoly.js';

function getCountry(lat, long, geoJSON) {
  const coords = { lat, lng: long };
  let feature;
  for (let i = 0; i < geoJSON.length; i++) {
    feature = geoJSON[i];
    for (let j = 0; j < feature.geometry.coordinates.length; j++) {
      if (pointInPoly(coords, feature.geometry.coordinates[j][0])) {
        return {
          id: feature.properties.id,
          id_display: feature.properties.id_display,
          feature,
        };
      }
    }
  }
  return null;
}

export default getCountry;

// function getCountry(lat, long, geoJSON) {
//   const coords = { lat, lng: long };
//   let feature;
//   for (let i = 0; i < geoJSON.length; i++) {
//     feature = geoJSON[i];

//     if (feature.geometry.type === 'Polygon') {
//       if (pointInPoly(coords, feature.geometry.coordinates[0])) {
//         return {
//           id: feature.properties.id,
//         };
//       }
//     } else {
//       for (let j = 0; j < feature.geometry.coordinates.length; j++) {
//         if (pointInPoly(coords, feature.geometry.coordinates[j][0])) {
//           return {
//             id: feature.properties.id,
//             id_display: feature.properties.id_display,
//           };
//         }
//       }
//     }
//   }
//   return null;
// }
