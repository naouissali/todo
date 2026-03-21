/**
 * ═══════════════════════════════════════
 *  AUTH MODULE — Login / Sign Up
 *  Uses localStorage to store accounts.
 *  Each user's tasks are scoped by email.
 * ═══════════════════════════════════════
 */

/* ── DOM refs ── */
const authScreen    = document.getElementById('auth-screen');
const appWrapper    = document.getElementById('app-wrapper');

const tabLogin      = document.getElementById('tab-login');
const tabSignup     = document.getElementById('tab-signup');
const panelLogin    = document.getElementById('panel-login');
const panelSignup   = document.getElementById('panel-signup');

const loginEmail    = document.getElementById('login-email');
const loginPassword = document.getElementById('login-password');
const loginError    = document.getElementById('login-error');
const loginBtn      = document.getElementById('login-btn');

const signupName    = document.getElementById('signup-name');
const signupEmail   = document.getElementById('signup-email');
const signupPassword= document.getElementById('signup-password');
const signupConfirm = document.getElementById('signup-confirm');
const signupError   = document.getElementById('signup-error');
const signupBtn     = document.getElementById('signup-btn');

const goSignup      = document.getElementById('go-signup');
const goLogin       = document.getElementById('go-login');
const logoutBtn     = document.getElementById('logout-btn');

const userNameEl    = document.getElementById('user-name');
const userEmailEl   = document.getElementById('user-email-disp');
const userAvatarEl  = document.getElementById('user-avatar');

/* ── Current session ── */
let currentUser = null; // { name, email }

/* ── Account storage helpers ── */
function getAccounts() {
  try { return JSON.parse(localStorage.getItem('taski-accounts') || '{}'); }
  catch { return {}; }
}

function saveAccounts(accounts) {
  localStorage.setItem('taski-accounts', JSON.stringify(accounts));
}

/** Simple hash — NOT cryptographic, fine for a demo/local app */
function hashPassword(pw) {
  let hash = 0;
  for (let i = 0; i < pw.length; i++) {
    hash = (Math.imul(31, hash) + pw.charCodeAt(i)) | 0;
  }
  return hash.toString(16);
}

/* ── Session persistence ── */
function saveSession(user) {
  localStorage.setItem('taski-session', JSON.stringify(user));
}

function loadSession() {
  try { return JSON.parse(localStorage.getItem('taski-session')); }
  catch { return null; }
}

function clearSession() {
  localStorage.removeItem('taski-session');
}

/* ── Show / hide error ── */
function showAuthError(el, msg) {
  el.textContent = msg;
  el.hidden = false;
}

function clearAuthError(el) {
  el.hidden = true;
  el.textContent = '';
}

/* ── Tab switching ── */
function showTab(tab) {
  if (tab === 'login') {
    tabLogin.classList.add('active');
    tabSignup.classList.remove('active');
    panelLogin.classList.add('active');
    panelSignup.classList.remove('active');
    tabLogin.setAttribute('aria-selected', 'true');
    tabSignup.setAttribute('aria-selected', 'false');
    clearAuthError(loginError);
    loginEmail.focus();
  } else {
    tabSignup.classList.add('active');
    tabLogin.classList.remove('active');
    panelSignup.classList.add('active');
    panelLogin.classList.remove('active');
    tabSignup.setAttribute('aria-selected', 'true');
    tabLogin.setAttribute('aria-selected', 'false');
    clearAuthError(signupError);
    signupName.focus();
  }
}

tabLogin.addEventListener('click', () => showTab('login'));
tabSignup.addEventListener('click', () => showTab('signup'));
goSignup.addEventListener('click', () => showTab('signup'));
goLogin.addEventListener('click', () => showTab('login'));

/* ── Real-time validation helpers ── */

/** Mark a field as invalid with a message */
function setFieldError(input, msg) {
  input.classList.add('input-error');
  let hint = input.parentElement.querySelector('.field-hint');
  if (!hint) {
    // pw-wrap parent or direct parent
    const container = input.closest('.pw-wrap') || input.parentElement;
    hint = document.createElement('span');
    hint.className = 'field-hint error-hint';
    container.after(hint);
  }
  hint.textContent = msg;
  hint.hidden = false;
}

