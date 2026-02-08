/* ================= STICKY FOOTER ANIMATIONS ================= */
/* Includes Three.js 3D model and GSAP scroll animations */

import * as THREE from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";

const initFooterAnimations = () => {
    const footerContainer = document.querySelector(".footer-container");
    const container = document.getElementById("footer-canvas");
    
    if (!footerContainer || !container) return;

    // --- Mouse Tracking ---
    const mouse = { x: 0, y: 0 };
    window.addEventListener("mousemove", (e) => {
        mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
        mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
    });

    // --- Three.js Scene Setup ---
    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(
        50,
        container.offsetWidth / container.offsetHeight,
        0.1,
        1000
    );
    camera.position.set(0, 0, 1.5);

    const renderer = new THREE.WebGLRenderer({
        alpha: true,
        antialias: true,
    });
    renderer.setSize(container.offsetWidth, container.offsetHeight);
    renderer.setPixelRatio(window.devicePixelRatio);
    container.appendChild(renderer.domElement);

    // Add lighting
    const directionalLight = new THREE.DirectionalLight(0xffffff, 5);
    directionalLight.position.set(1, 1, 0);
    scene.add(directionalLight);

    const ambientLight = new THREE.AmbientLight(0xffffff, 0.5);
    scene.add(ambientLight);

    // Model tracking variables
    let model = null;
    let modelBaseRotationX = 0.5;
    let modelBaseZ = -1;

    // Load 3D Model
    const loader = new GLTFLoader();
    loader.load("./model.glb", (gltf) => {
        model = gltf.scene;

        const box = new THREE.Box3().setFromObject(model);
        const center = box.getCenter(new THREE.Vector3());
        const size = box.getSize(new THREE.Vector3());

        model.position.sub(center);
        model.position.y = 0;
        model.position.z = -1;
        model.rotation.x = 0.5;

        const maxDim = Math.max(size.x, size.y, size.z);
        const scale = 1 / maxDim;
        model.scale.setScalar(scale);

        scene.add(model);
    }, undefined, (error) => {
        console.log("3D model failed to load:", error);
    });

    // Animation Loop
    function animate() {
        requestAnimationFrame(animate);

        if (model) {
            const targetRotationY = mouse.x * 0.3;
            const targetRotationX = -mouse.y * 0.2 + modelBaseRotationX;

            model.rotation.y += (targetRotationY - model.rotation.y) * 0.05;
            model.rotation.x += (targetRotationX - model.rotation.x) * 0.05;
            model.position.z += (modelBaseZ - model.position.z) * 0.05;
        }

        renderer.render(scene, camera);
    }

    animate();

    // Resize Handler
    window.addEventListener("resize", () => {
        if (camera && renderer && container) {
            camera.aspect = container.offsetWidth / container.offsetHeight;
            camera.updateProjectionMatrix();
            renderer.setSize(container.offsetWidth, container.offsetHeight);
        }
    });

    // --- Scroll Animation for 3D Model ---
    ScrollTrigger.create({
        trigger: "footer",
        start: "top bottom",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
            const progress = self.progress;
            // Update 3D model position based on scroll
            modelBaseZ = -1 * (1 - progress);
            modelBaseRotationX = 0.5 * (1 - progress);
        },
    });
};

// Initialize when DOM is ready
if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initFooterAnimations);
} else {
    initFooterAnimations();
}
