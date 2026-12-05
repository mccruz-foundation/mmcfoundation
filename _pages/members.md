---
layout: single
title: "Members Area"
permalink: /members/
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

<div class="members-container">

  <div class="members-header">
    <div>
      <h2>Welcome to the Members Area</h2>
      <p id="member-welcome">Checking your membership...</p>
    </div>
    <button id="logout-button" type="button">Sign Out</button>
  </div>

  <div class="member-status">
    <strong>Membership status:</strong>
    <span id="member-status">Checking...</span>
  </div>

  
  
  <div class="member-calendar-link">
    <h3>Foundation Calendar</h3>
    <p>View upcoming meetings, activities, deadlines, and important dates.</p>
    <a href="/calendar/" class="btn btn--primary calendar-button">
  Open Foundation Calendar
</a>
  </div>


  
<div class="member-calendar-link">
  <h3>Committee Workspace</h3>
  <p>Access your committee's private workspace to share updates, collaborate on plans, write meeting notes, and share documents.</p>
  <a href="/committee-workspace/" class="btn btn--primary calendar-button">
    Open Committee Workspace
  </a>
</div>

<div class="member-content-link">
  <h3>Temporary & Unpublished Content</h3>

  <p>
    View temporary announcements, unpublished programs,
    draft initiatives, proposed events, and content
    being prepared by the Foundation.
  </p>

  <a href="/temporary-content/" class="btn btn--primary">
    View Members Preview
  </a>
</div>


  <section class="member-section">
    <h3>Foundation Announcements</h3>
    <div id="announcements-list">
      Loading announcements...
    </div>
  </section>

  <section class="member-section">
    <h3>Member Resources</h3>
    <div id="resources-list">
      Loading resources...
    </div>
  </section>

</div>

<style>

  
.calendar-button {
  display: inline-block;
  background-color: #e3b341 !important;
  color: #173b2b !important;
  border: 2px solid #c79524;
  padding: 12px 24px;
  border-radius: 6px;
  font-weight: 700;
  text-decoration: none;
  transition: background-color 0.2s ease;
}

.calendar-button:hover {
  background-color: #f0c65e !important;
  color: #173b2b !important;
  text-decoration: none;
}

.members-container {
  max-width: 950px;
  margin: 30px auto;
  padding: 25px;
}

.members-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}

.members-header h2 {
  margin-bottom: 5px;
}

.members-header button {
  background: #245b43;
  color: white;
  border: none;
  padding: 12px 20px;
  border-radius: 5px;
  cursor: pointer;
}

.member-status {
  background: #f3f7f4;
  padding: 15px;
  margin: 25px 0;
  border-radius: 6px;
}

.member-section {
  margin-top: 30px;
  padding: 20px;
  border: 1px solid #dddddd;
  border-radius: 8px;
}

.member-item {
  padding: 15px 0;
  border-bottom: 1px solid #eeeeee;
}

.member-item:last-child {
  border-bottom: none;
}

.member-item h4 {
  margin-bottom: 5px;
}

.member-message {
  color: #555555;
}
</style>

<script type="module">

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  getDoc,
  collection,
  getDocs
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  auth,
  db
} from "{{ '/assets/js/firebase-config.js' | relative_url }}";

const welcome = document.getElementById("member-welcome");
const status = document.getElementById("member-status");
const announcementsList = document.getElementById("announcements-list");
const resourcesList = document.getElementById("resources-list");
const logoutButton = document.getElementById("logout-button");

function showMessage(element, message) {
  element.textContent = message;
}



function addItem(container, title, description, url, linkLabel) {
  const item = document.createElement("div");
  item.className = "member-item";

  const heading = document.createElement("h4");
  heading.textContent = title || "Untitled";

  const text = document.createElement("p");
  text.className = "member-message";
  text.textContent = description || "";

  item.appendChild(heading);
  item.appendChild(text);

  if (url) {
    try {
      const parsedUrl = new URL(url);

      if (parsedUrl.protocol === "https:") {
        const link = document.createElement("a");
        link.href = parsedUrl.href;
        link.textContent = linkLabel || "Open Link";
        link.target = "_blank";
        link.rel = "noopener noreferrer";

        item.appendChild(link);
      }
    } catch (error) {
      console.warn("Invalid resource URL:", error);
    }
  }

  container.appendChild(item);
}



async function loadMemberContent() {

  showMessage(announcementsList, "Loading announcements...");
  showMessage(resourcesList, "Loading resources...");

  try {

    const announcementSnapshot = await getDocs(
      collection(db, "announcements")
    );

    announcementsList.replaceChildren();

    if (announcementSnapshot.empty) {
      showMessage(
        announcementsList,
        "There are no announcements yet."
      );
    } else {
      announcementSnapshot.forEach((item) => {
        const data = item.data();

        addItem(
          announcementsList,
          data.title,
          data.message || data.body,
          data.url,
          "Open Link"
        );
      });
    }

    const resourceSnapshot = await getDocs(
      collection(db, "resources")
    );

    resourcesList.replaceChildren();

    if (resourceSnapshot.empty) {
      showMessage(
        resourcesList,
        "There are no member resources yet."
      );
    } else {
      resourceSnapshot.forEach((item) => {
        const data = item.data();

        addItem(
          resourcesList,
          data.title,
          data.description,
          data.url,
          "Open Resource"
        );
      });
    }

  } catch (error) {

    console.error("Content loading error:", error);

    showMessage(
      announcementsList,
      "Unable to load announcements. Please try again later."
    );

    showMessage(
      resourcesList,
      "Unable to load resources. Please try again later."
    );
  }
}

onAuthStateChanged(auth, async (user) => {

  if (!user) {
    window.location.replace("/login/");
    return;
  }

  if (!user.emailVerified) {
    await signOut(auth);
    window.location.replace("/login/");
    return;
  }

  try {

    const memberRef = doc(db, "members", user.uid);
    const memberSnapshot = await getDoc(memberRef);

    if (!memberSnapshot.exists()) {
      await signOut(auth);
      window.location.replace("/login/");
      return;
    }

    const member = memberSnapshot.data();

    if (member.status !== "approved") {
      await signOut(auth);
      window.location.replace("/login/");
      return;
    }

    welcome.textContent =
      "Welcome, " + (member.fullName || user.email);

    status.textContent = "Approved";

    await loadMemberContent();

  } catch (error) {

    console.error("Member dashboard error:", error);

    showMessage(
      welcome,
      "We could not verify your membership. Please try again."
    );

    await signOut(auth);
    window.location.replace("/login/");
  }

});

logoutButton.addEventListener("click", async () => {

  try {
    await signOut(auth);
    window.location.replace("/login/");
  } catch (error) {
    console.error("Sign-out error:", error);
    alert("Unable to sign out. Please try again.");
  }

});

</script>
