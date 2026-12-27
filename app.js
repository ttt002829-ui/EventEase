const events = [
  { id: 1, title: 'Алматы Jazz Night', date: '31 Желтоқсан, 2026', time: '19:30', location: 'Almaty Arena', category: 'Музыка', description: 'Түнгі қаладағы лайв джаз кеші және жергілікті әртістердің ерекше қойылымы.', image: 'https://images.unsplash.com/photo-1514525253161-7a46d19cd819?auto=format&fit=crop&w=1200&q=80' },
  { id: 2, title: 'Tech Design Forum', date: '8 Қаңтар, 2027', time: '10:00', location: 'Aqtobe Hub', category: 'Технология', description: 'Дизайн, өнім және жасанды интеллект туралы практикалық кездесулер мен панельдік талқылау.', image: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=1200&q=80' },
  { id: 3, title: 'Urban Art Walk', date: '16 Қаңтар, 2027', time: '14:00', location: 'Art District', category: 'Өнер', description: 'Қаланың ең жарқын көшелері, галереялары және жас суретшілерінің жұмыстары бойынша серуен.', image: 'https://images.unsplash.com/photo-1545987796-200677ee1011?auto=format&fit=crop&w=1200&q=80' }
];

const registrations = JSON.parse(localStorage.getItem('eventEaseRegistrations') || '[]');
let activeEventId = null;

function escapeHtml(value) {
  const element = document.createElement('span');
  element.textContent = value;
  return element.innerHTML;
}

function saveSession(name) {
  localStorage.setItem('eventEaseSession', name);
  document.getElementById('sessionName').textContent = name ? `Сәлем, ${name}` : '';
}

function renderEvents() {
  document.getElementById('eventGrid').innerHTML = events.map(event => `
    <article class="event-card" tabindex="0" data-event-id="${event.id}" aria-label="${escapeHtml(event.title)}">
      <div class="event-image" style="background-image:url('${event.image}')"></div>
      <div class="event-body">
        <span class="event-date">${event.date} · ${event.time}</span>
        <h2>${escapeHtml(event.title)}</h2>
        <p>${escapeHtml(event.category)} · ${escapeHtml(event.location)}</p>
      </div>
    </article>`).join('');
  document.querySelectorAll('.event-card').forEach(card => {
    const open = () => navigate('event', card.dataset.eventId);
    card.addEventListener('click', open);
    card.addEventListener('keydown', event => { if (event.key === 'Enter') open(); });
  });
}

function renderDetail(id) {
  const event = events.find(item => item.id === Number(id));
  if (!event) return navigate('events');
  activeEventId = event.id;
  document.getElementById('eventDetail').innerHTML = `
    <div class="detail-image" style="background-image:url('${event.image}')"></div>
    <div class="detail-copy">
      <p class="eyebrow">${escapeHtml(event.category)}</p>
      <h2>${escapeHtml(event.title)}</h2>
      <p>${escapeHtml(event.description)}</p>
      <div class="detail-meta">
        <div><strong>Күні және уақыты</strong>${event.date}, ${event.time}</div>
        <div><strong>Орны</strong>${escapeHtml(event.location)}</div>
      </div>
      <button class="primary" id="detailRegister">Осы іс-шараға тіркелу</button>
    </div>`;
  document.getElementById('detailRegister').addEventListener('click', () => navigate('register'));
}

function renderRegistrationOptions() {
  const select = document.getElementById('eventSelect');
  select.innerHTML = '<option value="">Іс-шараны таңдаңыз</option>' + events.map(event => `<option value="${event.id}">${escapeHtml(event.title)}</option>`).join('');
  if (activeEventId) select.value = String(activeEventId);
}

function navigate(route, id) {
  document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
  if (route === 'event') {
    document.getElementById('detailView').classList.add('active');
    renderDetail(id);
    history.pushState({ route, id }, '', `#event/${id}`);
  } else {
    const viewId = route === 'attendance' ? 'attendanceView' : route === 'register' ? 'registerView' : 'eventsView';
    document.getElementById(viewId).classList.add('active');
    if (route === 'register') renderRegistrationOptions();
    if (route === 'attendance') renderAttendance();
    history.pushState({ route }, '', `#${route}`);
  }
  window.scrollTo({ top: 0, behavior: 'smooth' });
}

function handleHashRoute() {
  const [route, id] = location.hash.replace('#', '').split('/');
  if (route === 'event' && id) navigateFromHash('event', id);
  else if (['events', 'register', 'attendance'].includes(route)) navigateFromHash(route);
  else navigateFromHash('events');
}

function navigateFromHash(route, id) {
  document.querySelectorAll('.view').forEach(view => view.classList.remove('active'));
  if (route === 'event') {
    document.getElementById('detailView').classList.add('active');
    renderDetail(id);
  } else {
    const viewId = route === 'attendance' ? 'attendanceView' : route === 'register' ? 'registerView' : 'eventsView';
    document.getElementById(viewId).classList.add('active');
    if (route === 'register') renderRegistrationOptions();
    if (route === 'attendance') renderAttendance();
  }
}

function renderAttendance() {
  const uniquePeople = new Set(registrations.map(item => item.email.toLowerCase())).size;
  document.getElementById('attendanceSummary').innerHTML = `
    <div class="stat"><strong>${registrations.length}</strong><span>Барлық тіркелу</span></div>
    <div class="stat"><strong>${uniquePeople}</strong><span>Бірегей қатысушы</span></div>
    <div class="stat"><strong>${events.length}</strong><span>Белсенді іс-шара</span></div>`;
  document.getElementById('attendanceList').innerHTML = registrations.length
    ? registrations.map(item => {
        const event = events.find(eventItem => eventItem.id === item.eventId);
        return `<div class="registration"><strong>${escapeHtml(item.name)}</strong><span>${escapeHtml(item.email)} · ${escapeHtml(event?.title || 'Белгісіз іс-шара')}</span><span class="status">Қатысады</span></div>`;
      }).join('')
    : '<p>Әлі тіркелу жоқ.</p>';
}

document.querySelectorAll('[data-route]').forEach(button => button.addEventListener('click', () => navigate(button.dataset.route)));
document.getElementById('homeButton').addEventListener('click', () => navigate('events'));
document.getElementById('backButton').addEventListener('click', () => navigate('events'));

const form = document.getElementById('registrationForm');
form.addEventListener('submit', event => {
  event.preventDefault();
  const name = document.getElementById('fullName').value.trim();
  const email = document.getElementById('email').value.trim();
  const eventId = Number(document.getElementById('eventSelect').value);
  const agreement = document.getElementById('agreement').checked;
  const error = document.getElementById('formError');

  if (name.length < 2) return error.textContent = 'Аты-жөні кемінде 2 таңбадан тұруы керек.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return error.textContent = 'Дұрыс email мекенжайын енгізіңіз.';
  if (!events.some(item => item.id === eventId)) return error.textContent = 'Іс-шараны таңдаңыз.';
  if (!agreement) return error.textContent = 'Қатысу ережелерімен келісу қажет.';

  error.textContent = '';
  registrations.push({ name, email: email.toLowerCase(), eventId });
  localStorage.setItem('eventEaseRegistrations', JSON.stringify(registrations));
  saveSession(name);
  const eventName = events.find(item => item.id === eventId)?.title;
  document.getElementById('confirmTitle').textContent = `${name}, рахмет!`;
  document.getElementById('confirmText').textContent = `${eventName} іс-шарасына тіркелуіңіз расталды.`;
  document.getElementById('confirmDialog').showModal();
  form.reset();
});

document.getElementById('closeDialog').addEventListener('click', () => document.getElementById('confirmDialog').close());
window.addEventListener('hashchange', handleHashRoute);

renderEvents();
saveSession(localStorage.getItem('eventEaseSession') || '');
handleHashRoute();
