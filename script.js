const COUNTRY_CODES = ["BR", "US", "ES", "DE", "IN"];

const MOCK_IN_HOLIDAYS_2026 = [
  { name: "Republic Day", date: "2026-01-26" },
  { name: "Maha Shivratri", date: "2026-02-15" },
  { name: "Holi", date: "2026-03-04" },
  { name: "Id-ul-Fitr (Ramadan Eid)", date: "2026-03-20" },
  { name: "Mahavir Jayanti", date: "2026-03-31" },
  { name: "Good Friday", date: "2026-04-03" },
  { name: "Buddha Purnima", date: "2026-05-02" },
  { name: "Id-ul-Zuha (Bakrid)", date: "2026-05-27" },
  { name: "Muharram", date: "2026-06-25" },
  { name: "Independence Day", date: "2026-08-15" },
  { name: "Id-E-Milad (Prophet's Birthday)", date: "2026-08-26" },
  { name: "Mahatma Gandhi's Birthday", date: "2026-10-02" },
  { name: "Dussehra", date: "2026-10-20" },
  { name: "Diwali (Deepavali)", date: "2026-11-08" },
  { name: "Guru Nanak's Birthday", date: "2026-11-24" },
  { name: "Christmas Day", date: "2026-12-25" }
].map(holiday => ({
  ...holiday,
  countryCode: "IN"
}));

const monthLabel = document.getElementById("monthLabel");
const weekdaysContainer = document.getElementById("weekdays");
const daysGrid = document.getElementById("daysGrid");
const holidayList = document.getElementById("holidayList");
const holidaySummary = document.getElementById("holidaySummary");
const prevMonthButton = document.getElementById("prevMonth");
const nextMonthButton = document.getElementById("nextMonth");

const monthNames = new Intl.DateTimeFormat("pt-BR", { month: "long" });
const dayNames = new Intl.DateTimeFormat("pt-BR", { weekday: "short" });
const dateFormatter = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "2-digit"
});

const holidaysByYear = new Map();
let currentDate = new Date();

function formatKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
}

function parseApiDate(dateValue) {
  const [year, month, day] = dateValue.split("-").map(Number);
  return new Date(year, month - 1, day);
}

function applyHolidayVariants(holidays) {
  return holidays.map((holiday, index) => ({
    ...holiday,
    chipVariant: index % 2 === 0 ? "orange" : "purple"
  }));
}

async function loadHolidays(year) {
  if (holidaysByYear.has(year)) {
    return holidaysByYear.get(year);
  }

  try {
    const responses = await Promise.allSettled(
      COUNTRY_CODES.map(async countryCode => {
        if (countryCode === "IN") {
          return year === 2026 ? MOCK_IN_HOLIDAYS_2026 : [];
        }

        const response = await fetch(
          `https://date.nager.at/api/v3/PublicHolidays/${year}/${countryCode}`
        );

        if (!response.ok) {
          throw new Error(
            `Nager API HTTP ${response.status} for ${countryCode}`
          );
        }

        const data = await response.json();

        return data
          .filter(holiday => holiday.global === true)
          .map(holiday => ({
            date: holiday.date,
            name: holiday.localName || holiday.name,
            countryCode
          }));
      })
    );

    const holidays = responses
      .filter(result => result.status === "fulfilled")
      .flatMap(result => result.value)
      .sort((a, b) => {
        const dateComparison = a.date.localeCompare(b.date);

        if (dateComparison !== 0) {
          return dateComparison;
        }

        return a.countryCode.localeCompare(b.countryCode);
      });

    const decoratedHolidays = applyHolidayVariants(holidays);

    holidaysByYear.set(year, decoratedHolidays);

    return decoratedHolidays;
  } catch (error) {
    console.error("Failed to load holidays:", error);

    holidaysByYear.set(year, []);

    return [];
  }
}

function groupHolidaysByDate(holidays) {
  return holidays.reduce((accumulator, holiday) => {
    if (!accumulator[holiday.date]) {
      accumulator[holiday.date] = [];
    }

    accumulator[holiday.date].push(holiday);

    return accumulator;
  }, {});
}

function getCountryTagClass(countryCode) {
  return `country-tag--${String(countryCode).toLowerCase()}`;
}

function renderWeekdays() {
  weekdaysContainer.innerHTML = "";

  const weekdayLabels = [0, 1, 2, 3, 4, 5, 6].map(index => {
    const sampleDate = new Date(2026, 5, index + 7);

    return dayNames.format(sampleDate).replace(".", "");
  });

  weekdayLabels.forEach(label => {
    const weekday = document.createElement("div");
    weekday.className = "weekday";
    weekday.textContent = label;

    weekdaysContainer.appendChild(weekday);
  });
}

