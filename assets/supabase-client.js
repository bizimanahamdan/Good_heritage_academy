// ============================================================
// Shared Supabase client
// Requires: supabase-config.js loaded first, and the Supabase JS
// library loaded via CDN before this file.
// ============================================================
var sbClient = null;

function getSupabaseClient() {
  if (sbClient) return sbClient;
  if (!window.supabase || !window.SUPABASE_URL || window.SUPABASE_URL === "YOUR_SUPABASE_PROJECT_URL") {
    console.error("Supabase is not configured yet. Edit assets/supabase-config.js with your project URL and anon key.");
    return null;
  }
  sbClient = window.supabase.createClient(window.SUPABASE_URL, window.SUPABASE_ANON_KEY);
  return sbClient;
}

function escapeHtml(str) {
  if (str === null || str === undefined) return "";
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatDate(isoString) {
  try {
    var d = new Date(isoString);
    return d.toLocaleDateString(undefined, { year: "numeric", month: "long", day: "numeric" });
  } catch (e) {
    return isoString;
  }
}

function formatDateTime(isoString) {
  try {
    var d = new Date(isoString);
    return d.toLocaleString(undefined, { year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  } catch (e) {
    return isoString;
  }
}
