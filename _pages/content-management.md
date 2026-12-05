---
layout: single
title: "Temporary & Unpublished Content"
permalink: /content-management/
author_profile: false
share: false
---

<link rel="stylesheet" href="{{ '/assets/css/committee-workspace.css' | relative_url }}">

<div class="content-management-page">

  <nav class="member-page-navigation" aria-label="Members area navigation">
    <a href="{{ '/members/' | relative_url }}">Members Area</a>
    <a href="{{ '/committee-workspace/' | relative_url }}">Committee Workspace</a>
    <a href="{{ '/calendar/' | relative_url }}">Foundation Calendar</a>
    <a href="{{ '/scheduler/' | relative_url }}">Meeting Scheduler</a>
  </nav>

  <p>
    <a href="{{ '/members/' | relative_url }}">← Back to Members Area</a>
  </p>

  <h2>Temporary & Unpublished Content</h2>

  <p>
    Create and manage draft announcements, proposed programs,
    committee updates, events, and other Foundation content.
  </p>

  <div id="content-management-status" role="status" aria-live="polite">
    Checking administrator access...
  </div>

  <section id="content-management-form-container" style="display:none;">

    <h3 id="content-form-heading">Create New Content</h3>

    <form id="temporary-content-form">

      <label for="content-title">Content Title</label>
      <input
        id="content-title"
        type="text"
        maxlength="150"
        required
        placeholder="Enter a title"
      >

      <label for="content-summary">Short Summary</label>
      <textarea
        id="content-summary"
        rows="3"
        maxlength="500"
        required
        placeholder="Write a short summary"
      ></textarea>

      <label for="content-body">Full Content</label>
      <textarea
        id="content-body"
        rows="10"
        required
        placeholder="Write the full announcement, update, or information here"
      ></textarea>

      <label for="content-category">Content Category</label>
      <select id="content-category" required>
        <option value="announcement">Announcement</option>
        <option value="program">Program or Initiative</option>
        <option value="event">Proposed Event</option>
        <option value="committee">Committee Update</option>
        <option value="scholarship">Scholarship Information</option>
        <option value="policy">Policy or Document</option>
        <option value="other">Other</option>
      </select>

      <label for="content-visibility">Who can see this content?</label>
      <select id="content-visibility" required>
        <option value="draft">Draft — Administrators Only</option>
        <option value="members">Members Preview — Approved Members</option>
      </select>

      <div class="content-form-actions">
        <button id="content-submit-button" type="submit">
          Save Content
        </button>

        <button
          id="content-cancel-button"
          type="button"
          style="display:none;"
        >
          Cancel Editing
        </button>
      </div>

    </form>

  </section>

  <hr>

  <section>
    <h3>Existing Temporary Content</h3>
    <p>
      Review, edit, or delete content that has already been created.
    </p>

    <div id="temporary-content-list" style="display:none;">
      Loading content...
    </div>
  </section>

</div>

<script type="module">

import {
  auth,
  db
} from "{{ '/assets/js/firebase-config.js' | relative_url }}";

import {
  initializeContentManagement
} from "{{ '/assets/js/content-management.js' | relative_url }}";

initializeContentManagement(auth, db);

</script>
