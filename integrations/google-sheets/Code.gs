/**
 * OneShot Landing → Google Sheets order receiver.
 *
 * Every order submitted on your landing page becomes a new row in this sheet.
 * Setup guide: docs/ORDERS.md#5-order-form--google-sheets-free-order-database
 *
 * 1. Paste this file into Extensions → Apps Script of your Google Sheet.
 * 2. Deploy → New deployment → Web app → Execute as: Me, Who has access: Anyone.
 * 3. Put the Web app URL into "order.endpoint" in product.json.
 */

var SHEET_NAME = 'Orders';
var NOTIFY_EMAIL = ''; // e.g. 'you@example.com' to get an email for every order (leave empty to disable)
var IGNORED_FIELDS = ['_gotcha', '_subject'];

function doPost(e) {
  var lock = LockService.getScriptLock();
  lock.tryLock(10000);
  try {
    var params = (e && e.parameter) || {};
    if (params._gotcha) return json_({ ok: true }); // spam bot filled the honeypot

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME);

    // Build / extend the header row dynamically from the submitted fields.
    var headers = sheet.getLastColumn() > 0 ? sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0] : [];
    if (headers.length === 0) headers = ['Received at', 'Status'];
    Object.keys(params).forEach(function (key) {
      if (IGNORED_FIELDS.indexOf(key) === -1 && headers.indexOf(key) === -1) headers.push(key);
    });
    sheet.getRange(1, 1, 1, headers.length).setValues([headers]).setFontWeight('bold');
    sheet.setFrozenRows(1);

    var row = headers.map(function (h) {
      if (h === 'Received at') return new Date();
      if (h === 'Status') return 'New';
      // Prefix with an apostrophe so phone numbers keep leading zeros and
      // values starting with = + - @ are not interpreted as formulas.
      var v = params[h] === undefined ? '' : String(params[h]);
      return /^[=+\-@0]/.test(v) ? "'" + v : v;
    });
    sheet.appendRow(row);

    if (NOTIFY_EMAIL) {
      var body = Object.keys(params)
        .filter(function (k) { return IGNORED_FIELDS.indexOf(k) === -1; })
        .map(function (k) { return k + ': ' + params[k]; })
        .join('\n');
      MailApp.sendEmail(NOTIFY_EMAIL, 'New order: ' + (params.product || 'landing page'), body);
    }
    return json_({ ok: true });
  } catch (err) {
    return json_({ ok: false, error: String(err) });
  } finally {
    lock.releaseLock();
  }
}

function doGet() {
  return json_({ ok: true, message: 'OneShot Landing order endpoint is running. Send orders with POST.' });
}

function json_(data) {
  return ContentService.createTextOutput(JSON.stringify(data)).setMimeType(ContentService.MimeType.JSON);
}
