(() => {
  'use strict';

  const STORAGE_KEY = 'rollcall.attendance.v1';
  const $ = (sel) => document.querySelector(sel);

  const els = {
    today: $('#todayLabel'),
    total: $('#statTotal'),
    present: $('#statPresent'),
    absent: $('#statAbsent'),
    unmarked: $('#statUnmarked'),
    search: $('#searchInput'),
    filter: $('#statusFilter'),
    list: $('#studentList'),
    empty: $('#emptyState'),
    rate: $('#rateValue'),
    barPresent: $('#barPresent'),
    barAbsent: $('#barAbsent'),
    barUnmarked: $('#barUnmarked'),
    rateBar: $('#rateBar'),
    legPresent: $('#legPresent'),
    legAbsent: $('#legAbsent'),
    legUnmarked: $('#legUnmarked'),
    absentList: $('#absentList'),
    studentDialog: $('#studentDialog'),
    studentTitle: $('#studentDialogTitle'),
    form: $('#studentForm'),
    nameInput: $('#nameInput'),
    rollInput: $('#rollInput'),
    classInput: $('#classInput'),
    formError: $('#formError'),
    saveBtn: $('#saveBtn'),
    summaryDialog: $('#summaryDialog'),
    summaryText: $('#summaryText'),
    toast: $('#toast'),
  };

  let editingId = null;
  let toastTimer = null;

  /* ---------- Storage ---------- */

  function todayISO() {
    const d = new Date();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${d.getFullYear()}-${m}-${day}`;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const saved = JSON.parse(raw);
        if (saved && Array.isArray(saved.students)) {
          // A new day starts with a clean register.
          if (saved.date !== todayISO()) {
            saved.students.forEach((s) => { s.status = 'unmarked'; });
            saved.date = todayISO();
          }
          return saved;
        }
      }
    } catch (err) {
      console.warn('Could not read saved data:', err);
    }
    return { date: todayISO(), students: [] };
  }

  let state = load();

  function save() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      showToast('Could not save. Browser storage may be full or blocked.');
    }
  }

  /* ---------- Helpers ---------- */

  function uid() {
    return (window.crypto && crypto.randomUUID)
      ? crypto.randomUUID()
      : 's' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  function esc(str) {
    return String(str).replace(/[&<>"']/g, (c) => (
      { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]
    ));
  }

  function initials(name) {
    const parts = name.trim().split(/\s+/);
    return ((parts[0] || '')[0] + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase();
  }

  function avatarColor(name) {
    let h = 0;
    for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
    return `hsl(${h}, 45%, 42%)`;
  }

  function prettyDate() {
    return new Date().toLocaleDateString(undefined, {
      weekday: 'long', year: 'numeric', month: 'long', day: 'numeric',
    });
  }

  function counts() {
    const total = state.students.length;
    const present = state.students.filter((s) => s.status === 'present').length;
    const absent = state.students.filter((s) => s.status === 'absent').length;
    const unmarked = total - present - absent;
    const rate = total ? Math.round((present / total) * 100) : 0;
    return { total, present, absent, unmarked, rate };
  }

  function showToast(msg) {
    els.toast.textContent = msg;
    els.toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => els.toast.classList.remove('show'), 2200);
  }

  /* ---------- Rendering ---------- */

  function render() {
    renderStats();
    renderList();
  }

  function renderStats() {
    const c = counts();
    els.total.textContent = c.total;
    els.present.textContent = c.present;
    els.absent.textContent = c.absent;
    els.unmarked.textContent = c.unmarked;

    els.rate.textContent = c.rate + '%';
    els.legPresent.textContent = c.present;
    els.legAbsent.textContent = c.absent;
    els.legUnmarked.textContent = c.unmarked;

    const pct = (n) => (c.total ? (n / c.total) * 100 : 0) + '%';
    els.barPresent.style.width = pct(c.present);
    els.barAbsent.style.width = pct(c.absent);
    els.barUnmarked.style.width = pct(c.unmarked);
    els.rateBar.setAttribute(
      'aria-label',
      `${c.present} present, ${c.absent} absent, ${c.unmarked} not marked`
    );

    const absentees = state.students.filter((s) => s.status === 'absent');
    els.absentList.innerHTML = absentees.length
      ? absentees.map((s) => `<li>${esc(s.name)}</li>`).join('')
      : '<li class="none">No absences marked.</li>';
  }

  function visibleStudents() {
    const q = els.search.value.trim().toLowerCase();
    const f = els.filter.value;
    return state.students
      .filter((s) => s.name.toLowerCase().includes(q))
      .filter((s) => f === 'all' || s.status === f)
      .sort((a, b) => a.roll.localeCompare(b.roll, undefined, { numeric: true }));
  }

  function renderList() {
    const items = visibleStudents();

    els.list.innerHTML = items.map((s) => `
      <li class="row" data-id="${esc(s.id)}">
        <div class="who">
          <span class="avatar" style="background:${avatarColor(s.name)}" aria-hidden="true">${esc(initials(s.name))}</span>
          <div>
            <strong>${esc(s.name)}</strong>
            <span class="meta"><span>Roll ${esc(s.roll)}</span>${s.className ? `<span>Class ${esc(s.className)}</span>` : ''}</span>
          </div>
        </div>
        <div class="mark">
          <button type="button" class="seg-btn" data-act="present" aria-pressed="${s.status === 'present'}">Present</button>
          <button type="button" class="seg-btn" data-act="absent" aria-pressed="${s.status === 'absent'}">Absent</button>
        </div>
        <div class="tools">
          <button type="button" class="link-btn" data-act="edit" aria-label="Edit ${esc(s.name)}">Edit</button>
          <button type="button" class="link-btn danger" data-act="delete" aria-label="Delete ${esc(s.name)}">Delete</button>
        </div>
      </li>`).join('');

    els.list.hidden = items.length === 0;
    els.empty.hidden = items.length !== 0;

    if (items.length === 0) {
      if (state.students.length === 0) {
        els.empty.innerHTML = `
          <strong>No students yet</strong>
          Add your first student to start taking attendance.<br>
          <button type="button" class="btn btn-primary" data-act="add">Add student</button>
          <button type="button" class="btn btn-ghost" data-act="sample">Load sample students</button>`;
      } else {
        els.empty.innerHTML = `
          <strong>No students match</strong>
          Try a different name or change the status filter.`;
      }
    }
  }

  /* ---------- Student form ---------- */

  function openStudentDialog(id) {
    editingId = id || null;
    const student = id ? state.students.find((s) => s.id === id) : null;
    els.studentTitle.textContent = student ? 'Edit student' : 'Add student';
    els.saveBtn.textContent = student ? 'Save changes' : 'Add student';
    els.nameInput.value = student ? student.name : '';
    els.rollInput.value = student ? student.roll : '';
    els.classInput.value = student ? student.className : '';
    els.formError.hidden = true;
    els.studentDialog.showModal();
    els.nameInput.focus();
  }

  function formError(msg) {
    els.formError.textContent = msg;
    els.formError.hidden = false;
  }

  els.form.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = els.nameInput.value.trim().replace(/\s+/g, ' ');
    const roll = els.rollInput.value.trim();
    const className = els.classInput.value.trim();

    if (name.length < 2) return formError('Enter the student’s full name (at least 2 characters).');
    if (!roll) return formError('Enter a roll number.');
    const duplicate = state.students.some(
      (s) => s.roll.toLowerCase() === roll.toLowerCase() && s.id !== editingId
    );
    if (duplicate) return formError(`Roll number ${roll} is already used. Choose a different one.`);

    if (editingId) {
      const s = state.students.find((st) => st.id === editingId);
      Object.assign(s, { name, roll, className });
      showToast('Changes saved');
    } else {
      state.students.push({ id: uid(), name, roll, className, status: 'unmarked' });
      showToast('Student added');
    }
    save();
    els.studentDialog.close();
    render();
  });

  /* ---------- Actions ---------- */

  function setStatus(id, status) {
    const s = state.students.find((st) => st.id === id);
    if (!s) return;
    s.status = s.status === status ? 'unmarked' : status; // click again to undo
    save();
    render();
  }

  function deleteStudent(id) {
    const s = state.students.find((st) => st.id === id);
    if (!s) return;
    if (!confirm(`Delete ${s.name}? This cannot be undone.`)) return;
    state.students = state.students.filter((st) => st.id !== id);
    save();
    render();
    showToast('Student deleted');
  }

  function markAllPresent() {
    if (!state.students.length) return showToast('Add students first');
    state.students.forEach((s) => { s.status = 'present'; });
    save();
    render();
    showToast('Everyone marked present');
  }

  function clearMarks() {
    if (!state.students.some((s) => s.status !== 'unmarked')) return showToast('Nothing to clear');
    if (!confirm('Clear all attendance marks for today?')) return;
    state.students.forEach((s) => { s.status = 'unmarked'; });
    save();
    render();
    showToast('Marks cleared');
  }

  function loadSamples() {
    const samples = [
      ['Aisha Khan', '1', '8A'], ['Daniel Okafor', '2', '8A'], ['Mei Tanaka', '3', '8A'],
      ['Lucas Silva', '4', '8A'], ['Priya Nair', '5', '8A'], ['Omar Haddad', '6', '8A'],
      ['Sofia Rossi', '7', '8A'], ['Ethan Brooks', '8', '8A'],
    ];
    samples.forEach(([name, roll, className]) => {
      state.students.push({ id: uid(), name, roll, className, status: 'unmarked' });
    });
    save();
    render();
    showToast('Sample students added');
  }

  /* ---------- Summary ---------- */

  function buildSummary() {
    const c = counts();
    const line = (s) => `- ${s.name} (Roll ${s.roll}${s.className ? ', Class ' + s.className : ''})`;
    const byRoll = (a, b) => a.roll.localeCompare(b.roll, undefined, { numeric: true });
    const group = (status) => state.students.filter((s) => s.status === status).sort(byRoll).map(line);

    const absent = group('absent');
    const present = group('present');
    const unmarked = group('unmarked');

    return [
      'ATTENDANCE SUMMARY',
      prettyDate(),
      '',
      `Total students : ${c.total}`,
      `Present        : ${c.present}`,
      `Absent         : ${c.absent}`,
      `Not marked     : ${c.unmarked}`,
      `Attendance rate: ${c.rate}%`,
      '',
      `Absent (${absent.length})`,
      ...(absent.length ? absent : ['- None']),
      '',
      `Present (${present.length})`,
      ...(present.length ? present : ['- None']),
      '',
      `Not marked (${unmarked.length})`,
      ...(unmarked.length ? unmarked : ['- None']),
    ].join('\n');
  }

  function openSummary() {
    els.summaryText.textContent = buildSummary();
    els.summaryDialog.showModal();
  }

  function copySummary() {
    const text = els.summaryText.textContent;
    const fallback = () => {
      const ta = document.createElement('textarea');
      ta.value = text;
      document.body.appendChild(ta);
      ta.select();
      try { document.execCommand('copy'); showToast('Summary copied'); }
      catch (err) { showToast('Copy failed. Select the text and copy manually.'); }
      ta.remove();
    };
    if (navigator.clipboard && window.isSecureContext) {
      navigator.clipboard.writeText(text).then(() => showToast('Summary copied'), fallback);
    } else {
      fallback();
    }
  }

  function downloadSummary() {
    const blob = new Blob([els.summaryText.textContent], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-summary-${todayISO()}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(url);
    showToast('Summary downloaded');
  }

  /* ---------- Events ---------- */

  document.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-act]');
    if (!btn) return;
    const row = btn.closest('[data-id]');
    const id = row ? row.dataset.id : null;

    switch (btn.dataset.act) {
      case 'add': openStudentDialog(); break;
      case 'edit': openStudentDialog(id); break;
      case 'delete': deleteStudent(id); break;
      case 'present': setStatus(id, 'present'); break;
      case 'absent': setStatus(id, 'absent'); break;
      case 'markAll': markAllPresent(); break;
      case 'clearMarks': clearMarks(); break;
      case 'sample': loadSamples(); break;
      case 'summary': openSummary(); break;
      case 'copy': copySummary(); break;
      case 'download': downloadSummary(); break;
      case 'closeStudent': els.studentDialog.close(); break;
      case 'closeSummary': els.summaryDialog.close(); break;
    }
  });

  // Click on the dimmed backdrop closes a dialog.
  [els.studentDialog, els.summaryDialog].forEach((dlg) => {
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  });

  els.search.addEventListener('input', renderList);
  els.filter.addEventListener('change', renderList);

  // Keep data in sync if the app is open in another tab.
  window.addEventListener('storage', (e) => {
    if (e.key === STORAGE_KEY) { state = load(); render(); }
  });

  /* ---------- Start ---------- */
  els.today.textContent = prettyDate();
  save();
  render();
})();
