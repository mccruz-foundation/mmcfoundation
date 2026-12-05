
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
  onAuthStateChanged,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

export function initializeCommitteeWorkspace(auth, db) {

  const root = document.getElementById("committee-workspace");

  if (!root) return;

  const committeeId = root.dataset.committeeId;
  const committeeName = root.dataset.committeeName;

  const status = document.getElementById("committee-status");
  const contentArea = document.getElementById("committee-content");

  const tabs = [
    { id: "posts", label: "Posts & Discussions" },
    { id: "notes", label: "Meeting Notes & Plans" },
    { id: "resources", label: "Shared Resources" }
  ];

  let currentUser = null;
  let currentMember = null;
  let isAdmin = false;
  let isManager = false;
  let activeTab = "posts";

  function showStatus(message) {
    status.textContent = message;
  }

  function makeElement(tag, className, text) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;

    return element;
  }

  function collectionRef(type) {
    return collection(
      db,
      "committees",
      committeeId,
      type
    );
  }

  function canManageItem(item) {
    return isManager || item.authorId === currentUser.uid;
  }

  function createTabNavigation() {

    const navigation = makeElement("div", "committee-tabs");

    tabs.forEach(tab => {

      const button = makeElement(
        "button",
        activeTab === tab.id ? "committee-tab active" : "committee-tab",
        tab.label
      );

      button.type = "button";

      button.addEventListener("click", () => {
        activeTab = tab.id;
        renderWorkspace();
      });

      navigation.appendChild(button);

    });

    return navigation;
  }

  function createForm() {

    const form = makeElement("form", "committee-form");

    const titleLabel = makeElement("label", "", "Title");
    const titleInput = makeElement("input");
    titleInput.type = "text";
    titleInput.required = true;
    titleInput.maxLength = 150;

    form.appendChild(titleLabel);
    form.appendChild(titleInput);

    let descriptionInput = null;
    let urlInput = null;

    if (activeTab === "resources") {

      const descriptionLabel = makeElement(
        "label",
        "",
        "Description"
      );

      descriptionInput = makeElement("textarea");
      descriptionInput.required = true;
      descriptionInput.maxLength = 2000;

      const urlLabel = makeElement(
        "label",
        "",
        "Document Link (HTTPS)"
      );

      urlInput = makeElement("input");
      urlInput.type = "url";
      urlInput.placeholder = "https://drive.google.com/...";
      urlInput.required = true;

      form.appendChild(descriptionLabel);
      form.appendChild(descriptionInput);
      form.appendChild(urlLabel);
      form.appendChild(urlInput);

    } else {

      const contentLabel = makeElement(
        "label",
        "",
        activeTab === "notes" ? "Meeting Notes / Plan" : "Post Content"
      );

      descriptionInput = makeElement("textarea");
      descriptionInput.required = true;
      descriptionInput.maxLength = 15000;

      form.appendChild(contentLabel);
      form.appendChild(descriptionInput);

    }

    const submitButton = makeElement(
      "button",
      "committee-submit",
      activeTab === "posts"
        ? "Publish Post"
        : activeTab === "notes"
          ? "Save Notes"
          : "Share Resource"
    );

    submitButton.type = "submit";

    form.appendChild(submitButton);

    form.addEventListener("submit", async event => {

      event.preventDefault();

      const title = titleInput.value.trim();
      const description = descriptionInput.value.trim();

      if (!title || !description) return;

      let url = "";

      if (activeTab === "resources") {

        url = urlInput.value.trim();

        try {
          const parsedUrl = new URL(url);

          if (parsedUrl.protocol !== "https:") {
            alert("Please use a secure HTTPS link.");
            return;
          }

        } catch {
          alert("Please enter a valid document link.");
          return;
        }
      }

      submitButton.disabled = true;
      submitButton.textContent = "Saving...";

      try {

        const authorName =
          currentMember.fullName || currentUser.email;

        const data = {
          title,
          authorId: currentUser.uid,
          authorName,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp()
        };

        if (activeTab === "resources") {
          data.description = description;
          data.url = url;
        } else {
          data.content = description;
        }

        await addDoc(
          collectionRef(activeTab),
          data
        );

        await renderWorkspace();

      } catch (error) {

        console.error("Committee save error:", error);
        alert("Unable to save your contribution. Please try again.");

        submitButton.disabled = false;
        submitButton.textContent = "Try Again";

      }

    });

    return form;
  }

  async function editItem(itemId, item) {

    const newTitle = prompt("Edit title:", item.title);

    if (newTitle === null) return;

    const title = newTitle.trim();

    if (!title) {
      alert("A title is required.");
      return;
    }

    const newText = prompt(
      activeTab === "resources" ? "Edit description:" : "Edit content:",
      activeTab === "resources" ? item.description : item.content
    );

    if (newText === null) return;

    const description = newText.trim();

    if (!description) {
      alert("Content cannot be empty.");
      return;
    }

    const changes = {
      title,
      updatedAt: serverTimestamp()
    };

    if (activeTab === "resources") {

      changes.description = description;

      const newUrl = prompt("Edit document URL:", item.url);

      if (newUrl === null) return;

      try {

        const parsedUrl = new URL(newUrl.trim());

        if (parsedUrl.protocol !== "https:") {
          alert("Please use a secure HTTPS link.");
          return;
        }

        changes.url = parsedUrl.href;

      } catch {
        alert("Please enter a valid HTTPS link.");
        return;
      }

    } else {

      changes.content = description;

    }

    try {

      await updateDoc(
        doc(db, "committees", committeeId, activeTab, itemId),
        changes
      );

      await renderWorkspace();

    } catch (error) {

      console.error("Committee edit error:", error);
      alert("Unable to edit this item.");

    }
  }

  async function removeItem(itemId) {

    if (!confirm("Are you sure you want to delete this item?")) {
      return;
    }

    try {

      await deleteDoc(
        doc(db, "committees", committeeId, activeTab, itemId)
      );

      await renderWorkspace();

    } catch (error) {

      console.error("Committee delete error:", error);
      alert("Unable to delete this item.");

    }
  }

  function createItemCard(itemId, item) {

    const card = makeElement("article", "committee-item");

    const heading = makeElement("h4", "", item.title || "Untitled");

    const author = makeElement(
      "p",
      "committee-author",
      "Posted by " + (item.authorName || "Member")
    );

    card.appendChild(heading);
    card.appendChild(author);

    const bodyText = activeTab === "resources"
      ? item.description
      : item.content;

    const body = makeElement(
      "p",
      "committee-item-content",
      bodyText || ""
    );

    card.appendChild(body);

    if (activeTab === "resources" && item.url) {

      try {

        const parsedUrl = new URL(item.url);

        if (parsedUrl.protocol === "https:") {

          const link = makeElement(
            "a",
            "committee-resource-link",
            "Open Shared Resource"
          );

          link.href = parsedUrl.href;
          link.target = "_blank";
          link.rel = "noopener noreferrer";

          card.appendChild(link);

        }

      } catch (error) {
        console.warn("Invalid saved resource URL:", error);
      }

    }

    if (canManageItem(item)) {

      const controls = makeElement("div", "committee-controls");

      const editButton = makeElement(
        "button",
        "committee-edit",
        "Edit"
      );

      editButton.type = "button";

      editButton.addEventListener("click", () => {
        editItem(itemId, item);
      });

      const deleteButton = makeElement(
        "button",
        "committee-delete",
        "Delete"
      );

      deleteButton.type = "button";

      deleteButton.addEventListener("click", () => {
        removeItem(itemId);
      });

      controls.appendChild(editButton);
      controls.appendChild(deleteButton);

      card.appendChild(controls);

    }

    return card;
  }

  async function renderWorkspace() {

    contentArea.replaceChildren();

    contentArea.appendChild(createTabNavigation());
    contentArea.appendChild(createForm());

    const list = makeElement("div", "committee-item-list");

    const loading = makeElement(
      "p",
      "",
      "Loading committee content..."
    );

    list.appendChild(loading);
    contentArea.appendChild(list);

    try {

      const snapshot = await getDocs(
        collectionRef(activeTab)
      );

      list.replaceChildren();

      if (snapshot.empty) {

        list.appendChild(
          makeElement(
            "p",
            "committee-empty",
            "Nothing has been shared here yet. Be the first to contribute!"
          )
        );

        return;
      }

      const items = snapshot.docs
        .map(document => ({
          id: document.id,
          ...document.data()
        }))
        .sort((a, b) => {
          const aTime = a.createdAt?.toMillis?.() || 0;
          const bTime = b.createdAt?.toMillis?.() || 0;
          return bTime - aTime;
        });

      items.forEach(item => {

        list.appendChild(
          createItemCard(item.id, item)
        );

      });

    } catch (error) {

      console.error("Committee loading error:", error);

      list.replaceChildren();

      list.appendChild(
        makeElement(
          "p",
          "committee-error",
          "Unable to load committee content. Please try again."
        )
      );

    }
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

    showStatus("Verifying committee membership...");

    try {

      const token = await user.getIdTokenResult(true);
      isAdmin = token.claims.admin === true;

      const { getDoc, doc } = await import(
        "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js"
      );

      const memberSnapshot = await getDoc(
        doc(db, "members", user.uid)
      );

      if (!memberSnapshot.exists() && !isAdmin) {
        await signOut(auth);
        window.location.replace("/login/");
        return;
      }

      currentMember = memberSnapshot.exists()
        ? memberSnapshot.data()
        : {};

      if (!isAdmin && currentMember.status !== "approved") {
        await signOut(auth);
        window.location.replace("/login/");
        return;
      }

      isManager = isAdmin ||
        ["board", "officer"].includes(currentMember.role);

      if (
        !isManager &&
        currentMember.membershipType !== committeeId
      ) {
        showStatus("You do not have access to this committee.");
        return;
      }

      currentUser = user;

      document.getElementById("committee-heading").textContent =
        committeeName;

      showStatus("");

      status.style.display = "none";
      contentArea.style.display = "block";

      await renderWorkspace();

    } catch (error) {

      console.error("Committee authentication error:", error);

      showStatus(
        "Unable to verify your access. Please try again later."
      );

    }

  });

}
