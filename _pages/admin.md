---
layout: single
title: "Administrator Dashboard"
permalink: /admin/
author_profile: false
share: false
---

<link rel="stylesheet" href="{{ '/assets/css/committee-workspace.css' | relative_url }}">

<nav class="member-page-navigation" aria-label="Members area navigation">
  <a href="{{ '/members/' | relative_url }}">Members Area</a>
  <a href="{{ '/calendar/' | relative_url }}">Foundation Calendar</a>
  <a href="{{ '/scheduler/' | relative_url }}">Meeting Scheduler</a>
  <a href="{{ '/committee-workspace/' | relative_url }}">Committee Workspace</a>
</nav>

<div class="admin-container">

  <div class="admin-header">
    <div>
      <h2>Administrator Dashboard</h2>
      <p>Manage foundation membership applications.</p>
    </div>
    <button id="admin-logout" type="button">Sign Out</button>
  </div>

  <div id="admin-message" role="status">
    Verifying administrator access...
  </div>

  <section id="admin-panel" hidden>

    <div class="admin-summary">
      <div class="admin-stat">
        <strong id="total-count">0</strong>
        <span>Total Members</span>
      </div>
      <div class="admin-stat">
        <strong id="pending-count">0</strong>
        <span>Pending</span>
      </div>
      <div class="admin-stat">
        <strong id="approved-count">0</strong>
        <span>Approved</span>
      </div>
      <div class="admin-stat">
        <strong id="suspended-count">0</strong>
        <span>Suspended</span>
      </div>
    </div>

    <h3>Membership Applications</h3>

    <div id="member-list">
      Loading members...
    </div>

    
<h3>Publish an Announcement</h3>

<form id="announcement-form">
  <div style="margin-bottom: 15px;">
    <label for="announcement-title">Announcement Title</label>
    <input
      type="text"
      id="announcement-title"
      required
      maxlength="150"
      style="width: 100%; padding: 10px;"
    >
  </div>

  <div style="margin-bottom: 15px;">
    <label for="announcement-message">Announcement Message</label>
    <textarea
      id="announcement-message"
      required
      rows="5"
      maxlength="5000"
      style="width: 100%; padding: 10px;"
    ></textarea>

    
    <div style="margin-bottom: 15px;">
      <label for="announcement-url">Announcement Link (Optional)</label>
      <input
        type="url"
        id="announcement-url"
        placeholder="https://example.com"
        style="width: 100%; padding: 10px;"
      >
    </div>

  </div>

  <button type="submit" class="admin-action">
    Publish Announcement
  </button>
</form>

<p id="announcement-feedback" role="status"></p>


<hr>

<h3>Publish a Member Resource</h3>

<form id="resource-form">

  <div style="margin-bottom: 15px;">
    <label for="resource-title">Resource Title</label>
    <input
      type="text"
      id="resource-title"
      required
      maxlength="150"
      style="width: 100%; padding: 10px;"
    >
  </div>

  <div style="margin-bottom: 15px;">
    <label for="resource-description">Description</label>
    <textarea
      id="resource-description"
      required
      rows="4"
      maxlength="2000"
      style="width: 100%; padding: 10px;"
    ></textarea>
  </div>

  <div style="margin-bottom: 15px;">
    <label for="resource-url">Resource Link (URL)</label>
    <input
      type="url"
      id="resource-url"
      placeholder="https://example.com/resource"
      style="width: 100%; padding: 10px;"
    >
  </div>

  <button type="submit" class="admin-action">
    Publish Resource
  </button>

</form>

<p id="resource-feedback" role="status"></p>


<hr>
<h2>Create a Meeting Poll</h2>

<form id="poll-form">
  <label for="poll-title">Poll Title</label>
  <input id="poll-title" type="text" required
         placeholder="Example: December Team Meeting">

  <label for="poll-description">Description</label>
  <textarea id="poll-description"
            placeholder="Add details about this meeting"></textarea>

  <label for="poll-start-date">First Available Date</label>
  <input id="poll-start-date" type="date" required>

  <label for="poll-end-date">Last Available Date</label>
  <input id="poll-end-date" type="date" required>

  <label for="poll-start-time">Daily Start Time</label>
  <input id="poll-start-time" type="time" required>

  <label for="poll-end-time">Daily End Time</label>
  <input id="poll-end-time" type="time" required>

  <label for="poll-interval">Time Slot Length</label>
  <select id="poll-interval">
    <option value="15">15 minutes</option>
    <option value="30" selected>30 minutes</option>
    <option value="60">60 minutes</option>
  </select>

  <button type="submit">Create Meeting Poll</button>
  <p id="poll-form-status" aria-live="polite"></p>
