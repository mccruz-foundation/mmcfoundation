---
layout: single
title: "Scholarship & Education Committee"
permalink: /committees/scholarship-education/
author_profile: false
share: false
---

<link rel="stylesheet" href="{{ '/assets/css/committee-workspace.css' | relative_url }}">

<div class="committee-workspace-page">

  <p>
    <a href="/committee-workspace/">← Back to Committee Workspace</a>
  </p>

  <h2 id="committee-heading">Scholarship & Education</h2>

  <p class="committee-intro">
    Share scholarship updates, educational initiatives, meeting notes, plans, and committee resources.
  </p>

  <div id="committee-status">
    Checking your membership...
  </div>

  <div id="committee-content" style="display:none;"></div>

</div>

<script type="module">

import {
  auth,
  db
} from "{{ '/assets/js/firebase-config.js' | relative_url }}";

import {
  initializeCommitteeWorkspace
} from "{{ '/assets/js/committee-workspace.js' | relative_url }}";

const workspace = document.querySelector(".committee-workspace-page");

const root = document.createElement("div");

root.id = "committee-workspace";
root.dataset.committeeId = "scholarship_education";
root.dataset.committeeName = "Scholarship & Education";

workspace.appendChild(root);

initializeCommitteeWorkspace(auth, db);

</script>
