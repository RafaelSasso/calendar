const weekdays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const monthFormatter = new Intl.DateTimeFormat('en-US', {
  month: 'long',
  year: 'numeric'
});

const state = {
  viewDate: new Date(),
  selectedDateISO: null,
  eventsByDate: new Map(),
  tagColors: new Map()
};

const NATIONAL_HOLIDAYS_2026_TO_AUG = [
  { isoDate: '2026-01-01', title: 'Confraternização Universal', countryCode: 'BR' },
  { isoDate: '2026-04-03', title: 'Paixão de Cristo', countryCode: 'BR' },
  { isoDate: '2026-04-21', title: 'Tiradentes', countryCode: 'BR' },
  { isoDate: '2026-05-01', title: 'Dia do Trabalhador', countryCode: 'BR' },
  { isoDate: '2026-06-04', title: 'Corpus Christi', countryCode: 'BR' },         // ← novo
  { isoDate: '2026-09-07', title: 'Independência do Brasil', countryCode: 'BR' }, // ← novo
  { isoDate: '2026-10-12', title: 'Nossa Senhora Aparecida', countryCode: 'BR' }, // ← novo
  { isoDate: '2026-11-02', title: 'Finados', countryCode: 'BR' },                 // ← novo
  { isoDate: '2026-11-15', title: 'Proclamação da República', countryCode: 'BR' },// ← novo
  { isoDate: '2026-11-20', title: 'Consciência Negra', countryCode: 'BR' },       // ← novo
  { isoDate: '2026-12-25', title: 'Natal', countryCode: 'BR' },                   // ← novo

  // ALEMANHA
  { isoDate: '2026-01-01', title: 'Neujahr', countryCode: 'DE' },
  { isoDate: '2026-04-03', title: 'Karfreitag', countryCode: 'DE' },
  { isoDate: '2026-04-06', title: 'Ostermontag', countryCode: 'DE' },
  { isoDate: '2026-05-01', title: 'Tag der Arbeit', countryCode: 'DE' },
  { isoDate: '2026-05-14', title: 'Christi Himmelfahrt', countryCode: 'DE' },
  { isoDate: '2026-05-25', title: 'Pfingstmontag', countryCode: 'DE' },
  { isoDate: '2026-10-03', title: 'Tag der Deutschen Einheit', countryCode: 'DE' },// ← novo
  { isoDate: '2026-12-25', title: 'Erster Weihnachtstag', countryCode: 'DE' },    // ← novo
  { isoDate: '2026-12-26', title: 'Zweiter Weihnachtstag', countryCode: 'DE' },   // ← novo

  // ESPANHA
  { isoDate: '2026-01-01', title: 'Año Nuevo', countryCode: 'ES' },
  { isoDate: '2026-01-06', title: 'Epifanía del Señor', countryCode: 'ES' },
  { isoDate: '2026-04-03', title: 'Viernes Santo', countryCode: 'ES' },
  { isoDate: '2026-05-01', title: 'Fiesta del Trabajo', countryCode: 'ES' },
  { isoDate: '2026-08-15', title: 'Asunción de la Virgen', countryCode: 'ES' },
  { isoDate: '2026-10-12', title: 'Fiesta Nacional de España', countryCode: 'ES' },// ← novo
  { isoDate: '2026-11-01', title: 'Día de Todos los Santos', countryCode: 'ES' }, // ← novo
  { isoDate: '2026-12-06', title: 'Día de la Constitución', countryCode: 'ES' },  // ← novo
  { isoDate: '2026-12-08', title: 'Inmaculada Concepción', countryCode: 'ES' },   // ← novo
  { isoDate: '2026-12-25', title: 'Navidad', countryCode: 'ES' },                 // ← novo

  // ESTADOS UNIDOS
  { isoDate: '2026-01-01', title: "New Year's Day", countryCode: 'US' },
  { isoDate: '2026-01-19', title: 'Martin Luther King Jr. Day', countryCode: 'US' },
  { isoDate: '2026-02-16', title: "Washington's Birthday", countryCode: 'US' },
  { isoDate: '2026-05-25', title: 'Memorial Day', countryCode: 'US' },
  { isoDate: '2026-06-19', title: 'Juneteenth National Independence Day', countryCode: 'US' },
  { isoDate: '2026-07-03', title: 'Independence Day (Observed)', countryCode: 'US' },
  { isoDate: '2026-09-07', title: 'Labor Day', countryCode: 'US' },               // ← novo
  { isoDate: '2026-10-12', title: 'Columbus Day', countryCode: 'US' },            // ← novo
  { isoDate: '2026-11-11', title: 'Veterans Day', countryCode: 'US' },            // ← novo
  { isoDate: '2026-11-26', title: 'Thanksgiving Day', countryCode: 'US' },        // ← novo
  { isoDate: '2026-12-25', title: 'Christmas Day', countryCode: 'US' },           // ← novo

  // ÍNDIA
  { isoDate: '2026-01-26', title: 'Republic Day', countryCode: 'IN' },
  { isoDate: '2026-03-04', title: 'Holi', countryCode: 'IN' },                    // ← novo
  { isoDate: '2026-03-21', title: 'Id-ul-Fitr (Eid)', countryCode: 'IN' },        // ← novo (sujeito a lua)
  { isoDate: '2026-03-26', title: 'Ram Navami', countryCode: 'IN' },              // ← novo
  { isoDate: '2026-03-31', title: 'Mahavir Jayanti', countryCode: 'IN' },         // ← corrigido (era 02-Apr)
  { isoDate: '2026-04-02', title: 'Mahavir Jayanti', countryCode: 'IN' },
  { isoDate: '2026-04-03', title: 'Good Friday', countryCode: 'IN' },
  { isoDate: '2026-04-14', title: 'Dr. B. R. Ambedkar Jayanti', countryCode: 'IN' },
  { isoDate: '2026-05-01', title: 'Buddha Purnima', countryCode: 'IN' },          // ← novo
  { isoDate: '2026-05-27', title: 'Id-ul-Zuha (Bakrid)', countryCode: 'IN' },     // ← novo (sujeito a lua)
  { isoDate: '2026-06-26', title: 'Muharram', countryCode: 'IN' },                // ← novo (sujeito a lua)
  { isoDate: '2026-08-15', title: 'Independence Day', countryCode: 'IN' },
  { isoDate: '2026-10-02', title: 'Gandhi Jayanti', countryCode: 'IN' },          // ← novo
  { isoDate: '2026-10-20', title: 'Dussehra', countryCode: 'IN' },                // ← novo
  { isoDate: '2026-11-08', title: 'Diwali', countryCode: 'IN' },                  // ← novo
  { isoDate: '2026-11-24', title: 'Guru Nanak Jayanti', countryCode: 'IN' },      // ← novo
];

