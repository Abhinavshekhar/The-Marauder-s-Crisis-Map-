const campusLocations = {
  'Academic Area': ['Academic Block 1', 'Academic Block 2', 'Academic Block 3', 'Central Library', 'Anna Auditorium', 'Convention Centre', 'Labs'],
  'Hostel Area': ["Men's Hostel Block A", "Men's Hostel Block B", "Men's Hostel Block C", "Men's Hostel Block D1", "Men's Hostel Block D2", "Men's Hostel Block E", "Girls' Hostel"],
  'Student Facilities': ['Food Court', 'Cafeteria', 'Gym', 'Sports Complex', 'Cricket Ground', 'Basketball Court', 'Parking Area', 'Bus Bay', 'Main Gate'],
};

const categories = [
  ['🔥', 'Fire'], ['⚡', 'Power Failure'], ['💧', 'Water Leakage/Flooding'], ['🏥', 'Medical Emergency'], ['🚨', 'Security Threat'],
  ['🌧', 'Heavy Rain/Flood'], ['🌳', 'Fallen Tree'], ['🌐', 'Internet Outage'], ['🚍', 'Transport Issue'], ['🏢', 'Building Damage'],
];

const incidents = [
  { id: 'VIT-0428', icon: '🔥', title: "Fire alarm near Men's Hostel Block D2", location: "Men's Hostel Block D2", priority: 'Critical', reports: 18, status: 'Team Assigned', owner: 'Security + Warden', eta: '02 min', route: 'Avoid D2 Service Lane. Move students through Hostel Road northbound to Sports Complex Assembly B.', x: 25, y: 68 },
  { id: 'VIT-0429', icon: '💧', title: 'Water entering E Block ground floor', location: "Men's Hostel Block E", priority: 'High', reports: 11, status: 'Work In Progress', owner: 'Maintenance', eta: '05 min', route: 'Use upper corridor exits and move toward Basketball Court Assembly A.', x: 42, y: 73 },
  { id: 'VIT-0430', icon: '🏥', title: 'Student collapsed near Anna Auditorium', location: 'Anna Auditorium', priority: 'Critical', reports: 6, status: 'Medical Dispatched', owner: 'Medical Team', eta: '03 min', route: 'Keep auditorium approach clear for ambulance access from Main Gate.', x: 59, y: 34 },
  { id: 'VIT-0431', icon: '⚡', title: 'Power outage affecting hostel corridor', location: "Men's Hostel Block D1", priority: 'Medium', reports: 9, status: 'Awaiting Electrical Team', owner: 'Electrical Team', eta: '08 min', route: 'Use lit stairwell exits and avoid transformer-side pathways.', x: 31, y: 64 },
];

const teams = [
  { icon: '🚓', name: 'Security Team Alpha', location: 'Main Gate', status: 'Available', x: 78, y: 77 },
  { icon: '🛠', name: 'Maintenance Unit 2', location: 'Hostel Road', status: 'En route', x: 37, y: 68 },
  { icon: '🚑', name: 'Medical Response', location: 'Anna Auditorium', status: 'On scene', x: 61, y: 37 },
];

const workflows = ['Student Reports Incident', 'AI Classifies Severity', 'Security/Warden Notified', 'Team Assigned', 'Work In Progress', 'Resolved', 'Incident Archived'];
const features = ['Automatically classify incidents', 'Calculate priority score', 'Predict incident severity', 'Recommend nearest response team', 'Suggest evacuation routes', 'Summarize reports', 'Detect duplicate reports'];

const category = document.querySelector('#category');
const locationSelect = document.querySelector('#location');
const reports = document.querySelector('#reports');
const score = document.querySelector('#score');
const priority = document.querySelector('#priority');
const reportCopy = document.querySelector('#report-copy');
const formFeedback = document.querySelector('#form-feedback');
const map = document.querySelector('#campus-map');
const mapDetail = document.querySelector('#map-detail');
const routeLine = document.querySelector('#route-line');
const loginForm = document.querySelector('#login-form');
const loginStatus = document.querySelector('#login-status');
const mediaUpload = document.querySelector('#media-upload');
const mediaPreview = document.querySelector('#media-preview');
const gpsButton = document.querySelector('#gps-button');
const gpsOutput = document.querySelector('#gps-output');
const submitReport = document.querySelector('#submit-report');
const description = document.querySelector('#description');
let currentUser = JSON.parse(localStorage.getItem('marauderUser') || 'null');
let selectedFiles = [];
let currentGps = null;

category.innerHTML = '';
categories.forEach(([emoji, name]) => category.add(new Option(`${emoji} ${name}`, name)));
locationSelect.innerHTML = '';
Object.entries(campusLocations).forEach(([group, places]) => {
  const optgroup = document.createElement('optgroup');
  optgroup.label = group;
  places.forEach((place) => optgroup.append(new Option(place, place)));
  locationSelect.append(optgroup);
});
locationSelect.value = "Men's Hostel Block D2";

