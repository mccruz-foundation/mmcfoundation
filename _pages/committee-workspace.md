---
layout: single
title: "Committee Workspace"
permalink: /committee-workspace/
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

<div class="committee-workspace">

  <div class="workspace-header">
    <div>
      <h2>Foundation Committee Workspace</h2>
      <p>Welcome to the Foundation's collaborative workspace. Select your committee to access its posts, meeting notes, plans, and shared resources.</p>
    </div>
  </div>

  <div id="workspace-status" class="workspace-status">
    Verifying your membership...
  </div>

  <div id="workspace-content" style="display:none;">

    <div class="workspace-intro">
      <h3>Your Committees</h3>
      <p>Select a committee below to enter its private workspace.</p>
    </div>

    <div id="committee-grid" class="committee-grid"></div>

    <div class="workspace-notice">
      <strong>Remember:</strong>
      Please keep committee discussions, documents, and planning materials within the appropriate committee workspace.
    </div>

  </div>

</div>

<style>
.committee-workspace {
  max-width: 1100px;
  margin: 30px auto;
  padding: 20px;
}

.workspace-header {
  margin-bottom: 25px;
}

.workspace-header h2 {
  color: #245b43;
  margin-bottom: 10px;
}

.workspace-header p {
  color: #555;
  line-height: 1.7;
}

.workspace-status {
  padding: 15px;
  background: #f3f7f4;
  border-radius: 7px;
  margin: 20px 0;
}

.workspace-intro {
  margin: 30px 0 20px;
}

.committee-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.committee-card {
  border: 1px solid #dedede;
  border-radius: 9px;
  padding: 22px;
  background: #fff;
  transition: transform 0.2s, box-shadow 0.2s;
}

.committee-card:hover {
  transform: translateY(-3px);
  box-shadow: 0 5px 16px rgba(0,0,0,0.09);
}

.committee-card h4 {
  color: #245b43;
  margin: 0 0 10px;
}

.committee-card p {
  color: #666;
  font-size: 14px;
  line-height: 1.6;
  min-height: 45px;
}

.committee-card a {
  display: inline-block;
  background: #e3b341;
  color: #173b2b !important;
  padding: 10px 16px;
  border-radius: 5px;
  font-weight: 700;
  text-decoration: none;
}

.committee-card a:hover {
  background: #f0c65e;
  text-decoration: none;
}

.workspace-notice {
  margin-top: 30px;
  padding: 18px;
  background: #f3f7f4;
  border-left: 4px solid #245b43;
  border-radius: 5px;
  line-height: 1.6;
}

@media (max-width: 650px) {
  .committee-grid {
    grid-template-columns: 1fr;
  }

  .committee-workspace {
    padding: 12px;
  }
}
</style>

<script type="module">

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  auth,
  db
} from "{{ '/assets/js/firebase-config.js' | relative_url }}";

const statusBox = document.getElementById("workspace-status");
const workspaceContent = document.getElementById("workspace-content");
const committeeGrid = document.getElementById("committee-grid");

const committees = [
  {
    id: "scholarship_education",
    name: "Scholarship & Education",
    description: "Scholarship programs, educational initiatives, student support, and academic opportunities.",
    url: "/committees/scholarship-education/"
  },
  {
    id: "outreach",
    name: "Outreach",
    description: "Community engagement, volunteer activities, public service, and outreach programs.",
    url: "/committees/outreach/"
  },
  {
    id: "health",
    name: "Health",
    description: "Health awareness, wellness initiatives, health programs, and community health projects.",
    url: "/committees/health/"
  },
  {
    id: "finance_resource",
    name: "Finance & Resource",
    description: "Financial planning, budgeting, fundraising, resource allocation, and financial reporting.",
    url: "/committees/finance-resource/"
  },
  {
    id: "legal",
    name: "Legal",
    description: "Legal matters, documentation, agreements, governance support, and legal research.",
    url: "/committees/legal/"
  },
  {
    id: "compliance",
    name: "Compliance",
    description: "Policies, organizational requirements, documentation, and compliance monitoring.",
    url: "/committees/compliance/"
  },
  {
    id: "marketing_pr",
    name: "Marketing & PR",
    description: "Communications, branding, social media, publicity, and public relations.",
    url: "/committees/marketing-pr/"
  },
  {
    id: "memberships_strategic_partnerships",
    name: "Memberships & Strategic Partnerships",
    description: "Member engagement, recruitment, partnerships, and organizational development.",
    url: "/committees/memberships-strategic-partnerships/"
  }
];

function showStatus(message) {
  statusBox.textContent = message;
}

function renderCommittees(member, isAdmin) {

  committeeGrid.replaceChildren();

  const assignedCommittee = member.membershipType;

  const isBoard = member.role === "board";
  const isOfficer = member.role === "officer";

  const accessibleCommittees = committees.filter(committee => {

    if (isAdmin || isBoard) {
      return true;
    }

    if (isOfficer) {
      return true;
    }

    return assignedCommittee === committee.id;
  });

  if (accessibleCommittees.length === 0) {
    showStatus("No committee has been assigned to your membership yet.");
    return;
  }

  accessibleCommittees.forEach(committee => {

    const card = document.createElement("div");
    card.className = "committee-card";

    const heading = document.createElement("h4");
    heading.textContent = committee.name;

    const description = document.createElement("p");
    description.textContent = committee.description;

    const link = document.createElement("a");
    link.href = committee.url;
    link.textContent = "Open Committee Workspace";

    card.appendChild(heading);
    card.appendChild(description);
    card.appendChild(link);

    committeeGrid.appendChild(card);
  });

  workspaceContent.style.display = "block";
  statusBox.style.display = "none";
}

onAuthStateChanged(auth, async user => {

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

    const token = await user.getIdTokenResult(true);
    const isAdmin = token.claims.admin === true;

    const memberSnapshot = await getDoc(
      doc(db, "members", user.uid)
    );

    if (!memberSnapshot.exists()) {
      await signOut(auth);
      window.location.replace("/login/");
      return;
    }

    const member = memberSnapshot.data();

    if (member.status !== "approved" && !isAdmin) {
      await signOut(auth);
      window.location.replace("/login/");
      return;
    }

    renderCommittees(member, isAdmin);

  } catch (error) {

    console.error("Committee workspace error:", error);

    showStatus(
      "Unable to verify your membership. Please try again later."
    );
  }

});

</script>
