---
title: "Calendar"
permalink: /calendar/
layout: single
author_profile: false
---

<div id="calendar-status">Loading calendar...</div>

<div id="calendar-app" style="display:none;">

  <div class="calendar-header">
    <div>
      <h2>Foundation Calendar</h2>
      <p>Upcoming meetings, activities, and events</p>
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

.calendar-day {
  min-height: 115px;
  padding: 8px;
  border-right: 1px solid #e5e5e5;
  border-bottom: 1px solid #e5e5e5;
  background: white;
}

.calendar-day.today {
  background: #f7f9f7;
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
  background: #e3e2e0;
  color: #37352f;
  cursor: pointer;
  font-size: 12px;
}

#calendar-event-details {
  margin-top: 20px;
}

@media (max-width: 600px) {
  .calendar-header {
    align-items: flex-start;
  }

  .calendar-navigation {
    width: 100%;
  }
}
</style>