function priorityClass(value) {
  return value.toLowerCase();
}

function categoryIcon(name) {
  const match = categories.find(([, label]) => label === name);
  return match ? match[0] : '📍';
}

function syncLoginStatus() {
  if (!currentUser) {
    loginStatus.textContent = 'Not logged in yet.';
    return;
  }
  loginStatus.textContent = `Logged in as ${currentUser.email} · ${currentUser.role}`;
}

function mapPointFromLocation(locationName) {
  const knownPoints = {
    'Anna Auditorium': [59, 34],
    "Men's Hostel Block D2": [25, 68],
    "Men's Hostel Block E": [42, 73],
    "Men's Hostel Block D1": [31, 64],
    'Food Court': [68, 63],
    'Main Gate': [78, 77],
    'Central Library': [63, 24],
    'Sports Complex': [73, 66],
  };
  return knownPoints[locationName] || [48 + Math.random() * 12, 42 + Math.random() * 18];
}

function updateAiPreview() {
  const criticalTypes = ['Fire', 'Medical Emergency', 'Security Threat', 'Heavy Rain/Flood'];
  const base = criticalTypes.includes(category.value) ? 72 : 46;
  const crowdBonus = locationSelect.value.includes('Hostel') || locationSelect.value.includes('Food Court') ? 14 : 8;
  const aiScore = Math.min(99, base + crowdBonus + Math.floor(Number(reports.value) * 1.2));
  const level = aiScore > 84 ? 'Critical' : aiScore > 64 ? 'High' : aiScore > 44 ? 'Medium' : 'Low';

  score.className = `score ${priorityClass(level)}`;
  score.innerHTML = `${aiScore}<span>/100</span>`;
  priority.textContent = level;
  reportCopy.textContent = `${reports.value} matching student reports detected · Duplicate reports are merged into one incident thread.`;
  return { aiScore, level };
}

function showIncident(incident) {
  document.querySelectorAll('.incident-pin').forEach((pin) => pin.classList.toggle('selected', pin.dataset.id === incident.id));
  mapDetail.innerHTML = `
    <h3>${incident.icon} ${incident.title}</h3>
    <p><strong>Location:</strong> ${incident.location}</p>
    <p><strong>Priority:</strong> <span class="${priorityClass(incident.priority)}">${incident.priority}</span></p>
    <p><strong>Status:</strong> ${incident.status}</p>
    <p><strong>Assigned:</strong> ${incident.owner} · ETA ${incident.eta}</p>
    <p><strong>AI route:</strong> ${incident.route}</p>
    ${incident.gps ? `<p><strong>GPS:</strong> ${incident.gps.latitude.toFixed(5)}, ${incident.gps.longitude.toFixed(5)}</p>` : ''}
    ${incident.media?.length ? `<p><strong>Media:</strong> ${incident.media.map((file) => file.name).join(', ')}</p>` : ''}
  `;
  routeLine.textContent = `Safe passage: ${incident.route}`;
  routeLine.classList.add('visible');
}

function renderMap(filter = 'All') {
  document.querySelectorAll('.incident-pin,.team-pin').forEach((pin) => pin.remove());
  incidents
    .filter((incident) => filter === 'All' || incident.priority === filter)
    .forEach((item) => {
      const pin = document.createElement('button');
      pin.type = 'button';
      pin.className = `pin incident-pin ${priorityClass(item.priority)}`;
      pin.style.left = `${item.x}%`;
      pin.style.top = `${item.y}%`;
      pin.dataset.id = item.id;
      pin.textContent = item.icon;
      pin.setAttribute('aria-label', `${item.title}, ${item.priority}`);
      pin.addEventListener('click', () => showIncident(item));
      map.append(pin);
    });

  teams.forEach((team) => {
    const pin = document.createElement('button');
    pin.type = 'button';
    pin.className = 'pin team-pin';
    pin.style.left = `${team.x}%`;
    pin.style.top = `${team.y}%`;
    pin.textContent = team.icon;
    pin.title = `${team.name} · ${team.location} · ${team.status}`;
    pin.addEventListener('click', () => {
      mapDetail.innerHTML = `<h3>${team.icon} ${team.name}</h3><p><strong>Location:</strong> ${team.location}</p><p><strong>Status:</strong> ${team.status}</p>`;
    });
    map.append(pin);
  });
}

function renderIncidentList() {
  document.querySelector('#incident-list').innerHTML = incidents.map((incident) => `
    <article class="incident-card">
      <div class="incident-icon">${incident.icon}</div>
      <div><h3>${incident.title}</h3><p>📍 ${incident.location} · ${incident.reports} reports · ETA ${incident.eta}${incident.gps ? ` · GPS ${incident.gps.latitude.toFixed(4)}, ${incident.gps.longitude.toFixed(4)}` : ''}${incident.media?.length ? ` · ${incident.media.length} media file(s)` : ''}</p></div>
      <span class="badge ${priorityClass(incident.priority)}">${incident.priority}</span>
      <span>${incident.status}</span>
      <strong>${incident.owner}</strong>
    </article>
  `).join('');
}

