---
title: "Calendar"
permalink: /calendar/
layout: single
author_profile: false
---

<link rel="stylesheet" href="{{ '/assets/css/committee-workspace.css' | relative_url }}">

<nav class="member-page-navigation" aria-label="Members area navigation">
  <a href="{{ '/members/' | relative_url }}">Members Area</a>
  <a href="{{ '/calendar/' | relative_url }}">Foundation Calendar</a>
  <a href="{{ '/scheduler/' | relative_url }}">Meeting Scheduler</a>
  <a href="{{ '/committee-workspace/' | relative_url }}">Committee Workspace</a>
</nav>

<div id="calendar-status">Checking membership access...</div>

<div id="calendar-app" style="display:none;">

  <div class="calendar-header">
    <div>
      <h2>Foundation Calendar</h2>
      <p>Meetings, activities, and important dates</p>
    </div>

    <div class="calendar-navigation">
      <button id="calendar-today">Today</button>
      <button id="calendar-prev">‹</button>
      <button id="calendar-next">›</button>
      <h3 id="calendar-heading"></h3>
    </div>
  </div>

  <div class="calendar-view-options">
    <button data-view="month" class="active">Month</button>
    <button data-view="week">Week</button>
    <button data-view="day">Day</button>
  </div>

  <div id="calendar-grid"></div>

  <div id="calendar-event-details"></div>

  <div id="admin-calendar" style="display:none;">
    <hr>
    <h3>Add Calendar Event</h3>

    <form id="calendar-event-form">
      <label for="event-title">Event Title</label>
      <input id="event-title" type="text" required>

      <label for="event-description">Description</label>
      <textarea id="event-description"></textarea>

      
      <label for="event-meeting-link">Meeting Link (Optional)</label>
      <input
        id="event-meeting-link"
        type="url"
        placeholder="https://meet.google.com/...">


      <label for="event-category">Category</label>
      <select id="event-category">
        <option value="meeting">Meeting</option>
        <option value="activity">Foundation Activity</option>
        <option value="deadline">Deadline</option>
        <option value="other">Other</option>
      </select>

      

      
      <label for="event-assignees">Assigned to</label>
      <select id="event-assignees" multiple size="6">
        <option disabled>Loading members…</option>
      </select>
      <p class="calendar-help">
        Select one or more members or committee members. Use Ctrl (Windows) or Command (Mac) to select multiple people.
      </p>

      
      <label for="event-start-date">Start Date</label>
      <input id="event-start-date" type="date" required>

      <label for="event-start-time">Start Time</label>
      <input id="event-start-time" type="time" required>

      <label for="event-end-date">End Date</label>
      <input id="event-end-date" type="date" required>

      <label for="event-end-time">End Time</label>
      <input id="event-end-time" type="time" required>

      <button type="submit">Publish Event</button>
      <p id="event-form-status" aria-live="polite"></p>
    </form>
  </div>

</div>

<style>
#calendar-app {
  color: #37352f;
}

.calendar-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
  margin-bottom: 20px;
}

.calendar-header h2 {
  margin-bottom: 5px;
}

.calendar-header p {
  color: #787774;
  margin: 0;
}

.calendar-navigation {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.calendar-navigation button,
.calendar-view-options button {
  background: white;
  border: 1px solid #ddd;
  border-radius: 6px;
  padding: 8px 12px;
  cursor: pointer;
  color: #37352f;
}

.calendar-navigation h3 {
  margin: 0 0 0 8px;
  font-size: 18px;
}

.calendar-view-options {
  display: flex;
  justify-content: flex-end;
  gap: 6px;
  margin-bottom: 15px;
}

.calendar-view-options button.active {
  background: #e9e9e7;
  font-weight: bold;
}

#calendar-grid {
  width: 100%;
  overflow-x: auto;
}

.calendar-month-grid {
  display: grid;
  grid-template-columns: repeat(7, minmax(100px, 1fr));
  min-width: 700px;
  border-top: 1px solid #e5e5e5;
  border-left: 1px solid #e5e5e5;
}

.calendar-weekday,
.calendar-day {
  border-right: 1px solid #e5e5e5;
  border-bottom: 1px solid #e5e5e5;
  padding: 8px;
}

.calendar-weekday {
  background: #f7f7f6;
  font-weight: bold;
  font-size: 13px;
}

.calendar-day {
  min-height: 115px;
  background: white;
}