/** Clear error state from a field */
function clearFieldError(input) {
  input.classList.remove('input-error');
  input.classList.remove('input-valid');
  const container = input.closest('.pw-wrap') || input.parentElement;
  const hint = container.parentElement ? container.parentElement.querySelector('.field-hint') : null;
  if (hint) hint.hidden = true;
}

/** Mark a field as valid */
function setFieldValid(input) {
  input.classList.remove('input-error');
  input.classList.add('input-valid');
  const container = input.closest('.pw-wrap') || input.parentElement;
  const hint = container.parentElement ? container.parentElement.querySelector('.field-hint') : null;
  if (hint) hint.hidden = true;
}

/** Validate login form — returns true if valid */
function validateLoginForm() {
  let valid = true;
  const email = loginEmail.value.trim();
  const pw    = loginPassword.value;

  if (!email) {
    setFieldError(loginEmail, 'Email is required');
    valid = false;
  } else if (!email.includes('@') || !email.includes('.')) {
    setFieldError(loginEmail, 'Enter a valid email address');
    valid = false;
  } else {
    setFieldValid(loginEmail);
  }

  if (!pw) {
    setFieldError(loginPassword, 'Password is required');
    valid = false;
  } else {
    setFieldValid(loginPassword);
  }

  // Toggle button state
  loginBtn.disabled = !valid;
  loginBtn.classList.toggle('btn-disabled', !valid);
  return valid;
}

/** Validate signup form — returns true if valid */
function validateSignupForm() {
  let valid = true;
  const name    = signupName.value.trim();
  const email   = signupEmail.value.trim();
  const pw      = signupPassword.value;
  const confirm = signupConfirm.value;

  if (!name) {
    setFieldError(signupName, 'Name is required');
    valid = false;
  } else {
    setFieldValid(signupName);
  }

  if (!email) {
    setFieldError(signupEmail, 'Email is required');
    valid = false;
  } else if (!email.includes('@') || !email.includes('.')) {
    setFieldError(signupEmail, 'Enter a valid email address');
    valid = false;
  } else {
    setFieldValid(signupEmail);
  }

  if (!pw) {
    setFieldError(signupPassword, 'Password is required');
    valid = false;
  } else if (pw.length < 6) {
    setFieldError(signupPassword, 'Minimum 6 characters');
    valid = false;
  } else {
    setFieldValid(signupPassword);
  }

  if (!confirm) {
    setFieldError(signupConfirm, 'Please confirm your password');
    valid = false;
  } else if (pw && confirm !== pw) {
    setFieldError(signupConfirm, 'Passwords do not match');
    valid = false;
  } else if (pw && confirm === pw) {
    setFieldValid(signupConfirm);
  }

  signupBtn.disabled = !valid;
  signupBtn.classList.toggle('btn-disabled', !valid);
  return valid;
}

/* Attach live validation listeners */
[loginEmail, loginPassword].forEach(el => {
  el.addEventListener('input', () => { clearFieldError(el); validateLoginForm(); });
  el.addEventListener('blur',  () => validateLoginForm());
});

[signupName, signupEmail, signupPassword, signupConfirm].forEach(el => {
  el.addEventListener('input', () => { clearFieldError(el); validateSignupForm(); });
  el.addEventListener('blur',  () => validateSignupForm());
});

/* Start with buttons disabled until forms are touched */
loginBtn.disabled  = true;
loginBtn.classList.add('btn-disabled');
signupBtn.disabled = true;
signupBtn.classList.add('btn-disabled');

/* ── Password visibility toggles ── */
document.querySelectorAll('.pw-toggle').forEach(btn => {
  btn.addEventListener('click', () => {
    const input = document.getElementById(btn.dataset.target);
    input.type = input.type === 'password' ? 'text' : 'password';
    btn.textContent = input.type === 'password' ? '👁' : '🙈';
  });
});

/* ── Sign Up ── */
signupBtn.addEventListener('click', handleSignup);
signupConfirm.addEventListener('keydown', e => { if (e.key === 'Enter') handleSignup(); });