function renderCalendar(holidaysForYear) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const firstDayOfMonth = new Date(year, month, 1);

  const startDate = new Date(firstDayOfMonth);
  startDate.setDate(startDate.getDate() - startDate.getDay());

  const holidaysByDate = groupHolidaysByDate(holidaysForYear);

  monthLabel.textContent = `${monthNames.format(currentDate)} de ${year}`;

  daysGrid.innerHTML = "";

  for (let index = 0; index < 42; index += 1) {
    const date = new Date(startDate);
    date.setDate(startDate.getDate() + index);

    const cell = document.createElement("article");
    cell.className = "day-cell";

    if (date.getMonth() !== month) {
      cell.classList.add("outside-month");
    }

    if (formatKey(date) === formatKey(new Date())) {
      cell.classList.add("today");
    }

    const dayNumber = document.createElement("span");
    dayNumber.className = "day-number";
    dayNumber.textContent = String(date.getDate());

    cell.appendChild(dayNumber);

    const holidays = holidaysByDate[formatKey(date)] ?? [];

    if (holidays.length > 0) {
      const eventsWrap = document.createElement("div");
      eventsWrap.className = "events-wrap";

      holidays.slice(0, 3).forEach(holiday => {
        const chip = document.createElement("span");
        chip.className = `event-chip holiday-chip holiday-chip--${holiday.chipVariant}`;

        const holidayName = document.createElement("span");
        holidayName.className = "holiday-chip-name";
        holidayName.textContent = holiday.name;

        const holidayCountry = document.createElement("span");
        holidayCountry.className = `holiday-chip-country country-tag ${getCountryTagClass(
          holiday.countryCode
        )}`;
        holidayCountry.textContent = holiday.countryCode;

        chip.append(holidayName, holidayCountry);

        eventsWrap.appendChild(chip);
      });

      if (holidays.length > 3) {
        const more = document.createElement("span");
        more.className = "holiday-more";
        more.textContent = `+${holidays.length - 3} feriados`;

        eventsWrap.appendChild(more);
      }

      cell.appendChild(eventsWrap);
    }

    daysGrid.appendChild(cell);
  }
}

function renderHolidayList(holidaysForYear) {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  const holidaysForMonth = holidaysForYear
    .filter(holiday => {
      const holidayDate = parseApiDate(holiday.date);

      return (
        holidayDate.getFullYear() === year &&
        holidayDate.getMonth() === month
      );
    })
    .sort((left, right) => left.date.localeCompare(right.date));

  holidaySummary.textContent =
    `${holidaysForMonth.length} feriado${holidaysForMonth.length === 1 ? "" : "s"} em ${monthNames.format(
      currentDate
    )}.`;

  holidayList.innerHTML = "";

  if (holidaysForMonth.length === 0) {
    const emptyState = document.createElement("li");
    emptyState.className = "holiday-item empty";
    emptyState.textContent =
      "Nenhum feriado encontrado para este mês.";

    holidayList.appendChild(emptyState);

    return;
  }

  holidaysForMonth.forEach(holiday => {
    const item = document.createElement("li");
    item.className = "holiday-item";

    const date = parseApiDate(holiday.date);
    const dateLabel = dateFormatter.format(date);

    const dateElement = document.createElement("span");
    dateElement.className = "holiday-date";
    dateElement.textContent = dateLabel;

    const nameElement = document.createElement("span");
    nameElement.className = "holiday-name";
    nameElement.textContent = holiday.name;

    const countryElement = document.createElement("span");
    countryElement.className = `holiday-country country-tag ${getCountryTagClass(
      holiday.countryCode
    )}`;
    countryElement.textContent = `(${holiday.countryCode})`;

    item.append(dateElement, nameElement, countryElement);

    holidayList.appendChild(item);
  });
}

async function renderCurrentMonth() {
  const holidaysForYear = await loadHolidays(
    currentDate.getFullYear()
  );

  renderCalendar(holidaysForYear);
  renderHolidayList(holidaysForYear);
}

function changeMonth(offset) {
  currentDate = new Date(
    currentDate.getFullYear(),
    currentDate.getMonth() + offset,
    1
  );

  renderCurrentMonth();
}

renderWeekdays();
renderCurrentMonth();

prevMonthButton.addEventListener("click", () => changeMonth(-1));
nextMonthButton.addEventListener("click", () => changeMonth(1));