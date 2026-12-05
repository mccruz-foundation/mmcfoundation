---
layout: single
title: "Member Login"
permalink: /login/
author_profile: false
share: false
---

<div class="membership-container">

  <h2>Member Login</h2>

  <p>Sign in to access your foundation membership account.</p>

  <form id="login-form">

    <label for="email">Email Address</label>
    <input
      type="email"
      id="email"
      autocomplete="email"
      required
    >

    <label for="password">Password</label>
    <input
      type="password"
      id="password"
      autocomplete="current-password"
      required
    >

    <button type="submit" id="login-button">
      Sign In
    </button>

    <p id="login-message" role="status" aria-live="polite"></p>

  </form>

  <p>
    <a href="#" id="forgot-password">Forgot your password?</a>
  </p>

  <p>
    Don't have an account?
    <a href="/register/">Register here</a>.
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

#login-message {
  margin-top: 18px;
  overflow-wrap: anywhere;
}
</style>

<script type="module">

import {
  signInWithEmailAndPassword,
  sendEmailVerification,
  sendPasswordResetEmail,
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

const form = document.getElementById("login-form");
const button = document.getElementById("login-button");
const message = document.getElementById("login-message");

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  const email = document.getElementById("email").value.trim().toLowerCase();
  const password = document.getElementById("password").value;

  button.disabled = true;
  button.textContent = "Signing in...";
  message.textContent = "";

  try {
    const credential = await signInWithEmailAndPassword(
      auth,
      email,
      password
    );

    const user = credential.user;

    if (!user.emailVerified) {
      try {
        await sendEmailVerification(user);
        message.textContent =
          "Please verify your email. We have sent another verification link.";
      } catch (emailError) {
        message.textContent =
          "Your email is not verified. Please check your inbox or contact the foundation.";
      }

      await signOut(auth);
      return;
    }

    const memberRef = doc(db, "members", user.uid);
    const memberSnapshot = await getDoc(memberRef);

    if (!memberSnapshot.exists()) {
      await signOut(auth);
      message.textContent =
        "Your membership profile could not be found. Please contact the foundation.";
      return;
    }

    const member = memberSnapshot.data();

    if (member.status === "pending") {
      await signOut(auth);
      message.textContent =
        "Your membership application is awaiting administrator approval.";
      return;
    }

    if (member.status === "rejected") {
      await signOut(auth);
      message.textContent =
        "Your membership application was not approved. Please contact the foundation.";
      return;
    }

    if (member.status === "suspended") {
      await signOut(auth);
      message.textContent =
        "Your membership is currently suspended. Please contact the foundation.";
      return;
    }

    if (member.status !== "approved") {
      await signOut(auth);
      message.textContent =
        "Your membership status could not be confirmed. Please contact the foundation.";
      return;
    }

    window.location.assign("/members/");

  } catch (error) {
    console.error("Login error:", error);

    message.textContent =
      error.code === "auth/invalid-credential"
        ? "Incorrect email address or password."
        : error.code === "auth/too-many-requests"
        ? "Too many attempts. Please wait and try again."
        : "Unable to sign in. Please try again.";

  } finally {
    button.disabled = false;
    button.textContent = "Sign In";
  }
});

document.getElementById("forgot-password").addEventListener(
  "click",
  async (event) => {
    event.preventDefault();

    const email = document.getElementById("email").value.trim();

    if (!email) {
      message.textContent =
        "Please enter your email address first.";
      return;
    }

    try {
      await sendPasswordResetEmail(auth, email);
      message.textContent =
        "If this email belongs to an account, a password reset email will be sent.";
    } catch (error) {
      console.error("Password reset error:", error);
      message.textContent =
        "We could not process your password reset request. Please try again.";
    }
  }
);

</script>