function handleSignup() {
  clearAuthError(signupError);
  signupBtn.disabled = false;
  signupBtn.classList.remove('btn-disabled');
  if (!validateSignupForm()) { signupBtn.disabled = false; signupBtn.classList.remove('btn-disabled'); return; }

  const name    = signupName.value.trim();
  const email   = signupEmail.value.trim().toLowerCase();
  const pw      = signupPassword.value;
  const accounts = getAccounts();

  if (accounts[email]) {
    setFieldError(signupEmail, 'This email is already registered');
    signupBtn.disabled = false;
    signupBtn.classList.remove('btn-disabled');
    return showAuthError(signupError, 'An account with this email already exists.');
  }

  accounts[email] = { name, email, pw: hashPassword(pw) };
  saveAccounts(accounts);
  loginUser({ name, email });
}

/* ── Sign In ── */
loginBtn.addEventListener('click', handleLogin);
loginPassword.addEventListener('keydown', e => { if (e.key === 'Enter') handleLogin(); });

function handleLogin() {
  clearAuthError(loginError);
  // Re-enable button in case it was disabled, to allow manual retry
  loginBtn.disabled = false;
  loginBtn.classList.remove('btn-disabled');
  if (!validateLoginForm()) { loginBtn.disabled = false; loginBtn.classList.remove('btn-disabled'); return; }

  const email = loginEmail.value.trim().toLowerCase();
  const pw    = loginPassword.value;
  const accounts = getAccounts();
  const account  = accounts[email];

  if (!account || account.pw !== hashPassword(pw)) {
    setFieldError(loginEmail, ' ');
    setFieldError(loginPassword, ' ');
    loginEmail.classList.add('input-error');
    loginPassword.classList.add('input-error');
    return showAuthError(loginError, 'Incorrect email or password.');
  }

  clearFieldError(loginEmail);
  clearFieldError(loginPassword);
  loginUser(account);
}

/* ── Enter app ── */
function loginUser(user) {
  currentUser = user;
  saveSession(user);

  // Update sidebar user badge
  userNameEl.textContent   = user.name;
  userEmailEl.textContent  = user.email;
  userAvatarEl.textContent = user.name.charAt(0).toUpperCase();

  // Fade out auth, show app
  authScreen.classList.add('fade-out');
  setTimeout(() => {
    authScreen.hidden = true;
    appWrapper.hidden = false;
    // Init the to-do app for this user
    initApp();
  }, 380);
}

/* ── Logout ── */
logoutBtn.addEventListener('click', () => {
  currentUser = null;
  clearSession();
  tasks = [];
  authScreen.hidden = false;
  authScreen.classList.remove('fade-out');
  appWrapper.hidden = true;
  // Reset login form
  loginEmail.value = '';
  loginPassword.value = '';
  loginEmail.focus();
  showTab('login');
});

/* ── Auto-login from session ── */
(function checkSession() {
  const session = loadSession();
  if (session) {
    loginUser(session);
  } else {
    authScreen.hidden = false;
    loginEmail.focus();
  }
})();

/**
 * ═══════════════════════════════════════════════════════
 *  TASKI — app.js
 *  Full-featured To-Do app with:
 *   - Add / Edit / Delete tasks
 *   - Priority levels (high / medium / low)
 *   - Due dates with overdue & due-soon detection
 *   - Notes field
 *   - Filter: All / Pending / Completed / Priority
 *   - Sort: Date Added / Due Date / Priority / Name
 *   - Search (live filtering)
 *   - Dark / Light mode (persisted)
 *   - localStorage persistence (loads on reload)
 *   - Drag & drop reorder
 *   - Undo delete
 *   - Toast notifications
 *   - Due-date browser notifications (if permitted)
 * ═══════════════════════════════════════════════════════
 */

'use strict';

/* ─────────────────────────────────────────────
   STATE
───────────────────────────────────────────── */
let tasks        = [];       // Array of task objects
let currentFilter = 'all';   // Active filter key
let currentSort   = 'date-added';
let searchQuery   = '';
let deletedTask   = null;    // For undo
let undoTimer     = null;

/* ─────────────────────────────────────────────
   DOM REFERENCES
───────────────────────────────────────────── */
const taskList      = document.getElementById('task-list');
const taskInput     = document.getElementById('task-input');
const addBtn        = document.getElementById('add-btn');
const taskPriority  = document.getElementById('task-priority');
const taskDue       = document.getElementById('task-due');
const taskNotes     = document.getElementById('task-notes');
const searchInput   = document.getElementById('search-input');
const sortSelect    = document.getElementById('sort-select');
const emptyState    = document.getElementById('empty-state');
const taskCount     = document.getElementById('task-count');
const viewTitle     = document.getElementById('view-title');
const viewSubtitle  = document.getElementById('view-subtitle');

