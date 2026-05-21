// Initialize Icons
lucide.createIcons();

// --- NAVIGATION ---
const navItems = document.querySelectorAll('.nav-item');
const viewSections = document.querySelectorAll('.view-section');

let surveillanceMapInitialized = false;
let droneMapInitialized = false;
let identityMapInitialized = false;

navItems.forEach(item => {
  item.addEventListener('click', () => {
    // Remove active from all nav
    navItems.forEach(n => n.classList.remove('active'));
    item.classList.add('active');

    // Hide all sections
    viewSections.forEach(v => v.classList.remove('active'));

    // Show target section
    const targetId = `view-${item.dataset.target}`;
    const targetSection = document.getElementById(targetId);
    if(targetSection) {
      targetSection.classList.add('active');
      
      // Re-trigger specific animations and initializations
      if(item.dataset.target === 'tactical' && !tacticalChartInitialized) {
        initTacticalChart();
        tacticalChartInitialized = true;
      }
      if(item.dataset.target === 'identity') {
        if(!identityChartInitialized) {
          initIdentityChart();
          identityChartInitialized = true;
        }
        if(!identityMapInitialized) {
          initIdentityMap();
          identityMapInitialized = true;
        } else {
          identityMap.invalidateSize();
        }
      }
      if(item.dataset.target === 'surveillance') {
        if(!surveillanceMapInitialized) {
          initSurveillanceMap();
          surveillanceMapInitialized = true;
        } else {
          survMap.invalidateSize();
        }
      }
      if(item.dataset.target === 'drone') {
        if(!droneMapInitialized) {
          initDroneMap();
          droneMapInitialized = true;
        } else {
          droneMap.invalidateSize();
        }
      }
    }
  });
});

// --- CLOCK & DATE ---
function updateTime() {
  const now = new Date();
  document.getElementById('current-time').textContent = now.toLocaleTimeString('en-GB', { hour12: false });
  document.getElementById('current-date').textContent = now.toISOString().split('T')[0].replace(/-/g, '.');
}
setInterval(updateTime, 1000);
updateTime();

// --- 3D GLOBE (Three.js) ---
function initGlobe() {
  const container = document.getElementById('globe-container');
  if(!container) return;

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(45, container.clientWidth / container.clientHeight, 0.1, 1000);
  const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
  
  renderer.setSize(container.clientWidth, container.clientHeight);
  container.appendChild(renderer.domElement);

  // Globe Wireframe
  const geometry = new THREE.SphereGeometry(5, 32, 32);
  const material = new THREE.MeshBasicMaterial({ 
    color: 0x00f0ff, 
    wireframe: true,
    transparent: true,
    opacity: 0.15
  });
  const globe = new THREE.Mesh(geometry, material);
  scene.add(globe);

  // Inner solid globe
  const innerMat = new THREE.MeshBasicMaterial({ color: 0x0a192f, transparent: true, opacity: 0.8 });
  const innerGlobe = new THREE.Mesh(new THREE.SphereGeometry(4.9, 32, 32), innerMat);
  scene.add(innerGlobe);

  // Add random points (threats)
  const particlesGeom = new THREE.BufferGeometry();
  const particleCount = 150;
  const posArray = new Float32Array(particleCount * 3);
  
  for(let i=0; i < particleCount * 3; i++) {
    posArray[i] = (Math.random() - 0.5) * 12;
  }
  
  particlesGeom.setAttribute('position', new THREE.BufferAttribute(posArray, 3));
  const particleMat = new THREE.PointsMaterial({
    size: 0.08,
    color: 0xff003c,
    transparent: true,
    blending: THREE.AdditiveBlending
  });
  
  const particlesMesh = new THREE.Points(particlesGeom, particleMat);
  scene.add(particlesMesh);

  camera.position.z = 14;

  // Animation Loop
  function animate() {
    requestAnimationFrame(animate);
    globe.rotation.y += 0.002;
    globe.rotation.x += 0.001;
    innerGlobe.rotation.y += 0.002;
    innerGlobe.rotation.x += 0.001;
    particlesMesh.rotation.y -= 0.001;
    particlesMesh.rotation.x += 0.0005;
    renderer.render(scene, camera);
  }
  
  animate();

  // Resize handler
  window.addEventListener('resize', () => {
    if(container.clientWidth > 0) {
      camera.aspect = container.clientWidth / container.clientHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(container.clientWidth, container.clientHeight);
    }
  });
}
setTimeout(initGlobe, 500);

