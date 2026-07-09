// ============================================================
// Good Heritage Academy Rwanda — Admin Dashboard Logic
// ============================================================

var editingAnnouncementId = null;

document.addEventListener('DOMContentLoaded', function () {
  var client = getSupabaseClient();

  if (!client) {
    document.getElementById('loginMsg').classList.add('show', 'error');
    document.getElementById('loginMsg').innerHTML = 'Supabase is not configured yet. Edit <code>assets/supabase-config.js</code> with your project URL and anon key, then reload this page.';
    return;
  }

  // ---------- AUTH STATE ----------
  checkSession();

  client.auth.onAuthStateChange(function (event, session) {
    if (session) {
      showDashboard();
    } else {
      showLogin();
    }
  });

  async function checkSession() {
    var result = await client.auth.getSession();
    if (result.data && result.data.session) {
      showDashboard();
    } else {
      showLogin();
    }
  }

  function showLogin() {
    document.getElementById('loginScreen').style.display = 'flex';
    document.getElementById('adminShell').classList.remove('active');
  }

  function showDashboard() {
    document.getElementById('loginScreen').style.display = 'none';
    document.getElementById('adminShell').classList.add('active');
    loadAnnouncementsTable();
    loadRegistrationsTable();
    loadMessagesTable();
  }

  // ---------- LOGIN ----------
  document.getElementById('loginForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var msgEl = document.getElementById('loginMsg');
    var btn = document.getElementById('loginBtn');
    msgEl.className = 'admin-msg';
    btn.disabled = true;
    btn.textContent = 'Signing in…';

    var email = document.getElementById('loginEmail').value.trim();
    var password = document.getElementById('loginPassword').value;

    try {
      var result = await client.auth.signInWithPassword({ email: email, password: password });
      if (result.error) throw result.error;
      // onAuthStateChange will show the dashboard
    } catch (err) {
      msgEl.classList.add('show', 'error');
      msgEl.textContent = 'Sign in failed: ' + (err.message || 'Invalid email or password.');
    } finally {
      btn.disabled = false;
      btn.textContent = 'Sign In';
    }
  });

  // ---------- LOGOUT ----------
  document.getElementById('logoutBtn').addEventListener('click', async function () {
    await client.auth.signOut();
  });

  // ---------- TABS ----------
  document.querySelectorAll('.admin-tab').forEach(function (tab) {
    tab.addEventListener('click', function () {
      document.querySelectorAll('.admin-tab').forEach(function (t) { t.classList.remove('active'); });
      document.querySelectorAll('.admin-panel').forEach(function (p) { p.classList.remove('active'); });
      tab.classList.add('active');
      document.getElementById('panel-' + tab.dataset.tab).classList.add('active');
    });
  });

  // ---------- ANNOUNCEMENTS: CREATE / UPDATE ----------
  document.getElementById('announceForm').addEventListener('submit', async function (e) {
    e.preventDefault();
    var msgEl = document.getElementById('announceMsg');
    var btn = document.getElementById('announceSubmitBtn');
    msgEl.className = 'admin-msg';
    btn.disabled = true;
    btn.textContent = editingAnnouncementId ? 'Saving…' : 'Posting…';

    var payload = {
      title: document.getElementById('annTitle').value.trim(),
      body: document.getElementById('annBody').value.trim(),
      published: document.getElementById('annPublished').checked
    };

    try {
      var result;
      if (editingAnnouncementId) {
        result = await client.from('announcements').update(payload).eq('id', editingAnnouncementId);
      } else {
        result = await client.from('announcements').insert([payload]);
      }
      if (result.error) throw result.error;

      msgEl.classList.add('show', 'success');
      msgEl.textContent = editingAnnouncementId ? 'Announcement updated.' : 'Announcement posted.';
      resetAnnounceForm();
      loadAnnouncementsTable();
    } catch (err) {
      msgEl.classList.add('show', 'error');
      msgEl.textContent = 'Error: ' + (err.message || 'Could not save announcement.');
    } finally {
      btn.disabled = false;
      btn.textContent = editingAnnouncementId ? 'Save Changes' : 'Post Announcement';
    }
  });

  function resetAnnounceForm() {
    editingAnnouncementId = null;
    document.getElementById('announceForm').reset();
    document.getElementById('annPublished').checked = true;
    document.getElementById('announceSubmitBtn').textContent = 'Post Announcement';
  }

  async function loadAnnouncementsTable() {
    var wrap = document.getElementById('announceTableWrap');
    wrap.innerHTML = '<div class="spinner"></div>';
    try {
      var result = await client.from('announcements').select('*').order('created_at', { ascending: false });
      if (result.error) throw result.error;
      var items = result.data || [];

      if (items.length === 0) {
        wrap.innerHTML = '<div class="table-empty">No announcements yet. Post your first one above.</div>';
        return;
      }

      var rows = items.map(function (a) {
        var pill = a.published
          ? '<span class="status-pill status-enrolled">Published</span>'
          : '<span class="status-pill status-new">Draft</span>';
        return '<tr>' +
          '<td>' + escapeHtml(a.title) + '</td>' +
          '<td>' + pill + '</td>' +
          '<td>' + formatDate(a.created_at) + '</td>' +
          '<td>' +
            '<button class="icon-btn" onclick="editAnnouncement(\'' + a.id + '\')">Edit</button> ' +
            '<button class="icon-btn" onclick="deleteAnnouncement(\'' + a.id + '\')">Delete</button>' +
          '</td>' +
          '</tr>';
      }).join('');

      wrap.innerHTML = '<div class="table-scroll"><table class="data-table">' +
        '<thead><tr><th>Title</th><th>Status</th><th>Date</th><th>Actions</th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';

      // stash raw data for edit lookups
      window._announcementsCache = items;
    } catch (err) {
      wrap.innerHTML = '<div class="table-empty">Could not load announcements: ' + escapeHtml(err.message || '') + '</div>';
    }
  }

  window.editAnnouncement = function (id) {
    var item = (window._announcementsCache || []).find(function (a) { return a.id === id; });
    if (!item) return;
    editingAnnouncementId = id;
    document.getElementById('annTitle').value = item.title;
    document.getElementById('annBody').value = item.body;
    document.getElementById('annPublished').checked = item.published;
    document.getElementById('announceSubmitBtn').textContent = 'Save Changes';
    document.getElementById('annTitle').scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  window.deleteAnnouncement = async function (id) {
    if (!confirm('Delete this announcement? This cannot be undone.')) return;
    try {
      var result = await client.from('announcements').delete().eq('id', id);
      if (result.error) throw result.error;
      loadAnnouncementsTable();
    } catch (err) {
      alert('Could not delete: ' + (err.message || ''));
    }
  };

  // ---------- REGISTRATIONS ----------
  async function loadRegistrationsTable() {
    var wrap = document.getElementById('regTableWrap');
    wrap.innerHTML = '<div class="spinner"></div>';
    try {
      var result = await client.from('admission_registrations').select('*').order('created_at', { ascending: false });
      if (result.error) throw result.error;
      var items = result.data || [];

      if (items.length === 0) {
        wrap.innerHTML = '<div class="table-empty">No admission registrations yet.</div>';
        return;
      }

      var rows = items.map(function (r) {
        return '<tr>' +
          '<td>' + formatDateTime(r.created_at) + '</td>' +
          '<td><strong>' + escapeHtml(r.parent_name) + '</strong><br><span style="color:var(--ink-70); font-size:0.82rem;">' + escapeHtml(r.phone) + (r.email ? ' · ' + escapeHtml(r.email) : '') + '</span></td>' +
          '<td>' + escapeHtml(r.child_name) + (r.child_age ? ' (age ' + escapeHtml(r.child_age) + ')' : '') + '</td>' +
          '<td>' + escapeHtml(r.level || '—') + '</td>' +
          '<td style="max-width:220px;">' + (r.message ? escapeHtml(r.message) : '<span style="color:var(--ink-70);">—</span>') + '</td>' +
          '<td>' +
            '<select class="status-select" onchange="updateRegistrationStatus(\'' + r.id + '\', this.value)">' +
              '<option value="new"' + (r.status === 'new' ? ' selected' : '') + '>New</option>' +
              '<option value="contacted"' + (r.status === 'contacted' ? ' selected' : '') + '>Contacted</option>' +
              '<option value="enrolled"' + (r.status === 'enrolled' ? ' selected' : '') + '>Enrolled</option>' +
            '</select>' +
          '</td>' +
          '<td><button class="icon-btn" onclick="deleteRegistration(\'' + r.id + '\')">Delete</button></td>' +
          '</tr>';
      }).join('');

      wrap.innerHTML = '<div class="table-scroll"><table class="data-table">' +
        '<thead><tr><th>Submitted</th><th>Parent</th><th>Child</th><th>Level</th><th>Message</th><th>Status</th><th></th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
    } catch (err) {
      wrap.innerHTML = '<div class="table-empty">Could not load registrations: ' + escapeHtml(err.message || '') + '</div>';
    }
  }

  window.updateRegistrationStatus = async function (id, status) {
    try {
      var result = await client.from('admission_registrations').update({ status: status }).eq('id', id);
      if (result.error) throw result.error;
    } catch (err) {
      alert('Could not update status: ' + (err.message || ''));
    }
  };

  window.deleteRegistration = async function (id) {
    if (!confirm('Delete this registration? This cannot be undone.')) return;
    try {
      var result = await client.from('admission_registrations').delete().eq('id', id);
      if (result.error) throw result.error;
      loadRegistrationsTable();
    } catch (err) {
      alert('Could not delete: ' + (err.message || ''));
    }
  };

  // ---------- CONTACT MESSAGES ----------
  async function loadMessagesTable() {
    var wrap = document.getElementById('msgTableWrap');
    wrap.innerHTML = '<div class="spinner"></div>';
    try {
      var result = await client.from('contact_messages').select('*').order('created_at', { ascending: false });
      if (result.error) throw result.error;
      var items = result.data || [];

      if (items.length === 0) {
        wrap.innerHTML = '<div class="table-empty">No contact messages yet.</div>';
        return;
      }

      var rows = items.map(function (m) {
        return '<tr>' +
          '<td>' + formatDateTime(m.created_at) + '</td>' +
          '<td><strong>' + escapeHtml(m.full_name) + '</strong><br><span style="color:var(--ink-70); font-size:0.82rem;">' + escapeHtml(m.email) + (m.phone ? ' · ' + escapeHtml(m.phone) : '') + '</span></td>' +
          '<td>' + escapeHtml(m.subject) + '</td>' +
          '<td style="max-width:260px;">' + escapeHtml(m.message) + '</td>' +
          '<td>' +
            '<select class="status-select" onchange="updateMessageStatus(\'' + m.id + '\', this.value)">' +
              '<option value="new"' + (m.status === 'new' ? ' selected' : '') + '>New</option>' +
              '<option value="contacted"' + (m.status === 'contacted' ? ' selected' : '') + '>Replied</option>' +
            '</select>' +
          '</td>' +
          '<td><button class="icon-btn" onclick="deleteMessage(\'' + m.id + '\')">Delete</button></td>' +
          '</tr>';
      }).join('');

      wrap.innerHTML = '<div class="table-scroll"><table class="data-table">' +
        '<thead><tr><th>Submitted</th><th>From</th><th>Subject</th><th>Message</th><th>Status</th><th></th></tr></thead>' +
        '<tbody>' + rows + '</tbody></table></div>';
    } catch (err) {
      wrap.innerHTML = '<div class="table-empty">Could not load messages: ' + escapeHtml(err.message || '') + '</div>';
    }
  }

  window.updateMessageStatus = async function (id, status) {
    try {
      var result = await client.from('contact_messages').update({ status: status }).eq('id', id);
      if (result.error) throw result.error;
    } catch (err) {
      alert('Could not update status: ' + (err.message || ''));
    }
  };

  window.deleteMessage = async function (id) {
    if (!confirm('Delete this message? This cannot be undone.')) return;
    try {
      var result = await client.from('contact_messages').delete().eq('id', id);
      if (result.error) throw result.error;
      loadMessagesTable();
    } catch (err) {
      alert('Could not delete: ' + (err.message || ''));
    }
  };
});