.calendar-day.outside-month {
  background: #fafafa;
  color: #aaa;
}

.calendar-day.today {
  background: #f0f6f0;
}

.calendar-day-number {
  font-size: 13px;
  color: #787774;
  margin-bottom: 8px;
}

.calendar-event {
  display: block;
  width: 100%;
  text-align: left;
  border: none;
  border-radius: 4px;
  padding: 5px 7px;
  margin-bottom: 4px;
  cursor: pointer;
  font-size: 12px;
  color: #37352f;
  background: #e3e2e0;
}

.calendar-event.meeting {
  background: #dbeafe;
}

.calendar-event.activity {
  background: #dcfce7;
}

.calendar-event.deadline {
  background: #fee2e2;
}

.calendar-event.other {
  background: #f3e8ff;
}

.calendar-list-view {
  border-top: 1px solid #e5e5e5;
}

.calendar-list-day {
  padding: 14px 8px;
  border-bottom: 1px solid #e5e5e5;
}

.calendar-list-day h4 {
  margin-bottom: 8px;
}

.calendar-empty {
  color: #888;
  padding: 12px;
}

#calendar-event-details {
  margin-top: 20px;
  padding: 15px;
  background: #f7f7f6;
  border-radius: 8px;
}

#calendar-event-details:empty {
  display: none;
}

#admin-calendar {
  margin-top: 30px;
}

#calendar-event-form {
  display: grid;
  gap: 10px;
  max-width: 550px;
}

#calendar-event-form input,
#calendar-event-form select,
#calendar-event-form textarea {
  width: 100%;
  padding: 9px;
  border: 1px solid #ccc;
  border-radius: 5px;
}

#calendar-event-form button {
  padding: 10px;
  cursor: pointer;
}

@media (max-width: 600px) {
  .calendar-header {
    align-items: flex-start;
  }

  .calendar-navigation {
    width: 100%;
  }

  .calendar-month-grid {
    min-width: 700px;
  }
}
</style>

<script type="module">
import { auth, db } from "/assets/js/firebase-config.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  collection,
  getDoc,
  getDocs,
  doc,
  addDoc,
  deleteDoc,
  query,
  orderBy,
  serverTimestamp,
  Timestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const statusBox = document.getElementById("calendar-status");
const app = document.getElementById("calendar-app");
const grid = document.getElementById("calendar-grid");
const heading = document.getElementById("calendar-heading");
const details = document.getElementById("calendar-event-details");

let currentDate = new Date();
let currentView = "month";
let events = [];
let isAdmin = false;
let currentUser = null;

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function dateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return year + "-" + month + "-" + day;
}

function sameDay(a, b) {
  return dateKey(a) === dateKey(b);
}

function formatTime(timestamp) {
  return timestamp.toDate().toLocaleTimeString([], {
    hour: "numeric",
    minute: "2-digit"
  });
}

function formatLongDate(date) {
  return date.toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}

function eventStartsOn(event, date) {
  return dateKey(event.startAt.toDate()) === dateKey(date);
}

function eventsForDate(date) {
  return events.filter(event => {
    const start = event.startAt.toDate();
    const end = event.endAt.toDate();

    return dateKey(date) >= dateKey(start)
      && dateKey(date) <= dateKey(end);
  }).sort((a, b) => a.startAt.toMillis() - b.startAt.toMillis());
}


function createEventButton(event) {
  const startTime = formatTime(event.startAt);
  const endTime = formatTime(event.endAt);

  const button = makeElement(
    "button",
    "calendar-event " + (event.category || "other"),
    `${startTime} – ${endTime} ${event.title}`
  );

  button.type = "button";

  button.addEventListener("click", () => {
    showEventDetails(event);
  });

  return button;
}



