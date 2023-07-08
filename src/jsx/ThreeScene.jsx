import React, { useEffect, useRef, useState } from 'react';
import '../styles/styles.less';
import PropTypes from 'prop-types';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
import { scaleLinear } from 'd3';
import drawMapLayer from './helpers/DrawMap.js';
import getCountry from './helpers/getCountry.js';

function ThreeScene({ geoJSON }) {
  // refs
  const wrapperRef = useRef(null);
  const threeRef = useRef(null);
  const canvasRef = useRef(null);

  // settings
  const [height, setHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const radius = (width > height ? height : width) / 2.2;

  // tooltip
  const [tooltipX, setTooltipX] = useState(0);
  const [tooltipY, setTooltipY] = useState(0);
  const [showTooltip, setShowTooltip] = useState(false);
  const [tooltipData, setTooltipData] = useState(null);
  const xScale = scaleLinear().domain([-1, 1]).range([0, width]);
  const yScale = scaleLinear().domain([-1, 1]).range([height, 0]);

  // scene
  const scene = new THREE.Scene();

  // camera
  const camera = new THREE.OrthographicCamera(
    -width / 2,
    width / 2,
    height / 2,
    -height / 2,
    0.1,
    10000
  );
  camera.position.z = 4000;

  // renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
  });
  renderer.setClearColor('red', 0);
  renderer.setSize(width, height);

  // controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;
  controls.autoRotate = true;
  controls.autoRotateSpeed = 1.0;

  // globe sphere
  const sphereGeometry = new THREE.SphereGeometry(radius, 100, 100);
  const image = new THREE.TextureLoader().load('./assets/img/globe3.jpg');
  image.colorSpace = THREE.SRGBColorSpace;

  const sphereMaterial = new THREE.MeshBasicMaterial({
    map: image,
    side: THREE.DoubleSide,
  });

  const sphereMesh = new THREE.Mesh(sphereGeometry, sphereMaterial);
  scene.add(sphereMesh);

  // canvas sphere
  const canvasMaterial = new THREE.MeshBasicMaterial({
    transparent: true,
    opacity: 1,
  });

  const canvasMesh = new THREE.Mesh(sphereGeometry, canvasMaterial);
  scene.add(canvasMesh);

  // update on move
  const animate = () => {
    requestAnimationFrame(animate);
    controls.update();
    renderer.render(scene, camera);
  };

  // handle mouseover
  const RAYCASTER = new THREE.Raycaster();
  const pointer = new THREE.Vector2();

  const onPointerMove = (event) => {
    const rect = renderer.domElement.getBoundingClientRect();

    pointer.x = ((event.clientX - rect.left - 66) / (rect.right - rect.left)) * 2 - 1;
    pointer.y = -((event.clientY - rect.top) / (rect.bottom - rect.top)) * 2 + 1;

    RAYCASTER.setFromCamera(pointer, camera);
    const intersect = RAYCASTER.intersectObjects([canvasMesh])[0];

    if (intersect) {
      controls.autoRotate = false;
      const longScale = scaleLinear().domain([0, 1]).range([-180, 180]);

      const latScale = scaleLinear().domain([0, 1]).range([-90, 90]);

      const pixelX = intersect.uv.x;
      const pixelY = intersect.uv.y;

      const lat = latScale(pixelY);
      const long = longScale(pixelX);
      const country = getCountry(lat, long, geoJSON);

      // const onClick = () => {
      //   window.location = 'https://unctad.org/world-of-debt/debt-at-a-glance/';
      // };
      // threeRef.current.addEventListener('click', onClick, { once: true });

      if (country && (tooltipData ? country !== tooltipData.id : true)) {
        canvasMaterial.map = drawMapLayer(
          canvasRef.current,
          geoJSON,
          country.id
        );

        setTooltipX(xScale((event.clientX / width) * 2 - 1));
        setTooltipY(yScale(-(event.clientY / height) * 2 + 1));
        setShowTooltip(true);
        setTooltipData(country);
      } else {
        canvasMaterial.map = drawMapLayer(canvasRef.current, geoJSON);
        setShowTooltip(false);
      }
    } else {
      controls.autoRotate = true;
      canvasMaterial.map = drawMapLayer(canvasRef.current, geoJSON);
    }
  };

  useEffect(() => {
    setHeight(wrapperRef.current.clientHeight);
    setWidth(wrapperRef.current.clientWidth);
    threeRef.current.innerHTML = '';
    threeRef.current.appendChild(renderer.domElement);

    if (geoJSON) {
      canvasMaterial.map = drawMapLayer(canvasRef.current, geoJSON);

      threeRef.current.addEventListener('mousemove', onPointerMove);
    }

    animate();
  }, [height, geoJSON]);

  return (
    <div className="wrapper" ref={wrapperRef}>
      <div className="threeCanvas" ref={threeRef} />
      <canvas
        className="mapCanvas"
        ref={canvasRef}
        width={2048}
        height={1024}
        style={{ width: '100%', height: '100%' }}
      />
      {showTooltip && (
        <div
          className="tooltip"
          style={{ left: tooltipX + 3, top: tooltipY + 3 }}
        >
          {tooltipData.id_display}
        </div>
      )}
    </div>
  );
}

ThreeScene.propTypes = {
  geoJSON: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
};

export default ThreeScene;