const HOLIDAY_RANGES_2026 = [
  {
    startDate: '2026-03-30',
    endDate: '2026-04-07',
    title: 'Holy Week',
    countryCode: 'ES'
  },
  {
    startDate: '2026-04-02',
    endDate: '2026-04-07',
    title: 'Holy Week',
    countryCode: 'DE'
  }
];

const COUNTRY_COLORS = {
  BR: '#009c3b',
  DE: '#1f2937',
  ES: '#b91c1c',
  US: '#1d4ed8',
  IN: '#ff9933'
};

const weekdaysEl = document.getElementById('weekdays');
const daysGridEl = document.getElementById('daysGrid');
const monthLabelEl = document.getElementById('monthLabel');
const tagLegendEl = document.getElementById('tagLegend');
const eventDialog = document.getElementById('eventDialog');
const eventForm = document.getElementById('eventForm');
const eventTitleInput = document.getElementById('eventTitle');
const eventTagInput = document.getElementById('eventTag');
const eventColorInput = document.getElementById('eventColor');
const dialogTitle = document.getElementById('dialogTitle');

function toISODate(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function fromISODate(iso) {
  const [year, month, day] = iso.split('-').map(Number);
  return new Date(year, month - 1, day);
}

function softColor(hex, alpha = 0.2) {
  const value = hex.replace('#', '');
  const bigint = parseInt(value.length === 3 ? value.split('').map((h) => h + h).join('') : value, 16);
  const r = (bigint >> 16) & 255;
  const g = (bigint >> 8) & 255;
  const b = bigint & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function renderWeekdays() {
  weekdaysEl.innerHTML = '';
  weekdays.forEach((day) => {
    const el = document.createElement('div');
    el.className = 'weekday';
    el.textContent = day;
    weekdaysEl.appendChild(el);
  });
}

function getMonthGridDates(baseDate) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const firstOfMonth = new Date(year, month, 1);
  const start = new Date(firstOfMonth);
  start.setDate(firstOfMonth.getDate() - firstOfMonth.getDay());

  const days = [];
  for (let i = 0; i < 42; i += 1) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);
    days.push(date);
  }

  while (days.length > 35 && days.slice(0, 7).every((date) => date.getMonth() !== month)) {
    days.splice(0, 7);
  }

  while (days.length > 35 && days.slice(-7).every((date) => date.getMonth() !== month)) {
    days.splice(-7, 7);
  }

  return days;
}