function showEventDetails(event) {
  details.replaceChildren();

  details.appendChild(makeElement("h3", "", event.title));

  details.appendChild(makeElement(
    "p",
    "",
    formatLongDate(event.startAt.toDate())
  ));

  details.appendChild(makeElement(
    "p",
    "",
    formatTime(event.startAt) + " – " + formatTime(event.endAt)
  ));

  details.appendChild(makeElement(
    "p",
    "",
    "Category: " + (event.category || "Other")
  ));

  if (event.description) {
    details.appendChild(makeElement("p", "", event.description));
  }

  const assignedTo = event.assignedTo || [];

  details.appendChild(makeElement("h4", "", "Assigned to"));

  if (assignedTo.length > 0) {
    const assignedList = makeElement("ul", "", "");

    assignedTo.forEach(person => {
      const roleLabel =
        person.role === "committee" ? " (Committee)" : " (Member)";

      assignedList.appendChild(
        makeElement("li", "", (person.name || "Member") + roleLabel)
      );
    });

    details.appendChild(assignedList);
  } else {
    details.appendChild(makeElement("p", "", "No members assigned."));
  }

  if (isAdmin) {
    const deleteButton = makeElement("button", "", "Delete Event");
    deleteButton.type = "button";

    deleteButton.addEventListener("click", async () => {
      if (!confirm("Delete this calendar event?")) return;

      try {
        await deleteDoc(doc(db, "events", event.id));
        details.replaceChildren();
        await loadEvents();
        renderCalendar();
      } catch (error) {
        console.error(error);
        alert("Unable to delete this event.");
      }
    });

    details.appendChild(deleteButton);
  }
}


function renderMonth() {
  const year = currentDate.getFullYear();
  const month = currentDate.getMonth();

  heading.textContent = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric"
  });

  const firstDay = new Date(year, month, 1);
  const start = new Date(year, month, 1 - firstDay.getDay());

  const monthGrid = makeElement("div", "calendar-month-grid");

  ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].forEach(day => {
    monthGrid.appendChild(makeElement("div", "calendar-weekday", day));
  });

  for (let i = 0; i < 42; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);

    const cell = makeElement(
      "div",
      "calendar-day" +
        (date.getMonth() !== month ? " outside-month" : "") +
        (sameDay(date, new Date()) ? " today" : "")
    );

    cell.appendChild(
      makeElement("div", "calendar-day-number", String(date.getDate()))
    );

    eventsForDate(date).forEach(event => {
      cell.appendChild(createEventButton(event));
    });

    monthGrid.appendChild(cell);
  }

  grid.replaceChildren(monthGrid);
}

function startOfWeek(date) {
  const result = new Date(date);
  result.setDate(result.getDate() - result.getDay());
  result.setHours(0, 0, 0, 0);
  return result;
}

function renderListView(dayCount) {
  const start = currentView === "week"
    ? startOfWeek(currentDate)
    : new Date(currentDate);

  heading.textContent = currentView === "week"
    ? "Week of " + formatLongDate(start)
    : formatLongDate(start);

  const list = makeElement("div", "calendar-list-view");

  for (let i = 0; i < dayCount; i++) {
    const date = new Date(start);
    date.setDate(start.getDate() + i);

    const daySection = makeElement("div", "calendar-list-day");
    daySection.appendChild(makeElement("h4", "", formatLongDate(date)));

    const dayEvents = eventsForDate(date);

    if (!dayEvents.length) {
      daySection.appendChild(
        makeElement("p", "calendar-empty", "No events scheduled.")
      );
    } else {
      dayEvents.forEach(event => {
        daySection.appendChild(createEventButton(event));
      });
    }

    list.appendChild(daySection);
  }

  grid.replaceChildren(list);
}

function renderCalendar() {
  if (currentView === "month") {
    renderMonth();
  } else if (currentView === "week") {
    renderListView(7);
  } else {
    renderListView(1);
  }

  document.querySelectorAll("[data-view]").forEach(button => {
    button.classList.toggle(
      "active",
      button.dataset.view === currentView
    );
  });
}



async function loadAssignableMembers() {
  const assigneeSelect = document.getElementById("event-assignees");

  assigneeSelect.innerHTML = '<option disabled>Loading members...</option>';

  try {
    const membersSnapshot = await getDocs(collection(db, "members"));

    const assignableMembers = membersSnapshot.docs
      .map(memberDoc => ({
        uid: memberDoc.id,
        ...memberDoc.data()
      }))
      .filter(member =>
        member.status === "approved" &&
        ["board", "officer", "member"].includes(member.role)
      )
      .sort((a, b) =>
        (a.fullName || a.email || "").localeCompare(
          b.fullName || b.email || ""
        )
      );

    assigneeSelect.innerHTML = "";

    if (assignableMembers.length === 0) {
      assigneeSelect.innerHTML =
        '<option disabled>No approved members found</option>';
      return;
    }

    assignableMembers.forEach(member => {
      const option = document.createElement("option");
      option.value = member.uid;
      option.dataset.name = member.fullName || member.email || member.uid;
      option.dataset.role = member.role;

      const roleLabel = {
        board: "Board",
        officer: "Officer",
        member: "Member"
      }[member.role];

      option.textContent =
        `${option.dataset.name} (${roleLabel})`;

      assigneeSelect.appendChild(option);
    });

  } catch (error) {
    console.error("Unable to load assignable members:", error);

    assigneeSelect.innerHTML =
      '<option disabled>Unable to load members</option>';
  }
}



