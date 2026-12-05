---
title: "Meeting Scheduler"
permalink: /scheduler/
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

<div id="scheduler-status">Checking membership access...</div>

<div id="scheduler-content" style="display:none;">
  <h2>Meeting Scheduler</h2>
  <p>Select every time slot when you are available. You can update your choices later.</p>
  <div id="poll-list">Loading scheduling polls...</div>
</div>

<style>


.poll-card {
  border: 1px solid #ccc;
  border-radius: 8px;
  padding: 18px;
  margin: 20px 0;
}
.poll-day {
  margin: 18px 0;
}
.poll-slots {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(125px, 1fr));
  gap: 8px;
}
.poll-slot {
  padding: 10px;
  border: 1px solid #999;
  border-radius: 5px;
  background: #fff;
  color: #222;
  cursor: pointer;
}
.poll-slot.selected {
  background: #d9ead3;
  border: 2px solid #38761d;
  font-weight: bold;
}
.poll-slot:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}
.poll-save {
  margin-top: 15px;
}
.poll-message {
  margin-top: 10px;
  font-weight: bold;
}

.poll-grid-wrapper {
  width: 100%;
  overflow-x: auto;
  margin-top: 15px;
}

.poll-grid {
  border-collapse: collapse;
  min-width: 650px;
  width: 100%;
  font-size: 14px;
}

.poll-grid th,
.poll-grid td {
  border: 1px solid #ccc;
  padding: 6px;
  text-align: center;
  min-width: 95px;
}

.poll-grid th {
  background: #f2f2f2;
  font-weight: bold;
  position: sticky;
  top: 0;
}

.poll-grid th:first-child {
  min-width: 90px;
  text-align: left;
}

.poll-grid td:first-child {
  background: #f7f7f7;
  font-weight: bold;
  text-align: left;
  white-space: nowrap;
}

.poll-grid-button {
  width: 100%;
  min-height: 38px;
  border: 1px solid #aaa;
  border-radius: 4px;
  background: #fff;
  color: #222;
  cursor: pointer;
  font-size: 12px;
}

.poll-grid-button.selected {
  background: #b6d7a8;
  border: 2px solid #38761d;
  font-weight: bold;
}

.poll-grid-button:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