// Stats
const sTotalEl   = document.getElementById('s-total');
const sPendingEl = document.getElementById('s-pending');
const sDoneEl    = document.getElementById('s-done');

// Sidebar / mobile
const sidebar        = document.getElementById('sidebar');
const hamburger      = document.getElementById('hamburger');
const sidebarOverlay = document.getElementById('sidebar-overlay');

// Theme
const themeToggle       = document.getElementById('theme-toggle');
const themeToggleMobile = document.getElementById('theme-toggle-mobile');
const themeIcon         = document.getElementById('theme-icon');
const themeLabel        = document.getElementById('theme-label');
const themeIconMobile   = document.getElementById('theme-icon-mobile');

// Filter buttons
const filterBtns = document.querySelectorAll('.filter-btn');

// Modal
const modalBackdrop = document.getElementById('modal-backdrop');
const modalClose    = document.getElementById('modal-close');
const modalCancel   = document.getElementById('modal-cancel');
const modalSave     = document.getElementById('modal-save');
const editTitle     = document.getElementById('edit-title');
const editNotes     = document.getElementById('edit-notes');
const editPriority  = document.getElementById('edit-priority');
const editDue       = document.getElementById('edit-due');

// Toast & undo
const toastEl   = document.getElementById('toast');
const undoBar   = document.getElementById('undo-bar');
const undoBtn   = document.getElementById('undo-btn');
const undoMsg   = document.getElementById('undo-msg');

let editingTaskId = null; // Task currently open in edit modal

/* ─────────────────────────────────────────────
   STORAGE HELPERS
───────────────────────────────────────────── */

/** Load tasks from localStorage */
function loadTasks() {
  try {
    const raw = localStorage.getItem('taski-tasks-' + (currentUser ? currentUser.email : 'guest'));
    tasks = raw ? JSON.parse(raw) : [];
  } catch (e) {
    tasks = [];
  }
}

/** Save tasks to localStorage */
function saveTasks() {
  localStorage.setItem('taski-tasks-' + (currentUser ? currentUser.email : 'guest'), JSON.stringify(tasks));
}

/* ─────────────────────────────────────────────
   TASK CREATION
───────────────────────────────────────────── */

/** Generate a unique ID */
function uid() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
}

/** Create a new task object */
function createTask(title, priority = 'medium', due = '', notes = '') {
  return {
    id:        uid(),
    title:     title.trim(),
    priority,
    due,
    notes:     notes.trim(),
    completed: false,
    createdAt: Date.now(),
    order:     tasks.length, // for drag-drop ordering
  };
}

/** Handle the "Add" button click or Enter key */
function handleAddTask() {
  const title = taskInput.value.trim();
  if (!title) {
    taskInput.classList.add('input-error');
    taskInput.placeholder = 'Task title is required!';
    shakeElement(taskInput);
    taskInput.focus();
    // Auto-clear error state
    taskInput.addEventListener('input', function clearErr() {
      taskInput.classList.remove('input-error');
      taskInput.placeholder = 'What needs to be done?';
      taskInput.removeEventListener('input', clearErr);
    });
    return;
  }
  taskInput.classList.remove('input-error');
  const task = createTask(
    title,
    taskPriority.value,
    taskDue.value,
    taskNotes.value
  );
  tasks.unshift(task); // newest first by default
  saveTasks();
  renderAll();
  // Reset inputs
  taskInput.value  = '';
  taskNotes.value  = '';
  taskDue.value    = '';
  taskPriority.value = 'medium';
  taskInput.focus();
  showToast('Task added ✦');
  scheduleDueNotification(task);
}

/* ─────────────────────────────────────────────
   TASK OPERATIONS
───────────────────────────────────────────── */

/** Toggle completed state */
function toggleTask(id) {
  const task = findTask(id);
  if (!task) return;
  task.completed = !task.completed;
  saveTasks();
  renderAll();
  showToast(task.completed ? 'Marked complete ✓' : 'Marked incomplete');
}

