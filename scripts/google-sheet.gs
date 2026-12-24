/** @OnlyCurrentDoc */
// Saves enquiries from the website form into this Google Sheet.
// It runs in Google Apps Script, not on the website. Setup steps are in README.md.

const TAB = 'Enquiries';
const COLUMNS = ['Date', 'Name', 'Email', 'Services', 'Message'];

function doPost(e) {
  const lock = LockService.getScriptLock();
  try {
    const data = JSON.parse(e.postData.contents);
    const name = clean(data.name, 200), email = clean(data.email, 200), message = clean(data.message, 5000);
    if (!name || !message || !/^\S+@\S+\.\S+$/.test(email)) return reply(false);
    lock.waitLock(20000); // two enquiries at once take turns
    const file = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = file.getSheetByName(TAB) || file.insertSheet(TAB);
    if (sheet.getLastRow() === 0) {
      sheet.appendRow(COLUMNS);
      sheet.setFrozenRows(1);
    }
    sheet.appendRow([new Date(), name, email, clean(data.services, 500), message]);
    return reply(true);
  } catch (err) {
    console.error(err);
    return reply(false);
  } finally {
    lock.releaseLock();
  }
}

// Text that starts like a formula is stored as plain text, so nobody can run formulas in the sheet
function clean(value, max) {
  const text = String(value || '').trim().slice(0, max);
  return /^[=+\-@]/.test(text) ? "'" + text : text;
}

function reply(ok) {
  return ContentService.createTextOutput(JSON.stringify({ ok: ok })).setMimeType(ContentService.MimeType.JSON);
}
