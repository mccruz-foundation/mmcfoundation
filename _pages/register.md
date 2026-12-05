
---
layout: single
title: "Member Registration"
permalink: /register/
author_profile: false
share: false
---

<div class="membership-container">
  <h2>Create Your Member Account</h2>

  <p>
    Complete this form to apply for membership
    with M&M Cruz BEACON Foundation, Inc.
  </p>

  <form id="register-form">

    <label for="fullName">Full Name</label>
    <input
      type="text"
      id="fullName"
      name="fullName"
      autocomplete="name"
      required
      maxlength="100"
    >

    <label for="email">Email Address</label>
    <input
      type="email"
      id="email"
      name="email"
      autocomplete="email"
      required
    >

    <label for="password">Password</label>
    <input
      type="password"
      id="password"
      name="password"
      autocomplete="new-password"
      minlength="8"
      required
    >

    <label for="confirmPassword">Confirm Password</label>
    <input
      type="password"
      id="confirmPassword"
      name="confirmPassword"
      autocomplete="new-password"
      minlength="8"
      required
    >

    <button type="submit" id="register-button">
      Create Account
    </button>

    <p id="register-message" role="status" aria-live="polite"></p>

  </form>

  <p>
    Already registered?
    <a href="/login/">Log in here</a>.
  </p>
</div>

<style>
.membership-container {
  max-width: 520px;
  margin: 35px auto;
  padding: 30px;
  background: #ffffff;
  border: 1px solid #dddddd;
  border-radius: 10px;
}

.membership-container h2 {
  text-align: center;
}

.membership-container label {
  display: block;
  margin-top: 18px;
  font-weight: bold;
}

.membership-container input {
  display: block;
  width: 100%;
  padding: 12px;
  margin-top: 6px;
  border: 1px solid #cccccc;
  border-radius: 5px;
  box-sizing: border-box;
}

.membership-container button {
  display: block;
  width: 100%;
  margin-top: 24px;
  padding: 14px;
  background: #245b43;
  color: white;
  border: none;
  border-radius: 5px;
  cursor: pointer;
  font-size: 16px;
}

.membership-container button:disabled {
  opacity: 0.6;
  cursor: wait;
}

#register-message {
  margin-top: 18px;
  overflow-wrap: anywhere;
}
</style>

<script type="module">
import {
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signOut
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-auth.js";

import {
  doc,
  setDoc,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/13.4.0/firebase-firestore.js";

import {
  auth,
  db
} from "{{ '/assets/js/firebase-config.js' | relative_url }}";

const form = document.getElementById("register-form");
const button = document.getElementById("register-button");
const message = document.getElementById("register-message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const fullName = document.getElementById("fullName").value.trim();
  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;
  const confirmPassword = document.getElementById("confirmPassword").value;

  message.textContent = "";

  if (fullName.length < 2 || fullName.length > 100) {
    message.textContent = "Please enter your full name.";
    return;
  }

  if (password !== confirmPassword) {
    message.textContent = "Your passwords do not match.";
    return;
  }

  if (password.length < 8) {
    message.textContent = "Password must have at least 8 characters.";
    return;
  }

  button.disabled = true;
  button.textContent = "Creating account...";

  let user;

  try {
    const credential = await createUserWithEmailAndPassword(
      auth,
      email,
      password
    );

    user = credential.user;

    await setDoc(doc(db, "members", user.uid), {
      fullName: fullName,
      email: email,
      role: "member",
      status: "pending",
      membershipType: "standard",
      createdAt: serverTimestamp()
    });

  } catch (error) {
    console.error("Registration error:", error);

    message.textContent =
      error.code === "auth/email-already-in-use"
        ? "This email address already has an account. Please log in."
        : error.code === "auth/weak-password"
        ? "Please choose a stronger password."
        : error.code === "auth/invalid-email"
        ? "Please enter a valid email address."
        : "We could not complete registration. Please try again or contact the foundation.";

    button.disabled = false;
    button.textContent = "Create Account";
    return;
  }

  try {
    await sendEmailVerification(user);

    message.textContent =
      "Your account has been created! Please check your email and click the verification link. Your membership is now pending administrator approval.";

    form.reset();

    await signOut(auth);

  } catch (error) {
    console.error("Verification email error:", error);

    message.textContent =
      "Your account was created, but we could not send the verification email. Please contact the foundation for assistance.";
  }

  button.disabled = false;
  button.textContent = "Create Account";
});
</script>