</form>


  </section>

</div>

<style>
.admin-container {
  max-width: 1100px;
  margin: 30px auto;
  padding: 20px;
}

.admin-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  flex-wrap: wrap;
  gap: 15px;
}

.admin-header button,
.admin-action {
  background: #245b43;
  color: white;
  border: 0;
  border-radius: 5px;
  padding: 10px 15px;
  cursor: pointer;
}

.admin-action.reject {
  background: #a33b3b;
}

.admin-action.suspend {
  background: #8a5b17;
}

.admin-action:disabled {
  opacity: .5;
  cursor: not-allowed;
}

#admin-message {
  padding: 15px;
  margin: 20px 0;
  background: #f3f7f4;
  border-radius: 6px;
}

.admin-summary {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(130px, 1fr));
  gap: 12px;
  margin: 25px 0;
}

.admin-stat {
  background: #f3f7f4;
  padding: 18px;
  border-radius: 7px;
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.admin-stat strong {
  font-size: 25px;
}

.admin-member {
  border: 1px solid #ddd;
  border-radius: 7px;
  padding: 18px;
  margin: 15px 0;
}

.admin-member h4 {
  margin-bottom: 5px;
}

.admin-member p {
  margin: 5px 0;
}

.admin-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  margin-top: 15px;
}
</style>

<script type="module">

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  collection,
  getDocs,
  doc,
  updateDoc,
  addDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  auth,
  db
} from "{{ '/assets/js/firebase-config.js' | relative_url }}";

const message = document.getElementById("admin-message");
const panel = document.getElementById("admin-panel");
const memberList = document.getElementById("member-list");

const logoutButton = document.getElementById("admin-logout");

let currentAdmin = null;

  
const TELEGRAM_WORKER_URL =
  "https://mmcfoundation-telegram.mccruz.workers.dev";

async function notifyTelegram(eventType, title, messageText, url = "") {
  if (!currentAdmin) {
    console.warn("Telegram notification skipped: no admin signed in.");
    return false;
  }

  try {
    const idToken = await currentAdmin.getIdToken();

    const response = await fetch(`${TELEGRAM_WORKER_URL}/notify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${idToken}`
      },
      body: JSON.stringify({
        eventType,
        title,
        message: messageText,
        url
      })
    });

    const result = await response.json();

    if (!response.ok || !result.success) {
      console.error("Telegram notification failed:", result);
      return false;
    }

    console.log("Telegram notification sent:", eventType);
    return true;

  } catch (error) {
    console.error("Telegram notification error:", error);
    return false;
  }
}

  const announcementForm = document.getElementById("announcement-form");
const announcementFeedback = document.getElementById("announcement-feedback");

  
const resourceForm = document.getElementById("resource-form");
const resourceFeedback = document.getElementById("resource-feedback");

resourceForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentAdmin) {
    resourceFeedback.textContent = "Administrator access is required.";
    return;
  }

  const title = document.getElementById("resource-title").value.trim();
  const description = document.getElementById("resource-description").value.trim();
  const url = document.getElementById("resource-url").value.trim();

  const submitButton = resourceForm.querySelector('button[type="submit"]');

  if (!title || !description) {
    resourceFeedback.textContent = "Please enter a title and description.";
    return;
  }

  if (url) {
    try {
      const parsedUrl = new URL(url);
  
      if (parsedUrl.protocol !== "https:") {
        resourceFeedback.textContent = "Please use a secure HTTPS link.";
        return;
      }
    } catch {
      resourceFeedback.textContent = "Please enter a valid resource link.";
      return;
    }
  }

  submitButton.disabled = true;
  resourceFeedback.textContent = "Publishing resource...";

  try {
    await addDoc(collection(db, "resources"), {
      title: title,
      description: description,
      url: url,
      createdAt: serverTimestamp(),
      createdBy: currentAdmin.uid
    });

    resourceForm.reset();
    resourceFeedback.textContent = "Resource published successfully.";

  } catch (error) {
    console.error("Resource publishing error:", error);
    resourceFeedback.textContent = "Unable to publish. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});


announcementForm.addEventListener("submit", async (event) => {
  event.preventDefault();

  if (!currentAdmin) {
    announcementFeedback.textContent = "Administrator access is required.";
    return;
  }

  const title = document.getElementById("announcement-title").value.trim();
  const messageText = document.getElementById("announcement-message").value.trim();
  const url = document.getElementById("announcement-url").value.trim();
  const submitButton = announcementForm.querySelector('button[type="submit"]');

  if (!title || !messageText) {
    announcementFeedback.textContent = "Please complete both fields.";
    return;
  }

  submitButton.disabled = true;
  announcementFeedback.textContent = "Publishing announcement...";

  if (url) {
    try {
      const parsedUrl = new URL(url);
  
      if (parsedUrl.protocol !== "https:") {
        announcementFeedback.textContent = "Please use a secure HTTPS link.";
        return;
      }
    } catch {
      announcementFeedback.textContent = "Please enter a valid announcement link.";
      return;
    }
  }

  try {
    await addDoc(collection(db, "announcements"), {
  title: title,
  message: messageText,
  url: url,
  createdAt: serverTimestamp(),
  createdBy: currentAdmin.uid
    });

    
await notifyTelegram(
  "announcement",
  title,
  messageText,
  url
);


    announcementForm.reset();
    announcementFeedback.textContent = "Announcement published successfully.";

  } catch (error) {
    console.error("Announcement publishing error:", error);
    announcementFeedback.textContent = "Unable to publish. Please try again.";
  } finally {
    submitButton.disabled = false;
  }
});


  
document.getElementById("poll-form").addEventListener("submit", async (event) => {
  event.preventDefault();

  const status = document.getElementById("poll-form-status");
  status.textContent = "Creating poll...";

  const title = document.getElementById("poll-title").value.trim();
  const description = document.getElementById("poll-description").value.trim();
  const startDate = document.getElementById("poll-start-date").value;
  const endDate = document.getElementById("poll-end-date").value;
  const startTime = document.getElementById("poll-start-time").value;
  const endTime = document.getElementById("poll-end-time").value;
  const intervalMinutes = Number(
    document.getElementById("poll-interval").value
  );

  if (!title || !startDate || !endDate || !startTime || !endTime) {
    status.textContent = "Please complete all required fields.";
    return;
  }

  if (endDate < startDate) {
    status.textContent = "The last available date must not be before the first date.";
    return;
  }

  if (endTime <= startTime) {
    status.textContent = "The daily end time must be later than the start time.";
    return;
  }

  try {
    await addDoc(collection(db, "polls"), {
      title,
      description,
      startDate,
      endDate,
      startTime,
      endTime,
      intervalMinutes,
      timeZone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      status: "open",
      createdAt: serverTimestamp(),
      createdBy: currentAdmin.uid
    });

    document.getElementById("poll-form").reset();
    status.textContent = "Meeting poll created successfully!";

  } catch (error) {
    console.error(error);
    status.textContent = "Unable to create the poll. Please try again.";
  }
});

function showMessage(text) {
  message.textContent = text;
}

function makeButton(label, status, className = "") {

  const button = document.createElement("button");

  button.type = "button";
  button.className = "admin-action " + className;
  button.textContent = label;

  button.addEventListener("click", async () => {
    if (!currentAdmin) return;

    if (!confirm("Change this member's status to " + status + "?")) {
      return;
    }

    button.disabled = true;

    try {

      
await updateDoc(
  doc(db, "members", button.dataset.uid),
  { status }
);

/* Notify the Foundation group about approvals and rejections. */
if (status === "approved") {
  await notifyTelegram(
    "member_approved",
    "Membership Approved",
    "A Foundation membership application has been approved."
  );
}

if (status === "rejected") {
  await notifyTelegram(
    "member_rejected",
    "Membership Application Update",
    "A Foundation membership application has been reviewed."
  );
}

await loadMembers();


    } catch (error) {

      console.error(error);
      alert("Unable to update member status. Please try again.");

      button.disabled = false;
    }
  });

  return button;
}


function createMemberCard(uid, member) {
  const card = document.createElement("div");
  card.className = "admin-member";

  const heading = document.createElement("h4");
  heading.textContent = member.fullName || "Unnamed Member";

  const email = document.createElement("p");
  email.textContent = "Email: " + (member.email || "Not available");

  const status = document.createElement("p");
  status.textContent = "Status: " + (member.status || "Unknown");

  card.append(heading, email, status);

  const roleLabel = document.createElement("label");
  roleLabel.textContent = "Role";

  const roleSelect = document.createElement("select");

  [
    ["board", "Board"],
    ["officer", "Officer"],
    ["member", "Member"]
  ].forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    roleSelect.appendChild(option);
  });

  roleSelect.value = ["board", "officer", "member"].includes(member.role)
    ? member.role
    : "member";

  const membershipLabel = document.createElement("label");
  membershipLabel.textContent = "Membership type / Department";

  const membershipSelect = document.createElement("select");

  const departments = [
    ["scholarship_education", "Scholarship & Education"],
    ["outreach", "Outreach"],
    ["health", "Health"],
    ["finance_resource", "Finance & Resource"],
    ["legal", "Legal"],
    ["compliance", "Compliance"],
    ["marketing_pr", "Marketing & PR"],
    ["memberships_strategic_partnerships", "Memberships & Strategic Partnerships"]
  ];

  if (
    member.membershipType &&
    !departments.some(item => item[0] === member.membershipType)
  ) {
    departments.unshift([
      member.membershipType,
      member.membershipType
    ]);
  }

  departments.forEach(([value, label]) => {
    const option = document.createElement("option");
    option.value = value;
    option.textContent = label;
    membershipSelect.appendChild(option);
  });

  membershipSelect.value = member.membershipType || "scholarship_education";

  const saveButton = document.createElement("button");
  saveButton.type = "button";
  saveButton.textContent = "Save Changes";

  if (uid === currentAdmin.uid) {
    roleSelect.disabled = true;
    membershipSelect.disabled = true;
    saveButton.disabled = true;
  }

  saveButton.addEventListener("click", async () => {
    const newRole = roleSelect.value;
    const newMembershipType = membershipSelect.value;

    saveButton.disabled = true;
    saveButton.textContent = "Saving...";

    try {
      await updateDoc(doc(db, "members", uid), {
        role: newRole,
        membershipType: newMembershipType
      });

      alert("Member details updated successfully.");
      await loadMembers();

    } catch (error) {
      console.error(error);
      alert("Unable to update member details. Please check permissions.");

      saveButton.disabled = false;
      saveButton.textContent = "Save Changes";
    }
  });

  card.append(
    roleLabel,
    roleSelect,
    membershipLabel,
    membershipSelect,
    saveButton
  );

  const actions = document.createElement("div");
  actions.className = "admin-actions";

  if (uid === currentAdmin.uid) {
    const note = document.createElement("p");
    note.textContent = "Your administrator account cannot be changed here.";
    actions.appendChild(note);

  } else if (member.status === "pending") {
    actions.append(
      makeButton("Approve", "approved"),
      makeButton("Reject", "rejected", "reject")
    );

  } else if (member.status === "approved") {
    actions.appendChild(
      makeButton("Suspend", "suspended", "suspend")
    );

  } else if (
    member.status === "suspended" ||
    member.status === "rejected"
  ) {
    actions.appendChild(
      makeButton("Reinstate / Approve", "approved")
    );
  }

  for (const button of actions.querySelectorAll("button")) {
    button.dataset.uid = uid;
  }

  card.appendChild(actions);

  return card;
}