async function loadEvents() {
  const eventQuery = query(
    collection(db, "events"),
    orderBy("startAt", "asc")
  );

  const snapshot = await getDocs(eventQuery);

  events = snapshot.docs.map(item => ({
    id: item.id,
    ...item.data()
  }));
}

document.getElementById("calendar-today").addEventListener("click", () => {
  currentDate = new Date();
  renderCalendar();
});

document.getElementById("calendar-prev").addEventListener("click", () => {
  if (currentView === "month") {
    currentDate.setMonth(currentDate.getMonth() - 1);
  } else if (currentView === "week") {
    currentDate.setDate(currentDate.getDate() - 7);
  } else {
    currentDate.setDate(currentDate.getDate() - 1);
  }

  renderCalendar();
});

document.getElementById("calendar-next").addEventListener("click", () => {
  if (currentView === "month") {
    currentDate.setMonth(currentDate.getMonth() + 1);
  } else if (currentView === "week") {
    currentDate.setDate(currentDate.getDate() + 7);
  } else {
    currentDate.setDate(currentDate.getDate() + 1);
  }

  renderCalendar();
});

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    currentView = button.dataset.view;
    renderCalendar();
  });
});

document.getElementById("calendar-event-form").addEventListener(
  "submit",
  async event => {
    event.preventDefault();

    const formStatus = document.getElementById("event-form-status");
    formStatus.textContent = "Publishing event...";

    const title = document.getElementById("event-title").value.trim();
    const description = document.getElementById("event-description").value.trim();
    const category = document.getElementById("event-category").value;

    const startDate = document.getElementById("event-start-date").value;
    const startTime = document.getElementById("event-start-time").value;
    const endDate = document.getElementById("event-end-date").value;
    const endTime = document.getElementById("event-end-time").value;

    if (!title || !startDate || !startTime || !endDate || !endTime) {
      formStatus.textContent = "Please complete all required fields.";
      return;
    }

    const startAt = new Date(startDate + "T" + startTime);
    const endAt = new Date(endDate + "T" + endTime);

    if (isNaN(startAt.getTime()) || isNaN(endAt.getTime()) || endAt <= startAt) {
      formStatus.textContent = "Please enter a valid end date and time.";
      return;
    }

    try {
      await addDoc(collection(db, "events"), {
        title,
        description,
        category,
        startAt: Timestamp.fromDate(startAt),
        endAt: Timestamp.fromDate(endAt),
        
        
        assignedTo: Array.from(
          document.getElementById("event-assignees").selectedOptions
        ).map(option => ({
          uid: option.value,
          name: option.dataset.name,
          role: option.dataset.role
        })),


        createdAt: serverTimestamp(),
        createdBy: currentUser.uid
      });

      document.getElementById("calendar-event-form").reset();
      formStatus.textContent = "Event published successfully!";

      if (isAdmin) {
        await loadAssignableMembers();
      }
            
      await loadEvents();
      renderCalendar();

    } catch (error) {
      console.error(error);
      formStatus.textContent = "Unable to publish event. Please try again.";
    }
  }
);

onAuthStateChanged(auth, async user => {
  if (!user) {
    window.location.href = "/login/";
    return;
  }

  currentUser = user;

  try {
    const token = await user.getIdTokenResult(true);
    isAdmin = token.claims.admin === true;

    const memberSnapshot = await getDoc(
      doc(db, "members", user.uid)
    );

    const approved = memberSnapshot.exists()
      && memberSnapshot.data().status === "approved"
      && user.emailVerified;

    if (!approved && !isAdmin) {
      statusBox.textContent = "Access denied. Approved membership is required.";
      return;
    }

    
    if (isAdmin) {
      document.getElementById("admin-calendar").style.display = "block";
      await loadAssignableMembers();
    }
    
    await loadEvents();


    statusBox.style.display = "none";
    app.style.display = "block";

    renderCalendar();

  } catch (error) {
    console.error(error);
    statusBox.textContent = "Unable to load the calendar. Please try again.";
  }
});
</script>