// --- MOCK DATA GENERATION ---

// Activity Feed
const alertFeedHigh = document.getElementById('alert-feed-high');
const alertFeedNormal = document.getElementById('alert-feed-normal');

const highRiskTypes = ['WEAPON SUSPECTED', 'AGGRESSIVE POSTURE', 'UNAUTHORIZED ACCESS', 'FACIAL MISMATCH'];
const normalRiskTypes = ['ANOMALOUS MOVEMENT', 'DRONE SIGNAL LOST', 'ENVIRONMENTAL HAZARD', 'PERIMETER LOITERING'];
const locations = ['Sector 7', 'Checkpoint Alpha', 'Industrial Zone', 'Central Plaza', 'Grid 4B', 'Perimeter Fence'];

function addActivityLog() {
  const isHighRisk = Math.random() > 0.5;
  const targetFeed = isHighRisk ? alertFeedHigh : alertFeedNormal;
  if(!targetFeed) return;

  const types = isHighRisk ? highRiskTypes : normalRiskTypes;
  const type = types[Math.floor(Math.random() * types.length)];
  const loc = locations[Math.floor(Math.random() * locations.length)];
  const threatLevel = isHighRisk ? (Math.floor(Math.random() * 25) + 75) : (Math.floor(Math.random() * 40) + 10);
  
  const el = document.createElement('div');
  el.className = `p-2 rounded border flex items-center gap-3 text-xs font-mono animate-[fadeIn_0.3s_ease-out] ${isHighRisk ? 'bg-alert/10 border-alert text-alert shadow-[0_0_10px_rgba(255,0,60,0.2)]' : 'bg-black/40 border-gray-800 text-gray-300'}`;
  
  el.innerHTML = `
    <i data-lucide="${isHighRisk ? 'alert-triangle' : 'info'}" class="w-4 h-4 shrink-0"></i>
    <div class="flex-1">
      <div class="font-bold flex justify-between">
        <span>${type}</span>
        <span class="${isHighRisk ? 'text-alert font-bold' : 'text-neon'}">THREAT: ${threatLevel}%</span>
      </div>
      <div class="text-[10px] opacity-70">LOC: ${loc}</div>
      <div class="text-[8px] uppercase tracking-wider mt-1 ${isHighRisk ? 'text-alert font-bold' : 'text-gray-500'}">
        ${isHighRisk ? 'Visual Algorithm Confirmed' : 'Standard Sensor Read'}
      </div>
    </div>
    <div class="text-[10px] opacity-50">${new Date().toLocaleTimeString('en-GB', {hour12:false})}</div>
  `;
  
  targetFeed.prepend(el);
  lucide.createIcons({ root: el });
  
  if(targetFeed.children.length > 5) {
    targetFeed.removeChild(targetFeed.lastChild);
  }
}
setInterval(addActivityLog, 2500);
addActivityLog();

// Surveillance Grid Cards
const cameraGrid = document.getElementById('camera-grid');
const imagePool = [
  'https://images.unsplash.com/photo-1551808525-51a94da548ce?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1478147427282-58a87a120781?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1575825313936-e63d33010f36?auto=format&fit=crop&q=80&w=600',
  'https://images.unsplash.com/photo-1494059980473-813e73ee784b?auto=format&fit=crop&q=80&w=600'
];

const cameraData = Array.from({length: 8}, (_, i) => ({
  id: `CAM-${1000 + i}`,
  threat: Math.floor(Math.random() * 40) + (Math.random() > 0.7 ? 50 : 0),
  image: imagePool[i % imagePool.length]
}));

