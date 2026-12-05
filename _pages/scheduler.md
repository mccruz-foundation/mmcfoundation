---
title: "Meeting Scheduler"
permalink: /scheduler/
layout: single
author_profile: false
---

<div id="scheduler-status">Checking membership access...</div>

<div id="scheduler-content" style="display:none;">
  <h2>Meeting Scheduler</h2>
  <p>View upcoming scheduling polls and submit your availability.</p>

  <div id="poll-list">
    <p>Loading scheduling polls...</p>
  </div>
</div>

<script type="module">
import { auth, db } from "/assets/js/firebase-config.js";
import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";
import {
  collection,
  doc,
  getDoc,
  getDocs,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

const statusBox = document.getElementById("scheduler-status");
const content = document.getElementById("scheduler-content");

onAuthStateChanged(auth, async (user) => {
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
    const pollList = document.getElementById("poll-list");

    pollList.replaceChildren();

    if (pollsSnapshot.empty) {
      pollList.textContent = "There are no scheduling polls yet.";
      return;
    }

    pollsSnapshot.forEach((pollDoc) => {
      const data = pollDoc.data();
      const item = document.createElement("div");

      const heading = document.createElement("h3");
      heading.textContent = data.title || "Untitled Poll";

      const description = document.createElement("p");
      description.textContent = data.description || "";

      item.appendChild(heading);
      item.appendChild(description);
      pollList.appendChild(item);
    });

  } catch (error) {
    console.error(error);
    statusBox.textContent = "Unable to load the scheduler. Please try again.";
  }
});
</script>