async function loadMembers() {

  memberList.textContent = "Loading members...";

  const snapshot = await getDocs(
    collection(db, "members")
  );

  const members = [];

  snapshot.forEach(item => {
    members.push({
      uid: item.id,
      ...item.data()
    });
  });

  const counts = {
    pending: 0,
    approved: 0,
    suspended: 0
  };

  members.forEach(member => {
    if (Object.hasOwn(counts, member.status)) {
      counts[member.status]++;
    }
  });

  document.getElementById("total-count").textContent =
    members.length;

  document.getElementById("pending-count").textContent =
    counts.pending;

  document.getElementById("approved-count").textContent =
    counts.approved;

  document.getElementById("suspended-count").textContent =
    counts.suspended;

  memberList.replaceChildren();

  if (members.length === 0) {
    memberList.textContent = "No member applications found.";
    return;
  }

  members.forEach(member => {
    memberList.appendChild(
      createMemberCard(member.uid, member)
    );
  });
}

onAuthStateChanged(auth, async user => {

  if (!user) {
    window.location.replace("/login/");
    return;
  }

  try {

    /* Force a fresh token to obtain the newly assigned admin claim. */
    const tokenResult = await user.getIdTokenResult(true);

    if (tokenResult.claims.admin !== true) {
      showMessage("Administrator access denied.");
      await signOut(auth);
      window.location.replace("/members/");
      return;
    }

    currentAdmin = user;

    showMessage("Administrator access verified.");

    panel.hidden = false;

    await loadMembers();

  } catch (error) {

    console.error("Admin dashboard error:", error);

    showMessage(
      "Unable to verify administrator access or load members."
    );
  }

});

logoutButton.addEventListener("click", async () => {

  try {
    await signOut(auth);
    window.location.replace("/login/");
  } catch (error) {
    console.error(error);
    alert("Unable to sign out.");
  }
});

</script>