if(cameraGrid) {
  cameraData.forEach((cam) => {
    const isAlert = cam.threat > 70;
    const isLiveCam1000 = cam.id === 'CAM-1000';
    const card = document.createElement('div');
    card.className = `glass-panel rounded-lg border ${isAlert ? 'border-alert shadow-[0_0_15px_rgba(255,0,60,0.3)]' : 'border-neon/30'} p-2 flex flex-col gap-2 cam-frame group`;
    
    card.innerHTML = `
      <div class="flex justify-between items-center px-1">
        <span class="text-xs font-mono font-bold ${isAlert ? 'text-alert' : 'text-neon'}">${cam.id} ${isLiveCam1000 ? '<span class="text-alert animate-pulse ml-1">(LIVE LOCAL FEED)</span>' : ''}</span>
        <span class="text-[10px] bg-black/50 px-1.5 py-0.5 rounded border border-gray-700">${cam.threat}% THREAT</span>
      </div>
      <div class="relative h-32 bg-black rounded overflow-hidden">
        ${isLiveCam1000 ? 
          `<video id="webcam-feed" autoplay playsinline muted class="absolute inset-0 w-full h-full object-cover saturate-0 ${isAlert ? 'hue-rotate-[320deg]' : 'hue-rotate-[180deg]'} mix-blend-screen opacity-80 group-hover:opacity-100 transition"></video>` : 
          `<div class="absolute inset-0 bg-[url('${cam.image}')] bg-cover bg-center opacity-40 group-hover:opacity-60 transition saturate-0 ${isAlert ? 'hue-rotate-[320deg]' : 'hue-rotate-[180deg]'} mix-blend-screen"></div>`
        }
        <div class="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB4bWxucz0iaHR0cDovL3d3dy53My5vcmcvMjAwMC9zdmciIHdpZHRoPSI0IiBoZWlnaHQ9IjQiPjxyZWN0IHdpZHRoPSI0IiBoZWlnaHQ9IjQiIGZpbGw9InJnYmEoMCwgMCwgMCwgMC4zKSIvPjwvc3ZnPg==')] pointer-events-none mix-blend-overlay"></div>
        
        ${isAlert ? `
          <div class="absolute top-2 right-2 w-16 h-16 border border-alert bounding-box">
             <div class="absolute -top-4 left-0 text-[8px] bg-alert text-white px-1 font-bold whitespace-nowrap">ANOMALY DETECTED</div>
          </div>
        ` : ''}
        
        <div class="absolute bottom-1 right-2 text-[8px] font-mono text-white/50">LIVE // SEC-7</div>
      </div>
      <div class="flex justify-between items-center text-[10px] font-mono px-1">
        <span class="text-gray-400">FPS: 60 | 4K</span>
        <span class="${isAlert ? 'text-alert animate-pulse' : 'text-tactical'}">● REC</span>
      </div>
    `;
    cameraGrid.appendChild(card);
  });

  // Connect local webcam feed to CAM-1000
  const webcamEl = document.getElementById('webcam-feed');
  if(webcamEl && navigator.mediaDevices && navigator.mediaDevices.getUserMedia) {
    navigator.mediaDevices.getUserMedia({ video: true })
      .then(stream => {
        window.localWebcamStream = stream;
        webcamEl.srcObject = stream;
      })
      .catch(err => {
        console.error("Local webcam access denied or unavailable", err);
      });
  }
}

// Tactical Logs
const tacticalLogs = document.getElementById('tactical-logs');
const logMessages = [
  "Subject movement pattern matches previous anomaly.",
  "Potential coordinated activity detected in Sector 4.",
  "Drone surveillance recommended for grid coordinates 34.2, -118.4.",
  "Facial recognition confidence dropped below threshold. Retrying...",
  "Radio frequency interference detected nearby.",
  "Deploying automated response protocol Alpha.",
  "Thermal signature detected in restricted zone."
];

function addTacticalLog() {
  if(!tacticalLogs || !document.getElementById('view-tactical').classList.contains('active')) return;
  const msg = logMessages[Math.floor(Math.random() * logMessages.length)];
  const el = document.createElement('div');
  el.className = 'border-l-2 border-neon pl-2 text-gray-300';
  el.innerHTML = `<span class="text-tactical">[${new Date().toLocaleTimeString('en-GB', {hour12:false})}]</span> <span class="typing-cursor">${msg}</span>`;
  tacticalLogs.appendChild(el);
  tacticalLogs.scrollTop = tacticalLogs.scrollHeight;
  
  setTimeout(() => {
    const cursor = el.querySelector('.typing-cursor');
    if(cursor) {
      cursor.classList.remove('typing-cursor');
      cursor.classList.add('opacity-80');
    }
  }, 2000);
}
setInterval(addTacticalLog, 2500);

