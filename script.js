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
      <div><h3>${incident.title}</h3><p>📍 ${incident.location} · ${incident.reports} reports · ETA ${incident.eta}</p></div>
      <span class="badge ${priorityClass(incident.priority)}">${incident.priority}</span>
      <span>${incident.status}</span>
      <strong>${incident.owner}</strong>
    </article>
  `).join('');
}

[category, locationSelect, reports].forEach((element) => element.addEventListener('input', updateAiPreview));
document.querySelector('#report-demo').addEventListener('click', () => {
  const preview = updateAiPreview();
  formFeedback.textContent = `Gemini preview: ${category.value} at ${locationSelect.value} is ${preview.level} priority with score ${preview.aiScore}/100.`;
});
document.querySelector('#upload-demo').addEventListener('click', () => { formFeedback.textContent = 'Demo upload attached: transformer-rain-d2.jpg'; });
document.querySelector('#gps-demo').addEventListener('click', () => { formFeedback.textContent = 'Demo GPS shared: VIT Chennai campus coordinates locked to selected location.'; });
document.querySelectorAll('.map-controls button[data-filter]').forEach((button) => {
  button.addEventListener('click', () => {
    document.querySelectorAll('.map-controls button[data-filter]').forEach((control) => control.classList.remove('active'));
    button.classList.add('active');
    routeLine.classList.remove('visible');
    renderMap(button.dataset.filter);
  });
});
document.querySelector('#safe-route-button').addEventListener('click', () => showIncident(incidents[0]));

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
