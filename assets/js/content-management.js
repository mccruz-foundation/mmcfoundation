import {
  collection,
  getDocs,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

export function initializeContentManagement(auth, db) {
  const status = document.getElementById("content-management-status");
  const form = document.getElementById("temporary-content-form");
  const list = document.getElementById("temporary-content-list");
  const formHeading = document.getElementById("content-form-heading");
  const submitButton = document.getElementById("content-submit-button");
  const cancelButton = document.getElementById("content-cancel-button");

  let currentUser = null;
  let editingId = null;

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

  function resetForm() {
    form.reset();
    editingId = null;
    formHeading.textContent = "Create New Content";
    submitButton.textContent = "Save Content";
    cancelButton.style.display = "none";
  }

  function formatDate(timestamp) {
    if (!timestamp || typeof timestamp.toDate !== "function") {
      return "Not available";
    }

    return timestamp.toDate().toLocaleString();
  }

  async function loadContent() {
    list.replaceChildren();

    try {
      const snapshot = await getDocs(
        collection(db, "temporaryContent")
      );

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

      if (items.length === 0) {
        list.appendChild(
          makeElement(
            "p",
            "content-empty",
            "No temporary content has been created yet."
          )
        );
        return;
      }

      items.forEach(item => {
        const card = makeElement("article", "temporary-content-card");

        const heading = makeElement("h3", "", item.title);
        const summary = makeElement("p", "", item.summary);
        const category = makeElement(
          "p",
          "content-category",
          "Category: " + item.category
        );

        const visibility = makeElement(
          "span",
          "content-status " + item.visibility,
          item.visibility === "members" ? "Members Preview" : "Draft"
        );

        const date = makeElement(
          "p",
          "content-date",
          "Last updated: " + formatDate(item.updatedAt)
        );

        const author = makeElement(
          "p",
          "content-author",
          "Created by: " + (item.createdByName || "Administrator")
        );

        const actions = makeElement("div", "content-actions");

        const editButton = makeElement("button", "content-edit-button", "Edit");
        editButton.type = "button";
        editButton.addEventListener("click", () => editContent(item));

        const deleteButton = makeElement(
          "button",
          "content-delete-button",
          "Delete"
        );
        deleteButton.type = "button";
        deleteButton.addEventListener("click", () => removeContent(item));

        actions.append(editButton, deleteButton);
        card.append(
          heading,
          summary,
          category,
          visibility,
          date,
          author,
          actions
        );

        list.appendChild(card);
      });

    } catch (error) {
      console.error("Unable to load temporary content:", error);
      showStatus(
        "Unable to load content. Check your Firestore rules and connection.",
        true
      );
    }
  }

  function editContent(item) {
    editingId = item.id;

    document.getElementById("content-title").value = item.title || "";
    document.getElementById("content-summary").value = item.summary || "";
    document.getElementById("content-body").value = item.body || "";
    document.getElementById("content-category").value = item.category || "announcement";
    document.getElementById("content-visibility").value = item.visibility || "draft";

    formHeading.textContent = "Edit Content";
    submitButton.textContent = "Save Changes";
    cancelButton.style.display = "inline-block";

    form.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }

  async function removeContent(item) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${item.title}"? This cannot be undone.`
    );

    if (!confirmed) {
      return;
    }

    try {
      await deleteDoc(doc(db, "temporaryContent", item.id));

      showStatus("Content deleted successfully.");
      if (editingId === item.id) {
        resetForm();
      }

      await loadContent();

    } catch (error) {
      console.error("Unable to delete content:", error);
      showStatus("Unable to delete content. Please try again.", true);
    }
  }

  form.addEventListener("submit", async event => {
    event.preventDefault();

    const title = document.getElementById("content-title").value.trim();
    const summary = document.getElementById("content-summary").value.trim();
    const body = document.getElementById("content-body").value.trim();
    const category = document.getElementById("content-category").value;
    const visibility = document.getElementById("content-visibility").value;

    if (!title || !summary || !body) {
      showStatus("Please complete the title, summary, and content fields.", true);
      return;
    }

    if (!["draft", "members"].includes(visibility)) {
      showStatus("Please select a valid visibility setting.", true);
      return;
    }

    submitButton.disabled = true;
    submitButton.textContent = "Saving...";

    try {
      if (editingId) {
        await updateDoc(
          doc(db, "temporaryContent", editingId),
          {
            title,
            summary,
            body,
            category,
            visibility,
            updatedAt: serverTimestamp()
          }
        );

        showStatus("Your changes have been saved.");

      } else {
        await addDoc(
          collection(db, "temporaryContent"),
          {
            title,
            summary,
            body,
            category,
            visibility,
            createdBy: currentUser.uid,
            createdByName:
              currentUser.displayName || currentUser.email || "Administrator",
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp()
          }
        );

        showStatus("Your new content has been saved.");
      }

      resetForm();
      await loadContent();

    } catch (error) {
      console.error("Unable to save content:", error);
      showStatus(
        "Unable to save. Check your administrator permissions and Firestore rules.",
        true
      );

    } finally {
      submitButton.disabled = false;
      submitButton.textContent = editingId ? "Save Changes" : "Save Content";
    }
  });

  cancelButton.addEventListener("click", () => {
    resetForm();
    showStatus("Editing cancelled.");
  });

  onAuthStateChanged(auth, async user => {
    if (!user) {
      showStatus("Please sign in as an administrator to access this page.", true);
      form.style.display = "none";
      list.style.display = "none";
      return;
    }

    try {
      const tokenResult = await user.getIdTokenResult(true);

      if (tokenResult.claims.admin !== true) {
        showStatus("Access denied. This page is for administrators only.", true);
        form.style.display = "none";
        list.style.display = "none";
        return;
      }

      currentUser = user;
      form.style.display = "block";
      list.style.display = "block";

      showStatus("Administrator access confirmed.");
      await loadContent();

    } catch (error) {
      console.error("Unable to verify administrator:", error);
      showStatus("Unable to verify administrator access.", true);
      form.style.display = "none";
      list.style.display = "none";
    }
  });
}
