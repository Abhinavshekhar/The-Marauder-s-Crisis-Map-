const campusLocations = {
  'Academic Area': ['Academic Block 1', 'Academic Block 2', 'Academic Block 3', 'Central Library', 'Anna Auditorium', 'Convention Centre', 'Labs'],
  'Hostel Area': ["Men's Hostel Block A", "Men's Hostel Block B", "Men's Hostel Block C", "Men's Hostel Block D1", "Men's Hostel Block D2", "Men's Hostel Block E", "Girls' Hostel"],
  'Student Facilities': ['Food Court', 'Cafeteria', 'Gym', 'Sports Complex', 'Cricket Ground', 'Basketball Court', 'Parking Area', 'Bus Bay', 'Main Gate'],
};
const categories = [['🔥', 'Fire'], ['⚡', 'Power Failure'], ['💧', 'Water Leakage/Flooding'], ['🏥', 'Medical Emergency'], ['🚨', 'Security Threat'], ['🌧', 'Heavy Rain/Flood'], ['🌳', 'Fallen Tree'], ['🌐', 'Internet Outage'], ['🚍', 'Transport Issue'], ['🏢', 'Building Damage']];
const incidents = [
  { id: 'VIT-0428', icon: '🔥', title: "Fire alarm near Men's Hostel Block D2", location: "Men's Hostel Block D2", priority: 'Critical', reports: 18, status: 'Team Assigned', owner: 'Security + Warden', eta: '02 min', x: 25, y: 68 },
  { id: 'VIT-0429', icon: '💧', title: 'Water entering E Block ground floor', location: "Men's Hostel Block E", priority: 'High', reports: 11, status: 'Work In Progress', owner: 'Maintenance', eta: '05 min', x: 42, y: 73 },
  { id: 'VIT-0430', icon: '🏥', title: 'Student collapsed near Anna Auditorium', location: 'Anna Auditorium', priority: 'Critical', reports: 6, status: 'Medical Dispatched', owner: 'Medical Team', eta: '03 min', x: 59, y: 34 },
  { id: 'VIT-0431', icon: '⚡', title: 'Power outage affecting hostel corridor', location: "Men's Hostel Block D1", priority: 'Medium', reports: 9, status: 'Awaiting Electrical Team', owner: 'Electrical Team', eta: '08 min', x: 31, y: 64 },
];
const teams = [{ icon: '🚓', x: 78, y: 77 }, { icon: '🛠', x: 37, y: 68 }, { icon: '🚑', x: 61, y: 37 }];
const workflows = ['Student Reports Incident', 'AI Classifies Severity', 'Security/Warden Notified', 'Team Assigned', 'Work In Progress', 'Resolved', 'Incident Archived'];
const features = ['Automatically classify incidents', 'Calculate priority score', 'Predict incident severity', 'Recommend nearest response team', 'Suggest evacuation routes', 'Summarize reports', 'Detect duplicate reports'];
const category = document.querySelector('#category');
const locationSelect = document.querySelector('#location');
const reports = document.querySelector('#reports');
const score = document.querySelector('#score');
const priority = document.querySelector('#priority');
const reportCopy = document.querySelector('#report-copy');

categories.forEach(([emoji, name]) => category.add(new Option(`${emoji} ${name}`, name)));
Object.entries(campusLocations).forEach(([group, places]) => {
  const optgroup = document.createElement('optgroup');
  optgroup.label = group;
  places.forEach((place) => optgroup.append(new Option(place, place)));
  locationSelect.append(optgroup);
});
locationSelect.value = "Men's Hostel Block D2";

function priorityClass(value) { return value.toLowerCase(); }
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
}
[category, locationSelect, reports].forEach((element) => element.addEventListener('input', updateAiPreview));
updateAiPreview();

const map = document.querySelector('#campus-map');
incidents.forEach((item) => map.insertAdjacentHTML('beforeend', `<div class="pin incident-pin ${priorityClass(item.priority)}" style="left:${item.x}%;top:${item.y}%">${item.icon}</div>`));
teams.forEach((team) => map.insertAdjacentHTML('beforeend', `<div class="pin team-pin" style="left:${team.x}%;top:${team.y}%">${team.icon}</div>`));

document.querySelector('#incident-list').innerHTML = incidents.map((incident) => `<article class="incident-card"><div class="incident-icon">${incident.icon}</div><div><h3>${incident.title}</h3><p>📍 ${incident.location} · ${incident.reports} reports · ETA ${incident.eta}</p></div><span class="badge ${priorityClass(incident.priority)}">${incident.priority}</span><span>${incident.status}</span><strong>${incident.owner}</strong></article>`).join('');
document.querySelector('.ai-features').insertAdjacentHTML('beforeend', features.map((feature) => `<div class="feature">✅ ${feature}</div>`).join(''));
document.querySelector('#workflow').innerHTML = workflows.map((step, index) => `<div class="workflow-step"><span>0${index + 1}</span><p>${step}</p></div>`).join('');
