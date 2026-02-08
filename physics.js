/* ================= MATTER.JS PHYSICS ANIMATION ================= */

// Physics Configuration
const physicsConfig = {
  gravity: { x: 0, y: 1 },
  restitution: 0.5,
  friction: 0.15,
  frictionAir: 0.02,
  density: 0.002,
  wallThickness: 200,
  mouseStiffness: 0.2,
};

let physicsEngine,
  physicsRunner,
  physicsMouseConstraint,
  physicsBodies = [],
  physicsTopWall = null,
  physicsInitialized = false;

// Helper to keep values in bounds
function clampValue(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

// Initialize Physics
function initPhysicsSection(container) {
  if (physicsInitialized) return;
  physicsInitialized = true;

  // Create engine
  physicsEngine = Matter.Engine.create();
  physicsEngine.gravity = physicsConfig.gravity;

  const containerRect = container.getBoundingClientRect();
  const wallThickness = physicsConfig.wallThickness;

  // Create Static Walls (Bottom, Left, Right)
  const walls = [
    // Bottom
    Matter.Bodies.rectangle(
      containerRect.width / 2,
      containerRect.height + wallThickness / 2,
      containerRect.width + wallThickness * 2,
      wallThickness,
      { isStatic: true, label: 'bottomWall' }
    ),
    // Left
    Matter.Bodies.rectangle(
      -wallThickness / 2,
      containerRect.height / 2,
      wallThickness,
      containerRect.height + wallThickness * 2,
      { isStatic: true, label: 'leftWall' }
    ),
    // Right
    Matter.Bodies.rectangle(
      containerRect.width + wallThickness / 2,
      containerRect.height / 2,
      wallThickness,
      containerRect.height + wallThickness * 2,
      { isStatic: true, label: 'rightWall' }
    ),
  ];

  Matter.World.add(physicsEngine.world, walls);

  // Convert DOM elements to Physics Bodies
  const objects = container.querySelectorAll(".object");
  objects.forEach((obj, index) => {
    const objRect = obj.getBoundingClientRect();

    const startX = Math.random() * (containerRect.width - objRect.width) + objRect.width / 2;
    const startY = -300 - index * 120;
    const startRotation = (Math.random() - 0.5) * Math.PI * 0.3;

    const body = Matter.Bodies.rectangle(
      startX,
      startY,
      objRect.width,
      objRect.height,
      {
        restitution: physicsConfig.restitution,
        friction: physicsConfig.friction,
        frictionAir: physicsConfig.frictionAir,
        density: physicsConfig.density,
        chamfer: { radius: Math.min(objRect.height / 2, 20) },
        label: 'object-' + index
      }
    );

    Matter.Body.setAngle(body, startRotation);

    physicsBodies.push({
      body: body,
      element: obj,
      width: objRect.width,
      height: objRect.height,
    });

    Matter.World.add(physicsEngine.world, body);
  });

  // Add Top Wall after 3 seconds to seal the container
  setTimeout(() => {
    physicsTopWall = Matter.Bodies.rectangle(
      containerRect.width / 2,
      -wallThickness / 2,
      containerRect.width + wallThickness * 2,
      wallThickness,
      { isStatic: true, label: 'topWall' }
    );
    Matter.World.add(physicsEngine.world, physicsTopWall);
  }, 3000);

  // --- Mouse Interaction ---
  // Create mouse on the entire document for better detection
  const mouse = Matter.Mouse.create(document.body);
  
  // Remove scroll listeners to prevent interference
  mouse.element.removeEventListener("mousewheel", mouse.mousewheel);
  mouse.element.removeEventListener("DOMMouseScroll", mouse.mousewheel);

  // Create mouse constraint
  physicsMouseConstraint = Matter.MouseConstraint.create(physicsEngine, {
    mouse: mouse,
    constraint: {
      stiffness: 0.2,
      damping: 0.1,
      render: { visible: false },
    },
  });

  // Disable right-click context menu
  container.oncontextmenu = () => false;

  // Custom mouse position handler
  function updateMousePosition(e) {
    const rect = container.getBoundingClientRect();
    const mouseX = (e.clientX || (e.touches && e.touches[0].clientX)) - rect.left;
    const mouseY = (e.clientY || (e.touches && e.touches[0].clientY)) - rect.top;
    
    // Only update if mouse is within the container
    if (mouseX >= 0 && mouseX <= rect.width && mouseY >= 0 && mouseY <= rect.height) {
      mouse.position.x = mouseX;
      mouse.position.y = mouseY;
    }
  }

  // Attach mouse movement listeners to document
  document.addEventListener('mousemove', updateMousePosition, { passive: true });
  document.addEventListener('touchmove', (e) => {
    if (e.touches.length === 1) {
      updateMousePosition(e);
    }
  }, { passive: true });

  Matter.World.add(physicsEngine.world, physicsMouseConstraint);

  // Start the physics runner
  physicsRunner = Matter.Runner.create();
  Matter.Runner.run(physicsRunner, physicsEngine);

  // --- Sync Loop (Physics to DOM) ---
  function updatePhysicsPositions() {
    const currentContainerRect = container.getBoundingClientRect();
    
    physicsBodies.forEach(({ body, element, width, height }) => {
      const x = body.position.x - width / 2;
      const y = body.position.y - height / 2;

      element.style.left = x + "px";
      element.style.top = y + "px";
      element.style.transform = `rotate(${body.angle}rad)`;
    });

    requestAnimationFrame(updatePhysicsPositions);
  }

  updatePhysicsPositions();
  
  console.log('Physics initialized! Objects:', physicsBodies.length);
}

// Initialize on scroll trigger
function initPhysicsScrollTrigger() {
  const physicsSection = document.querySelector(".physics-footer");
  
  if (physicsSection && typeof ScrollTrigger !== 'undefined') {
    ScrollTrigger.create({
      trigger: physicsSection,
      start: "top bottom",
      once: true,
      onEnter: () => {
        const container = physicsSection.querySelector(".object-container");
        if (container && !physicsInitialized) {
          initPhysicsSection(container);
        }
      },
    });
  } else if (physicsSection) {
    // Fallback: init when section is in view without ScrollTrigger
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && !physicsInitialized) {
          const container = physicsSection.querySelector(".object-container");
          if (container) {
            initPhysicsSection(container);
          }
          observer.disconnect();
        }
      });
    }, { threshold: 0.1 });
    
    observer.observe(physicsSection);
  }
}

// Initialize when DOM is ready
document.addEventListener("DOMContentLoaded", () => {
  // Small delay to ensure other scripts are loaded
  setTimeout(initPhysicsScrollTrigger, 200);
});
