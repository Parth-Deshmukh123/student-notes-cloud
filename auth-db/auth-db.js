import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.0/firebase-app.js";
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-auth.js";
import {
  getFirestore,
  collection,
  addDoc,
  onSnapshot,
  query,
  orderBy,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.12.0/firebase-firestore.js";

// TODO: Replace with your actual Firebase Project Config from Firebase Console
const firebaseConfig = {
  apiKey: "AIzaSyB0NTUt68XiFiKdYpYIjDJRm_AWfHHM_LA",
  authDomain: "cloud-based-project-1-197d2.firebaseapp.com",
  projectId: "cloud-based-project-1-197d2",
  storageBucket: "cloud-based-project-1-197d2.firebasestorage.app",
  messagingSenderId: "Y913289664412",
  appId: "1:913289664412:web:b6b7ef119b3a9adc1d5a59"
};

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");
const authStatus = document.getElementById("auth-status");
const loggedOutView = document.getElementById("logged-out-view");
const loggedInView = document.getElementById("logged-in-view");
const userEmailSpan = document.getElementById("user-email");
const notesList = document.getElementById("notes-list");

const noteTitleInput = document.getElementById("note-title");
const noteContentInput = document.getElementById("note-content");
const publishBtn = document.getElementById("publish-btn");
const publishStatus = document.getElementById("publish-status");

document.getElementById("signup-btn").addEventListener("click", async () => {
  try {
    await createUserWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
    authStatus.textContent = "✅ Account created & logged in!";
  } catch (err) {
    authStatus.textContent = "❌ Error: " + err.message;
  }
});

document.getElementById("login-btn").addEventListener("click", async () => {
  try {
    await signInWithEmailAndPassword(auth, emailInput.value, passwordInput.value);
    authStatus.textContent = "✅ Logged in successfully!";
  } catch (err) {
    authStatus.textContent = "❌ Error: " + err.message;
  }
});

document.getElementById("logout-btn").addEventListener("click", () => signOut(auth));

onAuthStateChanged(auth, (user) => {
  if (user) {
    loggedOutView.style.display = "none";
    loggedInView.style.display = "block";
    userEmailSpan.textContent = user.email;
  } else {
    loggedOutView.style.display = "block";
    loggedInView.style.display = "none";
  }
});

publishBtn.addEventListener("click", async () => {
  const user = auth.currentUser;
  const title = noteTitleInput.value.trim();
  const content = noteContentInput.value.trim();

  if (!user) {
    publishStatus.textContent = "⚠️ Please log in first before publishing.";
    return;
  }
  if (!title || !content) {
    publishStatus.textContent = "⚠️ Please enter both a title and content/link.";
    return;
  }

  try {
    publishStatus.textContent = "⏳ Saving note to cloud database...";
    
    await addDoc(collection(db, "notes"), {
      title: title,
      content: content,
      uploadedBy: user.email,
      createdAt: serverTimestamp()
    });

    publishStatus.textContent = "✅ Note published successfully to database!";
    noteTitleInput.value = "";
    noteContentInput.value = "";
  } catch (err) {
    publishStatus.textContent = "❌ Failed: " + err.message;
  }
});

const notesQuery = query(collection(db, "notes"), orderBy("createdAt", "desc"));
onSnapshot(notesQuery, (snapshot) => {
  notesList.innerHTML = "";
  if (snapshot.empty) {
    notesList.innerHTML = "<li>No notes published yet. Be the first!</li>";
    return;
  }
  snapshot.forEach((doc) => {
    const data = doc.data();
    const li = document.createElement("li");
    li.innerHTML = `
      <strong>📌 ${data.title}</strong>
      <div class="note-body">${data.content}</div>
      <div class="note-meta">Published by: ${data.uploadedBy}</div>
    `;
    notesList.appendChild(li);
  });
});