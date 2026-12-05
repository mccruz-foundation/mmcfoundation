---
layout: single
title: "Administrator Dashboard"
permalink: /admin/
author_profile: false
share: false
---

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

    
    <hr>
    
    <h3>Publish an Announcement</h3>
    
    <form id="announcement-form">
      <p>
        <label for="announcement-title">Announcement title</label>
        <input id="announcement-title" type="text" required
               maxlength="150" style="width:100%; padding:10px;">
      </p>
    
      <p>
        <label for="announcement-message">Announcement message</label>
        <textarea id="announcement-message" required
                  maxlength="5000" rows="5"
                  style="width:100%; padding:10px;"></textarea>
      </p>
    
      <button type="submit" class="admin-action">
        Publish Announcement
      </button>
    </form>
    
    <p id="announcement-result" role="status"></p>
    
    <hr>
    
    <h3>Add a Member Resource</h3>
    
    <form id="resource-form">
      <p>
        <label for="resource-title">Resource title</label>
        <input id="resource-title" type="text" required
               maxlength="150" style="width:100%; padding:10px;">
      </p>
    
      <p>
        <label for="resource-description">Resource description</label>
        <textarea id="resource-description" required
                  maxlength="3000" rows="4"
                  style="width:100%; padding:10px;"></textarea>
      </p>
    
      <button type="submit" class="admin-action">
        Publish Resource
      </button>
    </form>
    
    <p id="resource-result" role="status"></p>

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

  const membership = document.createElement("p");
  membership.textContent =
    "Membership type: " + (member.membershipType || "Standard");

  card.append(heading, email, status, membership);

  const actions = document.createElement("div");
  actions.className = "admin-actions";

  if (uid === currentAdmin.uid) {
    const note = document.createElement("p");
    note.textContent = "Your administrator account cannot be changed here.";
    actions.appendChild(note);
  } else if (member.status === "pending") {
    const approve = makeButton("Approve", "approved");
    const reject = makeButton("Reject", "rejected", "reject");

    actions.append(approve, reject);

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

document.getElementById("announcement-form")
  .addEventListener("submit", async event => {

    event.preventDefault();

    if (!currentAdmin) {
      alert("Administrator access is required.");
      return;
    }

    const title = document.getElementById("announcement-title")
      .value.trim();

    const message = document.getElementById("announcement-message")
      .value.trim();

    const result = document.getElementById("announcement-result");

    try {
      await addDoc(collection(db, "announcements"), {
        title,
        message,
        createdAt: serverTimestamp()
      });

      result.textContent = "Announcement published successfully.";
      event.target.reset();

    } catch (error) {
      console.error(error);
      result.textContent = "Unable to publish announcement.";
    }
  });


document.getElementById("resource-form")
  .addEventListener("submit", async event => {

    event.preventDefault();

    if (!currentAdmin) {
      alert("Administrator access is required.");
      return;
    }

    const title = document.getElementById("resource-title")
      .value.trim();

    const description = document.getElementById("resource-description")
      .value.trim();

    const result = document.getElementById("resource-result");

    try {
      await addDoc(collection(db, "resources"), {
        title,
        description,
        createdAt: serverTimestamp()
      });

      result.textContent = "Member resource published successfully.";
      event.target.reset();

    } catch (error) {
      console.error(error);
      result.textContent = "Unable to publish resource.";
    }
  });

onAuthStateChanged(auth, async user => {

  if (!user) {
    window.location.replace("/login/");
    return;
  }

  try {

    // Force a fresh token to obtain the newly assigned admin claim.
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
