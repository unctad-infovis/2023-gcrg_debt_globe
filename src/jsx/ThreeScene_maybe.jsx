import React, { useEffect, useRef, useState } from 'react';
import '../styles/styles.less';
import PropTypes from 'prop-types';
import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls';
// import { scaleLinear } from 'd3';
import drawMapLayer from './helpers/DrawMap.js';
// import getCountry from './helpers/getCountry.js';

function ThreeScene({ geoJSON }) {
  // refs
  const wrapperRef = useRef(null);
  const threeRef = useRef(null);
  const canvasRef = useRef(null);

  // settings
  const [height, setHeight] = useState(0);
  const [width, setWidth] = useState(0);
  const radius = (width > height ? height : width) / 2.2;
  const pixelRatio = window.devicePixelRatio || 1;

  // scene
  const scene = new THREE.Scene();

  // camera
  const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 10000);
  camera.position.z = 800;

  // renderer
  const renderer = new THREE.WebGLRenderer({
    antialias: true,
  });
  renderer.setClearColor('red', 1);
  renderer.setSize(width, height);
  //   renderer.setPixelRatio(pixelRatio);

  // controls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.enableZoom = false;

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
    renderer.render(scene, camera);
  };

  useEffect(() => {
    setHeight(wrapperRef.current.clientHeight);
    setWidth(wrapperRef.current.clientWidth);
    threeRef.current.innerHTML = '';
    threeRef.current.appendChild(renderer.domElement);

    if (geoJSON) {
      canvasMaterial.map = drawMapLayer(
        canvasRef.current,
        pixelRatio,
        geoJSON,
        height,
        width,
        radius
      );
    }

    animate();
  }, [height, geoJSON]);

  return (
    <div className="wrapper" ref={wrapperRef}>
      <div className="threeCanvas" ref={threeRef} />
      <canvas
        className="mapCanvas"
        ref={canvasRef}
        width={width * pixelRatio}
        height={height * pixelRatio}
        style={{ width: '100%', height: '100%' }}
      />
    </div>
  );
}

ThreeScene.propTypes = {
  geoJSON: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
};

export default ThreeScene;