// --- LEAFLET MAPS (NIGERIA) ---
let survMap;
let droneMap;
let identityMap;
let droneMarker;
const nigeriaBounds = [[4.2, 2.6], [13.9, 14.6]];
const nigeriaCenter = [9.0820, 8.6753]; // Central Nigeria

// Custom Cyber Marker Icon
const cyberIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="width: 12px; height: 12px; background: #00f0ff; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 10px #00f0ff;"></div>`,
  iconSize: [12, 12],
  iconAnchor: [6, 6]
});

const droneIcon = L.divIcon({
  className: 'custom-div-icon',
  html: `<div style="width: 16px; height: 16px; background: #00ff66; border: 2px solid #fff; border-radius: 50%; box-shadow: 0 0 15px #00ff66; display: flex; align-items: center; justify-content: center;"><div style="width: 4px; height: 4px; background: #fff; border-radius: 50%; animation: ping 1s infinite;"></div></div>`,
  iconSize: [16, 16],
  iconAnchor: [8, 8]
});

function initSurveillanceMap() {
  survMap = L.map('surveillance-map', {
    zoomControl: false,
    attributionControl: false
  }).setView(nigeriaCenter, 6);

  // CartoDB Dark Matter tile layer for futuristic look
  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(survMap);

  // Add random camera nodes across Nigeria
  for(let i=0; i<15; i++) {
    const lat = 4.5 + Math.random() * 9;
    const lng = 3.0 + Math.random() * 10;
    L.marker([lat, lng], {icon: cyberIcon}).addTo(survMap);
  }

  // Specific marker for CAM-1000
  const cam1000Marker = L.marker([6.5244, 3.3792], {icon: droneIcon}).addTo(survMap)
    .bindTooltip("CAM-1000", {permanent: true, direction: 'top', className: 'bg-black text-alert border-alert text-[10px] font-mono font-bold'});

  cam1000Marker.on('click', () => {
    // Navigate to tactical view
    const tacticalBtn = document.querySelector('.nav-item[data-target="tactical"]');
    if(tacticalBtn) tacticalBtn.click();
    
    // Show the live feed container
    const feedContainer = document.getElementById('tactical-live-feed-container');
    if(feedContainer) feedContainer.classList.remove('hidden');
    
    // Attach stream to the tactical video
    const tacticalVideo = document.getElementById('tactical-webcam-feed');
    if(tacticalVideo && window.localWebcamStream) {
       tacticalVideo.srcObject = window.localWebcamStream;
    }
  });
}

function initDroneMap() {
  droneMap = L.map('drone-map', {
    zoomControl: false,
    attributionControl: false
  }).setView(nigeriaCenter, 6);

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(droneMap);

  droneMarker = L.marker([9.0579, 7.4951], {icon: droneIcon}).addTo(droneMap); // Default Abuja
}

function initIdentityMap() {
  const mapEl = document.getElementById('identity-map');
  if(!mapEl) return;
  
  identityMap = L.map('identity-map', {
    zoomControl: false,
    attributionControl: false
  }).setView([6.6018, 3.3515], 11); // Focused on Ikeja/Lagos area

  L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
    subdomains: 'abcd',
    maxZoom: 20
  }).addTo(identityMap);

  // Locations: Residence, Central Station, Industrial Zone, Checkpoint
  const locations = [
    [6.6018, 3.3515], // Ikeja
    [6.5818, 3.3615], // Central
    [6.5518, 3.3815], // Industrial
    [6.5218, 3.4015]  // Checkpoint
  ];

  // Draw Path
  L.polyline(locations, {color: '#00f0ff', weight: 2, dashArray: '5, 5'}).addTo(identityMap);

  // Add markers
  locations.forEach((loc) => {
    L.marker(loc, {icon: cyberIcon}).addTo(identityMap);
  });
  
  // Highlight current location (pulsing)
  L.marker(locations[3], {icon: droneIcon}).addTo(identityMap);
}

// Drone Deployment Logic
const btnDeploy = document.getElementById('btn-deploy-drone');
const deployInput = document.getElementById('drone-location-input');
const deployStatus = document.getElementById('drone-routing-status');
const speedDisplay = document.getElementById('drone-speed-display');

if(btnDeploy) {
  btnDeploy.addEventListener('click', () => {
    const loc = deployInput.value.trim();
    if(!loc) return;
    
    deployStatus.textContent = 'STATUS: CALCULATING ROUTE...';
    deployStatus.classList.replace('text-gray-500', 'text-neon');
    
    setTimeout(() => {
      // Simulate finding coordinates for postal code / city within Nigeria
      const targetLat = 4.5 + Math.random() * 9;
      const targetLng = 3.0 + Math.random() * 10;
      
      deployStatus.textContent = `STATUS: ROUTED TO [${targetLat.toFixed(4)}, ${targetLng.toFixed(4)}]. DEPLOYING...`;
      speedDisplay.textContent = '684 kph';
      
      droneMap.flyTo([targetLat, targetLng], 8, { duration: 3 });
      
      // Animate Marker Movement
      let startPos = droneMarker.getLatLng();
      let steps = 60;
      let step = 0;
      
      let moveInterval = setInterval(() => {
        step++;
        let currentLat = startPos.lat + ((targetLat - startPos.lat) * (step/steps));
        let currentLng = startPos.lng + ((targetLng - startPos.lng) * (step/steps));
        droneMarker.setLatLng([currentLat, currentLng]);
        
        if(step >= steps) {
          clearInterval(moveInterval);
          deployStatus.textContent = 'STATUS: ON SITE. SURVEILLANCE ACTIVE.';
          deployStatus.classList.replace('text-neon', 'text-tactical');
          speedDisplay.textContent = '0 kph (HOVERING)';
          addTacticalLog(`Drone deployed to ${loc} [${targetLat.toFixed(2)}, ${targetLng.toFixed(2)}]`);
        }
      }, 50); // 3 seconds total

    }, 800);
  });
}

// --- CHARTS (Chart.js) ---
let tacticalChartInitialized = false;
let identityChartInitialized = false;

Chart.defaults.color = '#888';
Chart.defaults.font.family = "'Mono', monospace";

function initTacticalChart() {
  const ctx = document.getElementById('tactical-chart-1');
  if(!ctx) return;
  new Chart(ctx, {
    type: 'line',
    data: {
      labels: ['00:00', '04:00', '08:00', '12:00', '16:00', '20:00', 'NOW'],
      datasets: [{
        label: 'Threat Escalation Probability',
        data: [20, 35, 30, 65, 55, 80, 74],
        borderColor: '#ff003c',
        backgroundColor: 'rgba(255, 0, 60, 0.1)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointBackgroundColor: '#ff003c',
        pointBorderColor: '#fff',
        pointRadius: 4,
        pointHoverRadius: 6
      },
      {
        label: 'Security Patrol Coverage',
        data: [80, 75, 90, 85, 70, 60, 65],
        borderColor: '#00f0ff',
        backgroundColor: 'rgba(0, 240, 255, 0.05)',
        borderWidth: 2,
        tension: 0.4,
        fill: true,
        pointRadius: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { position: 'top', labels: { boxWidth: 10, font: { size: 10 } } }
      },
      scales: {
        y: { grid: { color: 'rgba(255, 255, 255, 0.05)' }, max: 100 },
        x: { grid: { color: 'rgba(255, 255, 255, 0.05)' } }
      }
    }
  });
}

function initIdentityChart() {
  const ctx = document.getElementById('identity-chart');
  if(!ctx) return;
  new Chart(ctx, {
    type: 'radar',
    data: {
      labels: ['Violence', 'Evasion', 'Cyber', 'Contraband', 'Coordination', 'Anomaly'],
      datasets: [{
        label: 'Risk Profile',
        data: [85, 92, 40, 60, 75, 88],
        backgroundColor: 'rgba(255, 0, 60, 0.2)',
        borderColor: '#ff003c',
        pointBackgroundColor: '#ff003c',
        pointBorderColor: '#fff',
        pointHoverBackgroundColor: '#fff',
        pointHoverBorderColor: '#ff003c'
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: {
        r: {
          angleLines: { color: 'rgba(255, 255, 255, 0.1)' },
          grid: { color: 'rgba(255, 255, 255, 0.1)' },
          pointLabels: { color: '#00f0ff', font: { size: 10, family: 'Mono' } },
          ticks: { display: false, max: 100 }
        }
      },
      plugins: { legend: { display: false } }
    }
  });
}

// --- CHATBOT (Sentinel Core) ---
const chatWidget = document.getElementById('chat-widget');
const chatHeader = document.getElementById('chat-header');
const chatBody = document.getElementById('chat-body');
const chatInput = document.getElementById('chat-input');
const chatSend = document.getElementById('chat-send');
const chatMessages = document.getElementById('chat-messages');

let chatOpen = false;

chatHeader.addEventListener('click', () => {
  chatOpen = !chatOpen;
  if(chatOpen) {
    chatBody.style.height = '320px';
    chatHeader.querySelector('i[data-lucide="chevron-down"]').style.transform = 'rotate(0deg)';
  } else {
    chatBody.style.height = '0px';
    chatHeader.querySelector('i[data-lucide="chevron-down"]').style.transform = 'rotate(180deg)';
  }
});

// Set initial state correctly
chatHeader.querySelector('i[data-lucide="chevron-down"]').style.transform = 'rotate(180deg)';

const fallbackResponses = [
  "Processing request... Visual data stream analysis complete. No matches found in primary database.",
  "Cross-referencing NIN records. Match confidence is low. Requesting drone confirmation.",
  "Warning: Encrypted comms detected in the vicinity. Analyzing signal origin.",
  "System scan nominal. All perimeter sensors operational."
];

function addChatMessage(text, isUser = false) {
  const el = document.createElement('div');
  el.className = `p-2 rounded w-[85%] ${isUser ? 'bg-black/50 border border-gray-700 ml-auto' : 'bg-navy/40 border border-neon/30'}`;
  
  if(isUser) {
    el.innerHTML = `
      <span class="text-gray-400 block mb-1 text-[10px] text-right">CMDR. O. WALKER:</span>
      ${text}
    `;
  } else {
    el.innerHTML = `
      <span class="text-neon block mb-1 text-[10px]">SYSTEM:</span>
      <span class="typing-cursor">${text}</span>
    `;
    setTimeout(() => {
      const cursor = el.querySelector('.typing-cursor');
      if(cursor) cursor.classList.remove('typing-cursor');
    }, 1500);
  }
  
  chatMessages.appendChild(el);
  chatMessages.scrollTop = chatMessages.scrollHeight;
}

function generateSmartResponse(query) {
  const lowerQuery = query.toLowerCase();
  
  if(lowerQuery.includes("unidentified") && lowerQuery.includes("sector 4")) {
    return "Analyzing... 3 unidentified individuals detected near Sector 4 in the last 6 hours. Correlating movement patterns with known threat signatures. Suggesting deployment of Drone Alpha for thermal verification.";
  }
  if(lowerQuery.includes("probability") && lowerQuery.includes("breach")) {
    return "Analyzing perimeter integrity... Probability of breach at Sector 4 is currently 88% due to abnormal crowd behavior and degraded access control logs. Recommending immediate lockdown of adjoining gates.";
  }
  if(lowerQuery.includes("status") || lowerQuery.includes("report")) {
    return "Global Threat Level is ELEVATED. Active surveillance across 1,042 nodes. 3 emergency incidents currently under review. Tactical units are on standby.";
  }
  if(lowerQuery.includes("drone") && lowerQuery.includes("deploy")) {
    return "Drone deployment protocol initiated. Awaiting specific coordinate routing via Drone Command Center.";
  }
  if(lowerQuery.includes("identity") || lowerQuery.includes("profile")) {
    return "Retrieving behavioral profile for targeted individual. High anomaly score detected: Unusual schedule deviation. Suggesting interception.";
  }

  return fallbackResponses[Math.floor(Math.random() * fallbackResponses.length)];
}

function handleChat() {
  const text = chatInput.value.trim();
  if(!text) return;
  
  addChatMessage(text, true);
  chatInput.value = '';
  
  // Simulate processing delay for AI
  setTimeout(() => {
    const response = generateSmartResponse(text);
    addChatMessage(response, false);
  }, 1200);
}

chatSend.addEventListener('click', handleChat);
chatInput.addEventListener('keypress', (e) => {
  if(e.key === 'Enter') handleChat();
});

// GSAP Initial Animations
gsap.from("aside", { x: -50, opacity: 0, duration: 1, ease: "power3.out" });
gsap.from("header", { y: -50, opacity: 0, duration: 1, delay: 0.2, ease: "power3.out" });
gsap.from(".view-section.active", { opacity: 0, scale: 0.98, duration: 1, delay: 0.4, ease: "power2.out" });