/** Open edit modal */
function openEditModal(id) {
  const task = findTask(id);
  if (!task) return;
  editingTaskId      = id;
  editTitle.value    = task.title;
  editNotes.value    = task.notes || '';
  editPriority.value = task.priority;
  editDue.value      = task.due || '';
  modalBackdrop.classList.add('open');
  modalBackdrop.setAttribute('aria-hidden', 'false');
  editTitle.focus();
}

/** Save changes from modal */
function saveEditModal() {
  if (!editingTaskId) return;
  const task = findTask(editingTaskId);
  if (!task) return;
  const newTitle = editTitle.value.trim();
  if (!newTitle) {
    editTitle.classList.add('input-error');
    editTitle.placeholder = 'Title cannot be empty!';
    shakeElement(editTitle);
    editTitle.focus();
    editTitle.addEventListener('input', function clearErr() {
      editTitle.classList.remove('input-error');
      editTitle.placeholder = '';
      modalSave.disabled = false;
      modalSave.classList.remove('btn-disabled');
      editTitle.removeEventListener('input', clearErr);
    });
    modalSave.disabled = true;
    modalSave.classList.add('btn-disabled');
    return;
  }
  editTitle.classList.remove('input-error');
  modalSave.disabled = false;
  modalSave.classList.remove('btn-disabled');
  task.title    = newTitle;
  task.notes    = editNotes.value.trim();
  task.priority = editPriority.value;
  task.due      = editDue.value;
  saveTasks();
  closeModal();
  renderAll();
  showToast('Task updated ✦');
}

/** Close edit modal */
function closeModal() {
  modalBackdrop.classList.remove('open');
  modalBackdrop.setAttribute('aria-hidden', 'true');
  editingTaskId = null;
}

/** Soft delete — stores for undo */
function deleteTask(id) {
  const idx = tasks.findIndex(t => t.id === id);
  if (idx === -1) return;
  deletedTask = { task: { ...tasks[idx] }, idx };

  // Animate removal
  const el = document.querySelector(`[data-id="${id}"]`);
  if (el) {
    el.classList.add('removing');
    el.addEventListener('animationend', () => {
      tasks.splice(idx, 1);
      saveTasks();
      renderAll();
    }, { once: true });
  } else {
    tasks.splice(idx, 1);
    saveTasks();
    renderAll();
  }

  showUndoBar('Task deleted');

  // Auto-clear undo after 5 seconds
  clearTimeout(undoTimer);
  undoTimer = setTimeout(() => {
    deletedTask = null;
    hideUndoBar();
  }, 5000);
}

/** Restore deleted task */
function undoDelete() {
  if (!deletedTask) return;
  const { task, idx } = deletedTask;
  tasks.splice(idx, 0, task);
  saveTasks();
  deletedTask = null;
  clearTimeout(undoTimer);
  hideUndoBar();
  renderAll();
  showToast('Task restored ✦');
}

/** Utility: find task by id */
function findTask(id) {
  return tasks.find(t => t.id === id);
}

/* ─────────────────────────────────────────────
   FILTERING & SORTING
───────────────────────────────────────────── */

/** Return the filtered + sorted + searched task array */
function getVisibleTasks() {
  let result = [...tasks];

  // Filter
  if (currentFilter === 'completed') {
    result = result.filter(t => t.completed);
  } else if (currentFilter === 'pending') {
    result = result.filter(t => !t.completed);
  } else if (['high', 'medium', 'low'].includes(currentFilter)) {
    result = result.filter(t => t.priority === currentFilter);
  }

  // Search
  if (searchQuery) {
    const q = searchQuery.toLowerCase();
    result = result.filter(t =>
      t.title.toLowerCase().includes(q) ||
      (t.notes && t.notes.toLowerCase().includes(q))
    );
  }

  // Sort
  result.sort((a, b) => {
    switch (currentSort) {
      case 'due-date':
        if (!a.due && !b.due) return 0;
        if (!a.due) return 1;
        if (!b.due) return -1;
        return a.due.localeCompare(b.due);
      case 'priority': {
        const rank = { high: 0, medium: 1, low: 2 };
        return rank[a.priority] - rank[b.priority];
      }
      case 'name':
        return a.title.localeCompare(b.title);
      default: // date-added
        return b.createdAt - a.createdAt;
    }
  });

  return result;
}

