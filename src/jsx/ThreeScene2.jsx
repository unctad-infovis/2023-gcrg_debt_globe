import React, { useRef, useEffect, useState } from "react";
import "../styles/styles.less";
import PropTypes from "prop-types";

import * as THREE from "three";
import { OrbitControls } from "three/examples/jsm/controls/OrbitControls";
import { geoEquirectangular, geoPath, scaleLinear } from "d3";
// geoEquirectangular,

// https://communities.sas.com/t5/SAS-Communities-Library/Combining-the-Power-of-D3-with-Three-js-to-Create-a-3D/ta-p/569501
// https://gist.github.com/dongli/e9291c411cd7ed409e71bcd14d681952
function ThreeScene({ geoJSON }) {
  console.log(geoJSON);

  const ref = useRef(null);
  const canvas = useRef(null);

  const pixelRatio = window.devicePixelRatio || 1;
  const WIDTH = 1024;
  const HEIGHT = 512;
  const RADIUS = 250;
  const BACKGROUND_COLOR = "white";

  const [tooltipX] = useState(0);

  const xScale = scaleLinear().domain([-1, 1]).range([0, WIDTH]);

  // const yScale = d3
  //   .scaleLinear()
  //   .domain([-1, 1])
  //   .range([height, 0]);

  useEffect(() => {
    // const TIP_ID = null;
    // const PRESERVE = false;

    ref.current.innerHTML = "";
    // create projection object.

    const projection = geoEquirectangular().scale(163).translate([545, 256]);

    function drawMapLayer(country) {
      const mapContext = canvas.current.getContext("2d");
      mapContext.imageSmoothingEnabled = false;
      const mapPath = geoPath().projection(projection).context(mapContext);

      geoJSON.forEach((d) => {
        mapContext.lineWidth = 1;
        mapContext.strokeStyle = country ? "red" : "white";
        mapContext.beginPath();
        mapPath(d);
        mapContext.stroke();

        // if (country === d.properties.name_en) {
        //   console.log(country);
        //   mapContext.fillStyle = '#fff'; // XXX the color of the hover
        //   mapContext.beginPath();
        //   mapPath(d);
        //   mapContext.fill();
        // }
      });

      mapContext.scale(devicePixelRatio, devicePixelRatio);

      const texture = new THREE.Texture(mapContext.canvas);
      texture.needsUpdate = true;
      mapContext.canvas.remove();
      return texture;
    }

    const scene = new THREE.Scene();
    const camera = new THREE.OrthographicCamera(
      -WIDTH / 2,
      WIDTH / 2,
      HEIGHT / 2,
      -HEIGHT / 2,
      0.1,
      10000
    );
    camera.position.z = 500;
    // Create renderer object.
    const renderer = new THREE.WebGLRenderer({
      antialias: true,
    });
    renderer.setClearColor(BACKGROUND_COLOR, 1);
    renderer.setSize(WIDTH, HEIGHT);
    document.body.appendChild(renderer.domElement);
    ref.current.appendChild(renderer.domElement);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.enableZoom = false;
    // controls.autoRotate = true;
    // controls.autoRotateSpeed = 1.0;

    const light = new THREE.HemisphereLight("#fff", "#666", 1.5);
    light.position.set(0, 500, 0);
    scene.add(light);
    // Create sphere.
    const sphere = new THREE.SphereGeometry(RADIUS, 100, 100);

    const loader = new THREE.TextureLoader();
    const image = loader.load("./assets/img/globe3.jpg");
    image.colorSpace = THREE.SRGBColorSpace;

    const sphereMaterial = new THREE.MeshBasicMaterial({
      map: image,
      side: THREE.DoubleSide,
    });

    const sphereMesh = new THREE.Mesh(sphere, sphereMaterial);
    scene.add(sphereMesh);

    const canvasMaterial = new THREE.MeshBasicMaterial({
      map: drawMapLayer(),
      transparent: true,
      opacity: 1,
    });

    const canvasMesh = new THREE.Mesh(sphere, canvasMaterial);
    scene.add(canvasMesh);

    /// ////hovering

    function pointInPoly(point, poly) {
      let toggle = false;
      for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
        if (
          poly[i][1] > point.lat !== poly[j][1] > point.lat &&
          point.lng <
            poly[i][0] +
              ((poly[j][0] - poly[i][0]) * (point.lat - poly[i][1])) /
                (poly[j][1] - poly[i][1])
        ) {
          toggle = !toggle;
        }
      }
      return toggle;
    }

    function getCountry(lat, long) {
      const coords = { lat, lng: long };
      let feature;
      for (let i = 0; i < geoJSON.length; i++) {
        feature = geoJSON[i];

        if (feature.geometry.type === "Polygon") {
          if (pointInPoly(coords, feature.geometry.coordinates[0])) {
            return {
              name: feature.properties.name_en,
            };
          }
        } else {
          for (let j = 0; j < feature.geometry.coordinates.length; j++) {
            if (pointInPoly(coords, feature.geometry.coordinates[j][0])) {
              return {
                name: feature.properties.name_en,
              };
            }
          }
        }
      }
      return null;
    }

    const RAYCASTER = new THREE.Raycaster();
    const pointer = new THREE.Vector2();

    function onPointerMove(event) {
      const rect = renderer.domElement.getBoundingClientRect();

      pointer.x =
        ((event.clientX - rect.left) / (rect.right - rect.left)) * 2 - 1;
      pointer.y =
        -((event.clientY - rect.top) / (rect.bottom - rect.top)) * 2 + 1;

      RAYCASTER.setFromCamera(pointer, camera);
      const intersect = RAYCASTER.intersectObjects([canvasMesh])[0];

      if (intersect) {
        const longScale = scaleLinear().domain([0, 1]).range([-180, 180]);

        const latScale = scaleLinear().domain([0, 1]).range([-90, 90]);

        const pixelX = intersect.uv.x;
        const pixelY = intersect.uv.y;

        const lat = latScale(pixelY);
        const long = longScale(pixelX);
        const country = getCountry(lat, long);

        canvasMaterial.map = drawMapLayer(country ? country.name : null);

        // setTooltipX(xScale((event.clientX / WIDTH) * 2 - 1));
      }
    }
    window.addEventListener("pointermove", onPointerMove);

    function animate() {
      requestAnimationFrame(animate);
      controls.update();
      renderer.render(scene, camera);
    }
    animate();
  }, [geoJSON, HEIGHT, WIDTH, pixelRatio, xScale]);

  return (
    <>
      <div className="tooltip" style={{ left: tooltipX }}>
        Test
      </div>
      <div ref={ref} width={WIDTH} height={HEIGHT}>
        <canvas
          ref={canvas}
          width={WIDTH * pixelRatio}
          height={HEIGHT * pixelRatio}
          style={{ width: "100%", height: "100%" }}
        />
      </div>
    </>
  );
}

ThreeScene.propTypes = {
  geoJSON: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
};

export default ThreeScene;