[category, locationSelect, reports].forEach((element) => element.addEventListener('input', updateAiPreview));
loginForm.addEventListener('submit', (event) => {
  event.preventDefault();
  currentUser = {
    email: document.querySelector('#login-email').value.trim(),
    role: document.querySelector('#login-role').value,
    loginAt: new Date().toISOString(),
  };
  localStorage.setItem('marauderUser', JSON.stringify(currentUser));
  syncLoginStatus();
  formFeedback.textContent = `${currentUser.role} login confirmed. You can now submit incident reports from this browser.`;
});
mediaUpload.addEventListener('change', () => {
  selectedFiles = Array.from(mediaUpload.files || []);
  if (!selectedFiles.length) {
    mediaPreview.innerHTML = '';
    formFeedback.textContent = 'No media selected.';
    return;
  }
  mediaPreview.innerHTML = selectedFiles.map((file) => {
    const url = URL.createObjectURL(file);
    const isVideo = file.type.startsWith('video/');
    const preview = isVideo ? `<video src="${url}" controls></video>` : `<img src="${url}" alt="${file.name}" />`;
    return `<figure>${preview}<figcaption>${file.name}</figcaption></figure>`;
  }).join('');
  formFeedback.textContent = `${selectedFiles.length} media file(s) attached from your device.`;
});
gpsButton.addEventListener('click', () => {
  if (!navigator.geolocation) {
    gpsOutput.textContent = 'GPS is not supported by this browser.';
    return;
  }
  gpsOutput.textContent = 'Requesting live GPS permission...';
  navigator.geolocation.getCurrentPosition((position) => {
    currentGps = {
      latitude: position.coords.latitude,
      longitude: position.coords.longitude,
      accuracy: position.coords.accuracy,
      capturedAt: new Date().toISOString(),
    };
    gpsOutput.textContent = `GPS captured: ${currentGps.latitude.toFixed(6)}, ${currentGps.longitude.toFixed(6)} · accuracy ${Math.round(currentGps.accuracy)}m`;
  }, (error) => {
    gpsOutput.textContent = `GPS permission failed: ${error.message}`;
  }, { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 });
});
submitReport.addEventListener('click', () => {
  if (!currentUser) {
    formFeedback.textContent = 'Please login before submitting an incident report.';
    document.querySelector('#login').scrollIntoView({ behavior: 'smooth' });
    return;
  }
  const preview = updateAiPreview();
  const [x, y] = mapPointFromLocation(locationSelect.value);
  const newIncident = {
    id: `VIT-${Date.now().toString().slice(-5)}`,
    icon: categoryIcon(category.value),
    title: `${category.value} reported at ${locationSelect.value}`,
    location: locationSelect.value,
    priority: preview.level,
    reports: Number(reports.value),
    status: 'New Report Submitted',
    owner: currentUser.role === 'Student' ? 'Awaiting Warden/Security Assignment' : currentUser.role,
    eta: 'Pending',
    route: 'AI recommends using marked safe corridors and avoiding blocked danger zones until responders confirm access.',
    media: selectedFiles.map((file) => ({ name: file.name, type: file.type, size: file.size })),
    gps: currentGps,
    reporter: currentUser.email,
    description: description.value.trim(),
    x,
    y,
  };
  incidents.unshift(newIncident);
  renderMap();
  renderIncidentList();
  showIncident(newIncident);
  formFeedback.textContent = `${newIncident.id} submitted with ${selectedFiles.length} media file(s)${currentGps ? ' and live GPS' : ''}.`;
  document.querySelector('#map').scrollIntoView({ behavior: 'smooth' });
});
document.querySelectorAll('.map-controls button[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.map-controls button[data-filter]').forEach((control) => control.classList.remove('active'));
    button.classList.add('active');
    routeLine.classList.remove('visible');
    renderMap(button.dataset.filter);
  });
});
document.querySelector('#safe-route-button').addEventListener('click', () => showIncident(incidents[0]));

syncLoginStatus();
updateAiPreview();
renderMap();
renderIncidentList();
const aiFeaturesSection = document.querySelector('#ai-features');
if (!aiFeaturesSection.querySelector('.feature')) {
  aiFeaturesSection.insertAdjacentHTML('beforeend', features.map((feature) => `<div class="feature">✅ ${feature}</div>`).join(''));
}
const workflowSection = document.querySelector('#workflow');
if (!workflowSection.querySelector('.workflow-step')) {
  workflowSection.innerHTML = workflows.map((step, index) => `<div class="workflow-step"><span>0${index + 1}</span><p>${step}</p></div>`).join('');
}
showIncident(incidents[0]);