function openDialogForDate(isoDate) {
  state.selectedDateISO = isoDate;
  const date = fromISODate(isoDate);
  dialogTitle.textContent = `Add Event · ${date.toLocaleDateString()}`;
  eventTitleInput.value = '';
  eventTagInput.value = '';
  eventColorInput.value = '#2563eb';
  eventDialog.showModal();
}

function getMonthEvents(baseDate) {
  const year = baseDate.getFullYear();
  const month = baseDate.getMonth();
  const events = [];

  state.eventsByDate.forEach((list, isoDate) => {
    const date = fromISODate(isoDate);
    if (date.getFullYear() === year && date.getMonth() === month) {
      events.push(...list);
    }
  });

  return events;
}

function getMonthCountryColorMap(baseDate) {
  const monthEvents = getMonthEvents(baseDate);
  const monthCountries = Array.from(
    new Set(monthEvents.filter((event) => event.countryCode).map((event) => event.countryCode))
  ).sort();

  const colorMap = new Map();

  monthCountries.forEach((countryCode) => {
    colorMap.set(countryCode, COUNTRY_COLORS[countryCode] || '#7c3aed');
  });

  return colorMap;
}

function getEventDisplayColor(event, monthCountryColorMap) {
  if (event.countryCode && monthCountryColorMap.has(event.countryCode)) {
    return monthCountryColorMap.get(event.countryCode);
  }

  return event.color;
}

function getLegendEvents(baseDate, visibleGridDates) {
  const visibleDates = new Set(visibleGridDates.map((date) => toISODate(date)));

  const events = [];
  state.eventsByDate.forEach((list, isoDate) => {
    if (visibleDates.has(isoDate)) {
      events.push(...list);
    }
  });

  return events;
}

function renderLegend(legendEvents, monthCountryColorMap) {
  tagLegendEl.innerHTML = '';
  const legendMap = new Map();

  legendEvents.forEach((event) => {
    const label = event.countryCode ? `${event.countryCode} · National Holiday` : event.tag;
    if (!legendMap.has(label)) {
      legendMap.set(label, getEventDisplayColor(event, monthCountryColorMap));
    }
  });

  if (legendMap.size === 0) {
    const empty = document.createElement('p');
    empty.textContent = 'No tags this month.';
    empty.style.margin = '0';
    empty.style.color = '#64748b';
    empty.style.fontSize = '0.86rem';
    tagLegendEl.appendChild(empty);
    return;
  }

  Array.from(legendMap.entries())
    .sort((a, b) => a[0].localeCompare(b[0]))
    .forEach(([tag, color]) => {
      const pill = document.createElement('span');
      pill.className = 'tag-pill';
      pill.textContent = tag;
      pill.style.backgroundColor = color;
      pill.style.border = `1px solid ${softColor(color, 0.65)}`;
      tagLegendEl.appendChild(pill);
    });
}

