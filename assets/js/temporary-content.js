import {
  collection,
  getDocs,
  query,
  where,
  doc,
  getDoc
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

export function initializeTemporaryContent(auth, db) {
  const status = document.getElementById("temporary-content-status");
  const list = document.getElementById("temporary-content-list");

  function showStatus(message, isError = false) {
    status.textContent = message;
    status.style.display = "block";
    status.style.color = isError ? "#b42318" : "#216e39";
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) {
      element.className = className;
    }

    if (text !== undefined) {
      element.textContent = text;
    }

    return element;
  }

  function formatDate(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== "function") {
      return "Date unavailable";
    }

    return timestamp.toDate().toLocaleString();
  }

  function renderContent(items) {
    list.replaceChildren();

    if (items.length === 0) {
      list.appendChild(
        makeElement(
          "p",
          "content-empty",
          "There are currently no members-only previews available."
        )
      );
      return;
    }

    items.forEach(item => {
      const card = makeElement("article", "temporary-content-card");

      const heading = makeElement("h2", "preview-title", item.title || "Untitled");
      const summary = makeElement("p", "preview-summary", item.summary || "");
      const category = makeElement(
        "p",
        "content-category",
        "Category: " + (item.category || "Other")
      );

      const date = makeElement(
        "p",
        "content-date",
        "Last updated: " + formatDate(item.updatedAt)
      );

      const body = makeElement(
        "div",
        "preview-body",
        item.body || ""
      );

      card.append(
        heading,
        summary,
        category,
        date,
        body
      );

      list.appendChild(card);
    });
  }

  onAuthStateChanged(auth, async user => {
    list.replaceChildren();

    if (!user) {
      showStatus("Please sign in to view members-only content.", true);
      return;
    }

    if (!user.emailVerified) {
      showStatus(
        "Please verify your email address before viewing members-only content.",
        true
      );
      return;
    }

    showStatus("Checking your membership...");

    try {
      const memberSnapshot = await getDoc(
        doc(db, "members", user.uid)
      );

      if (!memberSnapshot.exists()) {
        showStatus("Your membership profile could not be found.", true);
        return;
      }

      const member = memberSnapshot.data();

      if (member.status !== "approved") {
        showStatus(
          "Your membership is not approved yet. Please contact the Foundation administrator.",
          true
        );
        return;
      }

      showStatus("Loading members-only content...");

      // Firestore rules require this query to limit results
      // to documents whose visibility is "members".
      const membersQuery = query(
        collection(db, "temporaryContent"),
        where("visibility", "==", "members")
      );

      const snapshot = await getDocs(membersQuery);

      const items = snapshot.docs
        .map(item => ({
          id: item.id,
          ...item.data()
        }))
        .sort((a, b) => {
          const dateA = a.updatedAt?.toMillis?.() || 0;
          const dateB = b.updatedAt?.toMillis?.() || 0;
          return dateB - dateA;
        });

      renderContent(items);

      status.style.display = "none";

    } catch (error) {
      console.error("Unable to load members-only content:", error);

      showStatus(
        "Unable to load the members preview. Please try again or contact the administrator.",
        true
      );
    }
  });
}