@media (max-width: 600px) {
  .poll-grid {
    font-size: 12px;
  }

  .poll-grid th,
  .poll-grid td {
    min-width: 85px;
    padding: 4px;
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
  doc,
  getDoc,
  getDocs,
  query,
  orderBy,
  setDoc,
  updateDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const statusBox = document.getElementById("scheduler-status");
const content = document.getElementById("scheduler-content");
const pollList = document.getElementById("poll-list");

function makeElement(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function generateSlots(poll) {
  const slots = [];

  const startParts = poll.startTime.split(":").map(Number);
  const endParts = poll.endTime.split(":").map(Number);

  const startMinutes = startParts[0] * 60 + startParts[1];
  const endMinutes = endParts[0] * 60 + endParts[1];

  const date = new Date(poll.startDate + "T12:00:00Z");
  const lastDate = new Date(poll.endDate + "T12:00:00Z");

  while (date <= lastDate) {
    const dateString = date.toISOString().slice(0, 10);

    for (
      let minutes = startMinutes;
      minutes + poll.intervalMinutes <= endMinutes;
      minutes += poll.intervalMinutes
    ) {
      const hours = String(Math.floor(minutes / 60)).padStart(2, "0");
      const mins = String(minutes % 60).padStart(2, "0");

      const slotId = dateString + "T" + hours + ":" + mins;

      slots.push({
        id: slotId,
        date: dateString,
        time: hours + ":" + mins
      });
    }

    date.setUTCDate(date.getUTCDate() + 1);
  }

  return slots;
}

function formatDate(dateString) {
  const date = new Date(dateString + "T12:00:00Z");

  return new Intl.DateTimeFormat("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
    timeZone: "UTC"
  }).format(date);
}

async function displayPoll(pollDoc, user) {
  const poll = pollDoc.data();
  const pollId = pollDoc.id;

  const card = makeElement("section", "poll-card");
  card.appendChild(makeElement("h3", "", poll.title || "Untitled Poll"));

  if (poll.description) {
    card.appendChild(makeElement("p", "", poll.description));
  }

  card.appendChild(makeElement(
    "p",
    "",
    "Times shown in " + (poll.timeZone || "the organizer's time zone")
  ));

  
const slots = generateSlots(poll);

const tokenResult = await user.getIdTokenResult();

if (tokenResult.claims.admin === true) {
  const adminControls = makeElement("div", "poll-card");

  adminControls.appendChild(
    makeElement("h4", "", "Administrator Poll Controls")
  );

  if (poll.status === "open") {
    const closeButton = makeElement("button", "", "Close This Poll");
    closeButton.type = "button";

    closeButton.addEventListener("click", async () => {
      if (!confirm("Close this poll? Members will no longer be able to change their availability.")) {
        return;
      }

      closeButton.disabled = true;

      try {
        await updateDoc(doc(db, "polls", pollId), {
          status: "closed",
          closedAt: serverTimestamp()
        });

        window.location.reload();
      } catch (error) {
        console.error(error);
        alert("Unable to close the poll. Please try again.");
        closeButton.disabled = false;
      }
    });

    adminControls.appendChild(closeButton);
  }

  if (poll.status === "closed") {
    adminControls.appendChild(
      makeElement("p", "", "This poll is closed. You can now confirm a meeting time.")
    );

    const slotSelect = document.createElement("select");
    slotSelect.id = "confirm-slot-" + pollId;

    const placeholder = document.createElement("option");
    placeholder.value = "";
    placeholder.textContent = "Choose the final meeting time";
    slotSelect.appendChild(placeholder);

    slots.forEach(slot => {
      const option = document.createElement("option");
      option.value = slot.id;
      option.textContent = formatDate(slot.date) + " at " + slot.time;
      slotSelect.appendChild(option);
    });

    adminControls.appendChild(slotSelect);

    const confirmButton = makeElement("button", "", "Confirm Meeting");
    confirmButton.type = "button";

    confirmButton.addEventListener("click", async () => {
      const selectedSlot = slots.find(
        slot => slot.id === slotSelect.value
      );

      if (!selectedSlot) {
        alert("Please choose a meeting time first.");
        return;
      }

      if (!confirm("Confirm " + formatDate(selectedSlot.date) + " at " + selectedSlot.time + "?")) {
        return;
      }

      confirmButton.disabled = true;

      try {
        await updateDoc(doc(db, "polls", pollId), {
          status: "confirmed",
          confirmedSlot: selectedSlot.id,
          confirmedAt: serverTimestamp(),
          confirmedBy: user.uid
        });

        window.location.reload();
      } catch (error) {
        console.error(error);
        alert("Unable to confirm the meeting. Please try again.");
        confirmButton.disabled = false;
      }
    });

    adminControls.appendChild(confirmButton);
  }

  if (poll.status === "confirmed" && poll.confirmedSlot) {
    const confirmedSlot = slots.find(
      slot => slot.id === poll.confirmedSlot
    );

    if (confirmedSlot) {
      adminControls.appendChild(
        makeElement(
          "h4",
          "",
          "Confirmed Meeting: " +
          formatDate(confirmedSlot.date) +
          " at " +
          confirmedSlot.time
        )
      );
    }
  }

  card.appendChild(adminControls);
}

if (poll.status !== "open") {
  if (poll.status === "confirmed" && poll.confirmedSlot) {
    const confirmedSlot = slots.find(
      slot => slot.id === poll.confirmedSlot
    );

    if (confirmedSlot) {
      card.appendChild(makeElement(
        "h3",
        "",
        "Confirmed Meeting"
      ));

      card.appendChild(makeElement(
        "p",
        "",
        formatDate(confirmedSlot.date) + " at " + confirmedSlot.time
      ));

      card.appendChild(makeElement(
        "p",
        "",
        "Time zone: " + poll.timeZone
      ));
    } else {
      card.appendChild(makeElement(
        "p",
        "",
        "This meeting has been confirmed."
      ));
    }
  } else {
    card.appendChild(makeElement(
      "p",
      "",
      "This poll is closed."
    ));
  }

  pollList.appendChild(card);
  return;
}


  if (!slots.length) {
    card.appendChild(makeElement("p", "", "No available time slots were found."));
    pollList.appendChild(card);
    return;
  }

  const responsesRef = collection(db, "polls", pollId, "responses");
  const responsesSnapshot = await getDocs(responsesRef);

  const counts = {};
  slots.forEach(slot => counts[slot.id] = 0);

  responsesSnapshot.forEach(responseDoc => {
    const availability = responseDoc.data().availability || [];

    availability.forEach(slotId => {
      if (Object.prototype.hasOwnProperty.call(counts, slotId)) {
        counts[slotId]++;
      }
    });
  });

  
/* Administrator-only availability overview */
if (tokenResult.claims.admin === true) {
  const overview = makeElement("div", "poll-card");
  overview.appendChild(
    makeElement("h4", "", "Administrator Availability Overview")
  );

  const rankedSlots = [...slots]
    .map(slot => ({
      ...slot,
      count: counts[slot.id]
    }))
    .sort((a, b) => b.count - a.count);

  overview.appendChild(
    makeElement("h5", "", "Most Popular Meeting Times")
  );

  rankedSlots.slice(0, 5).forEach(slot => {
    overview.appendChild(
      makeElement(
        "p",
        "",
        formatDate(slot.date) + " at " + slot.time +
        " — " + slot.count + " member(s) available"
      )
    );
  });

  overview.appendChild(
    makeElement("h5", "", "Individual Member Availability")
  );

  for (const responseDoc of responsesSnapshot.docs) {
    const memberRef = doc(db, "members", responseDoc.id);
    const memberSnap = await getDoc(memberRef);

    const memberName = memberSnap.exists()
      ? memberSnap.data().fullName
      : "Unknown Member";

    const availability = responseDoc.data().availability || [];

    const memberSection = makeElement("div", "poll-day");

    memberSection.appendChild(
      makeElement("strong", "", memberName)
    );

    if (availability.length === 0) {
      memberSection.appendChild(
        makeElement("p", "", "No available times selected.")
      );
    } else {
      availability.forEach(slotId => {
        const slot = slots.find(item => item.id === slotId);

        if (slot) {
          memberSection.appendChild(
            makeElement(
              "p",
              "",
              formatDate(slot.date) + " at " + slot.time
            )
          );
        }
      });
    }

    overview.appendChild(memberSection);
  }

  card.appendChild(overview);
}


  const myResponseRef = doc(
    db,
    "polls",
    pollId,
    "responses",
    user.uid
  );

  const myResponse = await getDoc(myResponseRef);

  const selected = new Set(
    myResponse.exists()
      ? myResponse.data().availability || []
      : []
  );

  const originalSelected = new Set(selected);
const slotButtons = new Map();

/* Collect unique dates and times for the grid */
const dates = [...new Set(slots.map(slot => slot.date))];
const times = [...new Set(slots.map(slot => slot.time))];

const slotLookup = new Map();

slots.forEach(slot => {
  slotLookup.set(slot.date + "|" + slot.time, slot);
});

/* Create horizontally scrollable grid */
const gridWrapper = makeElement("div", "poll-grid-wrapper");
const grid = makeElement("table", "poll-grid");

/* Header row: dates across the top */
const headerRow = document.createElement("tr");

headerRow.appendChild(
  makeElement("th", "", "Time")
);

dates.forEach(date => {
  headerRow.appendChild(
    makeElement("th", "", formatDate(date))
  );
});

const thead = document.createElement("thead");
thead.appendChild(headerRow);
grid.appendChild(thead);

/* Body: times down the left */
const tbody = document.createElement("tbody");

times.forEach(time => {
  const row = document.createElement("tr");

  row.appendChild(
    makeElement("td", "", time)
  );

  dates.forEach(date => {
    const cell = document.createElement("td");

    const slot = slotLookup.get(date + "|" + time);

    if (slot) {
      const button = makeElement(
        "button",
        "poll-grid-button" +
          (selected.has(slot.id) ? " selected" : ""),
        counts[slot.id] + " available"
      );

      button.type = "button";

      button.setAttribute(
        "aria-pressed",
        selected.has(slot.id) ? "true" : "false"
      );

      button.setAttribute(
        "aria-label",
        formatDate(date) + " at " + time +
          ", " + counts[slot.id] + " members available"
      );

      let isDragging = false;
      let dragSelectValue = false;
      let draggedAcross = false;
      let dragStartSlotId = null;
      
      function setSlotSelection(slot, button, shouldSelect) {
        if (shouldSelect) {
          selected.add(slot.id);
          button.classList.add("selected");
        } else {
          selected.delete(slot.id);
          button.classList.remove("selected");
        }
      
        button.setAttribute(
          "aria-pressed",
          shouldSelect ? "true" : "false"
        );
      }

      document.addEventListener("pointermove", event => {
          if (!isDragging) return;
        
          const element = document.elementFromPoint(
            event.clientX,
            event.clientY
          );
        
          const targetButton = element
            ? element.closest(".poll-grid-button")
            : null;
        
          if (!targetButton) return;
        
          const slotId = targetButton.dataset.slotId;
        
          if (!slotId || slotId === dragStartSlotId) return;
        
          draggedAcross = true;
        
          const targetSlot = slots.find(slot => slot.id === slotId);
        
          if (targetSlot) {
            setSlotSelection(
              targetSlot,
              targetButton,
              dragSelectValue
            );
          }
        });
        
        document.addEventListener("pointerup", () => {
          isDragging = false;
          dragStartSlotId = null;
        });
      
      button.dataset.slotId = slot.id;

      let suppressNextClick = false;
      
      button.addEventListener("pointerdown", event => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
      
        event.preventDefault();
      
        isDragging = true;
        dragSelectValue = !selected.has(slot.id);
        draggedAcross = false;
        dragStartSlotId = slot.id;
        suppressNextClick = true;
      
        setSlotSelection(slot, button, dragSelectValue);
      });
      
      button.addEventListener("click", () => {
        if (suppressNextClick) {
          suppressNextClick = false;
          return;
        }
      
        setSlotSelection(
          slot,
          button,
          !selected.has(slot.id)
        );
      });

      slotButtons.set(slot.id, button);
      cell.appendChild(button);
    } else {
      cell.textContent = "—";
    }

    row.appendChild(cell);
  });

  tbody.appendChild(row);
});

grid.appendChild(tbody);
gridWrapper.appendChild(grid);
card.appendChild(gridWrapper);

  const saveButton = makeElement("button", "poll-save", "Save My Availability");
  saveButton.type = "button";

  const message = makeElement("p", "poll-message", "");

  saveButton.addEventListener("click", async () => {
  saveButton.disabled = true;
  message.textContent = "Saving your availability...";

  try {
    await setDoc(myResponseRef, {
      userId: user.uid,
      availability: Array.from(selected),
      updatedAt: serverTimestamp()
    });

    /* Update counts after successfully saving */
    slots.forEach(slot => {
      const wasSelected = originalSelected.has(slot.id);
      const isSelected = selected.has(slot.id);

      if (!wasSelected && isSelected) {
        counts[slot.id]++;
      } else if (wasSelected && !isSelected) {
        counts[slot.id]--;
      }

      const button = slotButtons.get(slot.id);

      if (button) {
        button.textContent = counts[slot.id] + " available";

        button.setAttribute(
          "aria-label",
          formatDate(slot.date) + " at " + slot.time +
            ", " + counts[slot.id] + " members available"
        );
      }
    });

    originalSelected.clear();

    selected.forEach(slotId => {
      originalSelected.add(slotId);
    });

    message.textContent = "Your availability has been saved!";

  } catch (error) {
    console.error(error);
    message.textContent = "Unable to save. Please try again.";
  }

  saveButton.disabled = false;
});

  card.appendChild(saveButton);
  card.appendChild(message);
  pollList.appendChild(card);
}

onAuthStateChanged(auth, async user => {
  if (!user) {
    window.location.href = "/login/";
    return;
  }

  try {
    const token = await user.getIdTokenResult(true);
    const memberRef = doc(db, "members", user.uid);
    const memberSnap = await getDoc(memberRef);

    const approved = memberSnap.exists()
      && memberSnap.data().status === "approved"
      && user.emailVerified;

    if (!approved && token.claims.admin !== true) {
      statusBox.textContent = "Access denied. Approved membership is required.";
      return;
    }

    statusBox.style.display = "none";
    content.style.display = "block";

    const pollsQuery = query(
      collection(db, "polls"),
      orderBy("createdAt", "desc")
    );

    const pollsSnapshot = await getDocs(pollsQuery);
    pollList.replaceChildren();

    if (pollsSnapshot.empty) {
      pollList.textContent = "There are no scheduling polls yet.";
      return;
    }

    for (const pollDoc of pollsSnapshot.docs) {
      await displayPoll(pollDoc, user);
    }

  } catch (error) {
    console.error(error);
    statusBox.textContent =
      "Unable to load the scheduler. Please try again.";
  }
});
</script>