function renderCalendar() {
  monthLabelEl.textContent = monthFormatter.format(state.viewDate);
  daysGridEl.innerHTML = '';

  const days = getMonthGridDates(state.viewDate);
  const currentMonth = state.viewDate.getMonth();
  const today = new Date();
  const todayDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayISO = toISODate(todayDate);
  const weekStart = new Date(todayDate);
  weekStart.setDate(todayDate.getDate() - todayDate.getDay());
  const weekEnd = new Date(weekStart);
  weekEnd.setDate(weekStart.getDate() + 6);
  const monthCountryColorMap = getMonthCountryColorMap(state.viewDate);
  const legendEvents = getLegendEvents(state.viewDate, days);

  days.forEach((date) => {
    const iso = toISODate(date);
    const cell = document.createElement('button');
    cell.className = 'day-cell';
    cell.type = 'button';

    if (date >= weekStart && date <= weekEnd) {
      cell.classList.add('current-week');
    }

    if (date.getMonth() !== currentMonth) {
      cell.classList.add('outside-month');
    }

    if (iso === todayISO) {
      cell.classList.add('today');
    }

    const number = document.createElement('span');
    number.className = 'day-number';
    number.textContent = String(date.getDate());

    const eventsWrap = document.createElement('div');
    eventsWrap.className = 'events-wrap';

    const events = state.eventsByDate.get(iso) || [];
    events.forEach((event) => {
      const displayColor = getEventDisplayColor(event, monthCountryColorMap);
      const chip = document.createElement('span');
      chip.className = 'event-chip';
      chip.title = `${event.countryCode ? `${event.countryCode} · ` : ''}${event.title} · ${event.tag}`;
      chip.textContent = `${event.countryCode ? `${event.countryCode} · ` : ''}${event.tag}: ${event.title}`;
      chip.style.backgroundColor = displayColor;
      chip.style.border = `1px solid ${softColor(displayColor, 0.65)}`;
      eventsWrap.appendChild(chip);
    });

    cell.append(number, eventsWrap);
    cell.addEventListener('click', () => openDialogForDate(iso));
    daysGridEl.appendChild(cell);
  });

  renderLegend(legendEvents, monthCountryColorMap);
}

function addEvent({ title, tag, color, isoDate }) {
  const event = {
    title: title.trim(),
    tag: tag.trim(),
    color,
    countryCode: null
  };

  const events = state.eventsByDate.get(isoDate) || [];
  events.push(event);
  state.eventsByDate.set(isoDate, events);

  if (!state.tagColors.has(event.tag)) {
    state.tagColors.set(event.tag, color);
  }
}

function seedNationalHolidays() {
  NATIONAL_HOLIDAYS_2026_TO_AUG.forEach((holiday) => {
    const countryColor = COUNTRY_COLORS[holiday.countryCode] || '#7c3aed';
    const event = {
      title: holiday.title,
      tag: 'National Holiday',
      color: countryColor,
      countryCode: holiday.countryCode
    };

    const events = state.eventsByDate.get(holiday.isoDate) || [];
    events.push(event);
    state.eventsByDate.set(holiday.isoDate, events);

    state.tagColors.set(`${holiday.countryCode} · National Holiday`, countryColor);
  });

  HOLIDAY_RANGES_2026.forEach((holidayRange) => {
    const start = fromISODate(holidayRange.startDate);
    const end = fromISODate(holidayRange.endDate);
    const current = new Date(start);

    while (current <= end) {
      const dayOfWeek = current.getDay();
      const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;

      if (!isWeekend) {
        const isoDate = toISODate(current);
        const countryColor = COUNTRY_COLORS[holidayRange.countryCode] || '#7c3aed';
        const existingEvents = state.eventsByDate.get(isoDate) || [];
        const alreadyHasCountryHoliday = existingEvents.some(
          (event) => event.countryCode === holidayRange.countryCode
        );

        if (alreadyHasCountryHoliday) {
          current.setDate(current.getDate() + 1);
          continue;
        }

        const event = {
          title: holidayRange.title,
          tag: 'National Holiday',
          color: countryColor,
          countryCode: holidayRange.countryCode
        };

        existingEvents.push(event);
        state.eventsByDate.set(isoDate, existingEvents);

        state.tagColors.set(`${holidayRange.countryCode} · National Holiday`, countryColor);
      }

      current.setDate(current.getDate() + 1);
    }
  });
}

function initControls() {
  document.getElementById('prevMonth').addEventListener('click', () => {
    state.viewDate = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() - 1, 1);
    renderCalendar();
  });

  document.getElementById('nextMonth').addEventListener('click', () => {
    state.viewDate = new Date(state.viewDate.getFullYear(), state.viewDate.getMonth() + 1, 1);
    renderCalendar();
  });

  document.getElementById('cancelDialog').addEventListener('click', () => {
    eventDialog.close();
  });

  eventForm.addEventListener('submit', (event) => {
    event.preventDefault();

    if (!state.selectedDateISO) {
      return;
    }

    addEvent({
      title: eventTitleInput.value,
      tag: eventTagInput.value,
      color: eventColorInput.value,
      isoDate: state.selectedDateISO
    });

    eventDialog.close();
    renderCalendar();
  });
}

function init() {
  seedNationalHolidays();
  renderWeekdays();
  initControls();
  renderCalendar();
}

init();