/* ─────────────────────────────────────────────
   RENDERING
───────────────────────────────────────────── */

/** Full re-render of task list and stats */
function renderAll() {
  renderStats();
  renderTasks();
}

/** Update sidebar counters */
function renderStats() {
  const total   = tasks.length;
  const done    = tasks.filter(t => t.completed).length;
  const pending = total - done;
  sTotalEl.textContent   = total;
  sPendingEl.textContent = pending;
  sDoneEl.textContent    = done;
}

/** Render the visible task list */
function renderTasks() {
  const visible = getVisibleTasks();

  // Update header text
  const titles = {
    all:       ['All Tasks',       'Organize your day, one task at a time.'],
    pending:   ['Pending',         'Things left to do.'],
    completed: ['Completed',       'Great work so far!'],
    high:      ['High Priority',   'Most urgent tasks.'],
    medium:    ['Medium Priority', 'Normal priority tasks.'],
    low:       ['Low Priority',    'When you get a moment.'],
  };
  const [t, s] = titles[currentFilter] || titles.all;
  viewTitle.textContent    = t;
  viewSubtitle.textContent = s;

  // Task count label
  taskCount.textContent = `${visible.length} task${visible.length !== 1 ? 's' : ''}`;

  // Show/hide empty state
  if (visible.length === 0) {
    taskList.innerHTML = '';
    emptyState.hidden  = false;
    return;
  }
  emptyState.hidden = true;

  // Render items (avoid full re-render if possible — here we do a full clear for simplicity)
  taskList.innerHTML = '';
  visible.forEach(task => {
    taskList.appendChild(buildTaskEl(task));
  });

  // Re-attach drag-drop
  attachDragHandlers();
}

/** Build a <li> element for a task */
function buildTaskEl(task) {
  const li = document.createElement('li');
  li.className = `task-item${task.completed ? ' completed' : ''}`;
  li.setAttribute('data-id', task.id);
  li.setAttribute('data-priority', task.priority);
  li.setAttribute('draggable', 'true');
  li.setAttribute('aria-label', `Task: ${task.title}`);

  const dueMeta  = buildDueMeta(task);
  const priBadge = `<span class="pri-badge ${task.priority}">${task.priority}</span>`;
  const notesMeta = task.notes
    ? `<span class="task-notes">${escapeHTML(task.notes)}</span>`
    : '';

  li.innerHTML = `
    <span class="drag-handle" aria-hidden="true" title="Drag to reorder">⋮⋮</span>
    <div class="task-checkbox-wrap">
      <input
        type="checkbox"
        class="task-checkbox"
        aria-label="Mark ${escapeHTML(task.title)} as ${task.completed ? 'incomplete' : 'complete'}"
        ${task.completed ? 'checked' : ''}
      />
    </div>
    <div class="task-body">
      <p class="task-title">${escapeHTML(task.title)}</p>
      ${notesMeta}
      <div class="task-meta">
        ${priBadge}
        ${dueMeta}
      </div>
    </div>
    <div class="task-actions" role="group" aria-label="Task actions">
      <button class="task-btn edit-btn" aria-label="Edit task" title="Edit">✎</button>
      <button class="task-btn delete-btn" aria-label="Delete task" title="Delete">✕</button>
    </div>
  `;

  // Events
  li.querySelector('.task-checkbox').addEventListener('change', () => toggleTask(task.id));
  li.querySelector('.edit-btn').addEventListener('click', () => openEditModal(task.id));
  li.querySelector('.delete-btn').addEventListener('click', () => deleteTask(task.id));

  return li;
}

/** Build due-date badge HTML */
function buildDueMeta(task) {
  if (!task.due) return '';
  const today   = new Date();
  today.setHours(0, 0, 0, 0);
  const dueDate = new Date(task.due + 'T00:00:00');
  const diff    = (dueDate - today) / (1000 * 60 * 60 * 24); // days

  let cls = '';
  let label = formatDate(task.due);

  if (!task.completed) {
    if (diff < 0)     { cls = 'overdue';  label = `⚠ ${label} (overdue)`; }
    else if (diff <= 2) { cls = 'due-soon'; label = `⏰ ${label}`; }
  }

  return `<span class="task-due ${cls}">${label}</span>`;
}

