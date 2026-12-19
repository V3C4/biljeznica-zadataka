// ===== Firebase (modularni SDK 10.14.0) =====
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.14.0/firebase-app.js";
import {
  getAuth, GoogleAuthProvider, FacebookAuthProvider,
  signInWithPopup, signOut, onAuthStateChanged
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-auth.js";
import {
  getFirestore, collection, addDoc, updateDoc, deleteDoc, doc,
  onSnapshot, query, orderBy, serverTimestamp
} from "https://www.gstatic.com/firebasejs/10.14.0/firebase-firestore.js";
import { firebaseConfig, ENABLE_FACEBOOK } from "./firebase-config.js";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
const db = getFirestore(app);

const $ = (id) => document.getElementById(id);
let currentUser = null;   // trenutno prijavljeni korisnik
let unsubscribe = null;   // zaustavlja slušanje Firestorea pri odjavi
let todos = [];           // zadaci prijavljenog korisnika
let filter = "all";       // all | active | done

// ===== Prijava i odjava =====
const AUTH_ERRORS = {
  "auth/popup-blocked": "Preglednik je blokirao skočni prozor. Dozvoli popup i pokušaj ponovo.",
  "auth/unauthorized-domain": "Ova domena nije u Authorized domains (Firebase konzola → Authentication → Settings).",
  "auth/account-exists-with-different-credential": "Račun s ovim emailom već postoji uz drugu metodu prijave. Prijavi se Googleom."
};

async function login(provider) {
  $("auth-error").textContent = "";
  try {
    await signInWithPopup(auth, provider);
  } catch (err) {
    if (err.code === "auth/popup-closed-by-user" || err.code === "auth/cancelled-popup-request") return;
    $("auth-error").textContent = AUTH_ERRORS[err.code] || "Prijava nije uspjela: " + err.message;
  }
}

$("google-btn").addEventListener("click", () => login(new GoogleAuthProvider()));
if (ENABLE_FACEBOOK) {
  $("facebook-btn").hidden = false;
  $("facebook-btn").addEventListener("click", () => login(new FacebookAuthProvider()));
}
$("logout-btn").addEventListener("click", () => signOut(auth));

// Pokreće se pri učitavanju stranice i svaki put kad se stanje prijave promijeni
onAuthStateChanged(auth, (user) => {
  currentUser = user;
  $("login-section").hidden = !!user;
  $("app-section").hidden = !user;
  $("user-box").hidden = !user;

  if (unsubscribe) { unsubscribe(); unsubscribe = null; }
  todos = [];
  render();

  if (user) {
    $("user-name").textContent = user.displayName || "Korisnik";   // textContent = bez XSS rizika
    $("user-email").textContent = user.email || "";
    $("user-photo").hidden = !user.photoURL;
    $("user-photo").src = user.photoURL || "";
    listenTodos(user.uid);
  }
});

// ===== Zadaci (Firestore: users/{uid}/todos/{id}) =====
const todosRef = (uid) => collection(db, "users", uid, "todos");
const todoRef = (id) => doc(db, "users", currentUser.uid, "todos", id);
const showError = (msg) => { $("app-error").textContent = msg; };
const run = (promise) => promise.catch((err) => showError("Greška: " + err.message));

function listenTodos(uid) {
  const q = query(todosRef(uid), orderBy("createdAt", "desc"));
  unsubscribe = onSnapshot(
    q,
    (snap) => {
      showError("");
      todos = snap.docs.map((d) => ({ id: d.id, ...d.data() }));
      render();
    },
    (err) => showError("Zadaci se ne mogu učitati: " + err.message)
  );
}

$("todo-form").addEventListener("submit", (e) => {
  e.preventDefault();
  const input = $("todo-input");
  const text = input.value.trim();
  if (!text || !currentUser) return;
  input.value = "";
  run(addDoc(todosRef(currentUser.uid), { text, done: false, createdAt: serverTimestamp() }));
});

$("todo-list").addEventListener("change", (e) => {
  if (e.target.matches("input[type=checkbox]")) {
    run(updateDoc(todoRef(e.target.dataset.id), { done: e.target.checked }));
  }
});

$("todo-list").addEventListener("click", (e) => {
  const btn = e.target.closest(".delete");
  if (btn) run(deleteDoc(todoRef(btn.dataset.id)));
});

$("filters").addEventListener("click", (e) => {
  const btn = e.target.closest("button[data-filter]");
  if (!btn) return;
  filter = btn.dataset.filter;
  document.querySelectorAll("#filters button").forEach((b) => b.classList.toggle("active", b === btn));
  render();
});

// ===== Prikaz =====
function render() {
  const list = $("todo-list");
  list.replaceChildren();

  const visible = todos.filter((t) =>
    filter === "all" || (filter === "done" ? t.done : !t.done)
  );

  for (const t of visible) {
    const li = document.createElement("li");
    li.className = t.done ? "done" : "";

    const cb = document.createElement("input");
    cb.type = "checkbox";
    cb.checked = !!t.done;
    cb.dataset.id = t.id;
    cb.setAttribute("aria-label", "Označi zadatak kao završen");

    const span = document.createElement("span");
    span.textContent = t.text;

    const del = document.createElement("button");
    del.className = "delete";
    del.dataset.id = t.id;
    del.textContent = "Obriši";
    del.setAttribute("aria-label", "Obriši zadatak: " + t.text);

    li.append(cb, span, del);
    list.append(li);
  }

  $("empty-msg").hidden = visible.length > 0;
  const left = todos.filter((t) => !t.done).length;
  $("counter").textContent = todos.length ? `Preostalo: ${left} od ${todos.length}` : "";
}
