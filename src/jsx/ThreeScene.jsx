import React, { useRef, useEffect } from 'react';
import '../styles/styles.less';
// import PropTypes from 'prop-types';

import * as THREE from 'three';
// import { geoEquirectangular, geoPath } from 'd3';

function ThreeScene() {
  const ref = useRef(null);
  //   const canvas = useRef(null);

  useEffect(() => {
    const width = 1000;
    const height = 600;
    // const radius = 800;

    // scene
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x02040f);

    // camera
    const camera = new THREE.PerspectiveCamera(75, width / height, 0.1, 1000);
    camera.position.z = 5;

    // renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true });
    renderer.setSize(width, height);
    renderer.setPixelRatio(devicePixelRatio);
    ref.current.appendChild(renderer.domElement);

    // sphere
    /// /image
    const loader = new THREE.TextureLoader();
    const image = loader.load('./assets/images/globe.png');
    image.colorSpace = THREE.SRGBColorSpace;

    const earthImgMaterial = new THREE.MeshBasicMaterial({
      map: image,
      side: THREE.DoubleSide,
    });

    /// / geometry
    const sphereGeometry = new THREE.SphereGeometry(2.8, 64, 64);

    /// / create sphere
    const sphere = new THREE.Mesh(sphereGeometry, earthImgMaterial);
    scene.add(sphere);

    // create country map
    // const countryTexture = () => {
    //   const context = canvas.current.getContext('2d');

    //   const projection = geoEquirectangular().translate([1024, 512]).scale(326);

    //   const path = geoPath().projection(projection).context(context);

    //   geoJSON.forEach((d) => {
    //     context.strokeStyle = '#fff'; // XXX the color of the hover
    //     context.beginPath();
    //     path(d);
    //     context.stroke();
    //   });

    //   const texture = new THREE.Texture(context.canvas);

    //   texture.needsUpdate = true;
    //   context.canvas.remove();

    //   return texture;
    // };

    // country material
    // const canvasMaterial = new THREE.MeshBasicMaterial({
    //   map: countryTexture(), // pass the country to draw to the function. Initially, we want it blank
    //   transparent: true,
    //   opacity: 1,
    // });

    // const canvasMesh = new THREE.Mesh(sphereGeometry, canvasMaterial);

    // scene.add(canvasMesh);

    function animate() {
      requestAnimationFrame(animate);
      renderer.render(scene, camera);
      sphere.rotation.y += 0.001;
    }
    animate();
  }, []);

  return (
    <div ref={ref}>
      {/* <canvas ref={canvas} style={{ width: 2048, height: 1024 }} /> */}
    </div>
  );
}

// ThreeScene.propTypes = {
//   geoJSON: PropTypes.arrayOf(PropTypes.shape({})).isRequired,
// };

export default ThreeScene;