/** Format YYYY-MM-DD to readable string */
function formatDate(dateStr) {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  return d.toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' });
}

/* ─────────────────────────────────────────────
   DRAG & DROP
───────────────────────────────────────────── */

let dragSrc = null; // The element being dragged

function attachDragHandlers() {
  const items = taskList.querySelectorAll('.task-item');
  items.forEach(item => {
    item.addEventListener('dragstart', onDragStart);
    item.addEventListener('dragover',  onDragOver);
    item.addEventListener('dragleave', onDragLeave);
    item.addEventListener('drop',      onDrop);
    item.addEventListener('dragend',   onDragEnd);
  });
}

function onDragStart(e) {
  dragSrc = this;
  this.classList.add('dragging');
  e.dataTransfer.effectAllowed = 'move';
  e.dataTransfer.setData('text/plain', this.dataset.id);
}

function onDragOver(e) {
  e.preventDefault();
  e.dataTransfer.dropEffect = 'move';
  if (this !== dragSrc) this.classList.add('drag-over');
}

function onDragLeave() {
  this.classList.remove('drag-over');
}

function onDrop(e) {
  e.preventDefault();
  this.classList.remove('drag-over');
  if (dragSrc === this) return;

  const srcId  = dragSrc.dataset.id;
  const destId = this.dataset.id;

  // Reorder in the tasks array (within visible tasks)
  const visibleIds = getVisibleTasks().map(t => t.id);
  const srcVIdx  = visibleIds.indexOf(srcId);
  const destVIdx = visibleIds.indexOf(destId);

  // Map visible indexes back to main tasks array
  const srcGIdx  = tasks.findIndex(t => t.id === srcId);
  const destGIdx = tasks.findIndex(t => t.id === destId);

  if (srcGIdx === -1 || destGIdx === -1) return;

  // Splice
  const [moved] = tasks.splice(srcGIdx, 1);
  tasks.splice(destGIdx, 0, moved);

  saveTasks();
  renderAll();
}

function onDragEnd() {
  this.classList.remove('dragging');
  document.querySelectorAll('.task-item').forEach(i => i.classList.remove('drag-over'));
  dragSrc = null;
}

/* ─────────────────────────────────────────────
   THEME
───────────────────────────────────────────── */

function loadTheme() {
  const saved = localStorage.getItem('taski-theme') || 'dark';
  applyTheme(saved);
}

function applyTheme(theme) {
  document.documentElement.setAttribute('data-theme', theme);
  localStorage.setItem('taski-theme', theme);
  const isDark = theme === 'dark';
  const icon   = isDark ? '☀' : '☾';
  const label  = isDark ? 'Light Mode' : 'Dark Mode';
  themeIcon.textContent        = icon;
  themeLabel.textContent       = label;
  themeIconMobile.textContent  = icon;
}

function toggleTheme() {
  const current = document.documentElement.getAttribute('data-theme');
  applyTheme(current === 'dark' ? 'light' : 'dark');
}

/* ─────────────────────────────────────────────
   TOAST
───────────────────────────────────────────── */

let toastTimer = null;

function showToast(msg) {
  toastEl.textContent = msg;
  toastEl.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toastEl.classList.remove('show'), 2200);
}

/* ─────────────────────────────────────────────
   UNDO BAR
───────────────────────────────────────────── */

function showUndoBar(msg) {
  undoMsg.textContent = msg;
  undoBar.classList.add('show');
}

function hideUndoBar() {
  undoBar.classList.remove('show');
}

/* ─────────────────────────────────────────────
   DUE DATE NOTIFICATIONS
───────────────────────────────────────────── */

/** Request notification permission on first add with a due date */
async function requestNotificationPermission() {
  if (!('Notification' in window)) return;
  if (Notification.permission === 'default') {
    await Notification.requestPermission();
  }
}

/** Schedule a browser notification for a due task */
function scheduleDueNotification(task) {
  if (!task.due || task.completed) return;
  if (!('Notification' in window) || Notification.permission !== 'granted') {
    requestNotificationPermission();
    return;
  }
  const dueTime = new Date(task.due + 'T09:00:00').getTime();
  const now     = Date.now();
  const delay   = dueTime - now;
  if (delay <= 0) return; // already past
  // Schedule (tab must be open — for a real app, use a service worker)
  setTimeout(() => {
    new Notification('⏰ Taski Reminder', {
      body: `"${task.title}" is due today!`,
      icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><text y="28" font-size="28">✦</text></svg>',
    });
  }, delay);
}

/* ─────────────────────────────────────────────
   UTILITY
───────────────────────────────────────────── */

/** Escape HTML special chars to prevent XSS */
function escapeHTML(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/** Quick shake animation to signal invalid input */
function shakeElement(el) {
  el.style.animation = 'none';
  el.offsetHeight; // reflow
  el.style.animation = 'shake 0.3s ease';
  el.addEventListener('animationend', () => { el.style.animation = ''; }, { once: true });

  // Inject keyframes if not present
  if (!document.getElementById('shake-kf')) {
    const style = document.createElement('style');
    style.id    = 'shake-kf';
    style.textContent = `
      @keyframes shake {
        0%,100% { transform: translateX(0); }
        20%,60% { transform: translateX(-6px); }
        40%,80% { transform: translateX(6px); }
      }
    `;
    document.head.appendChild(style);
  }
}

/* ─────────────────────────────────────────────
   EVENT LISTENERS
───────────────────────────────────────────── */

// Add task
addBtn.addEventListener('click', handleAddTask);

taskInput.addEventListener('keydown', e => {
  if (e.key === 'Enter' && !e.shiftKey) {
    e.preventDefault();
    handleAddTask();
  }
});

// Search
searchInput.addEventListener('input', e => {
  searchQuery = e.target.value.trim();
  renderTasks();
});

// Sort
sortSelect.addEventListener('change', e => {
  currentSort = e.target.value;
  renderTasks();
});

// Filter buttons
filterBtns.forEach(btn => {
  btn.addEventListener('click', () => {
    filterBtns.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentFilter = btn.dataset.filter;
    renderTasks();
    // Close sidebar on mobile after selecting
    if (window.innerWidth <= 768) closeSidebar();
  });
});

// Modal events
modalClose.addEventListener('click',   closeModal);
modalCancel.addEventListener('click',  closeModal);
modalSave.addEventListener('click',    saveEditModal);

editTitle.addEventListener('keydown', e => {
  if (e.key === 'Enter') saveEditModal();
  if (e.key === 'Escape') closeModal();
});

modalBackdrop.addEventListener('click', e => {
  if (e.target === modalBackdrop) closeModal();
});

// Theme toggle
themeToggle.addEventListener('click',       toggleTheme);
themeToggleMobile.addEventListener('click', toggleTheme);

// Undo
undoBtn.addEventListener('click', undoDelete);

// Mobile sidebar
hamburger.addEventListener('click', () => {
  const isOpen = sidebar.classList.contains('open');
  isOpen ? closeSidebar() : openSidebar();
});

sidebarOverlay.addEventListener('click', closeSidebar);

function openSidebar() {
  sidebar.classList.add('open');
  sidebarOverlay.classList.add('open');
  hamburger.classList.add('open');
  hamburger.setAttribute('aria-expanded', 'true');
}

function closeSidebar() {
  sidebar.classList.remove('open');
  sidebarOverlay.classList.remove('open');
  hamburger.classList.remove('open');
  hamburger.setAttribute('aria-expanded', 'false');
}

// Keyboard: close modal with Escape
document.addEventListener('keydown', e => {
  if (e.key === 'Escape') closeModal();
});

/* ─────────────────────────────────────────────
   INIT
───────────────────────────────────────────── */

function initApp() {
  loadTheme();
  loadTasks();
  renderAll();

  // Check for overdue tasks and alert in toast
  const overdue = tasks.filter(t => {
    if (t.completed || !t.due) return false;
    const d = new Date(t.due + 'T00:00:00');
    const today = new Date(); today.setHours(0,0,0,0);
    return d < today;
  });

  if (overdue.length > 0) {
    setTimeout(() => {
      showToast(`⚠ ${overdue.length} overdue task${overdue.length > 1 ? 's' : ''}`);
    }, 800);
  }

  // Set today as default due date placeholder
  const todayStr = new Date().toISOString().split('T')[0];
  taskDue.min = todayStr;
  editDue.min = todayStr;
}