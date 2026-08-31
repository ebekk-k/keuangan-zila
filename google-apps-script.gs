/**
 * BUKU KAS DIGITAL — Jembatan ke Google Sheets
 * ------------------------------------------------
 * Cara pakai:
 * 1. Buka Google Sheets baru (spreadsheet kosong).
 * 2. Klik menu Extensions > Apps Script.
 * 3. Hapus semua kode default, lalu tempel (paste) SELURUH isi file ini.
 * 4. Klik ikon Save (disket).
 * 5. Klik Deploy > New deployment.
 *    - Klik ikon gear di "Select type" > pilih "Web app".
 *    - Description: bebas, misal "Buku Kas API".
 *    - Execute as: Me (email Anda).
 *    - Who has access: Anyone.
 * 6. Klik Deploy. Google akan minta izin (Authorize access) — izinkan.
 * 7. Salin "Web app URL" yang muncul (diakhiri /exec).
 * 8. Tempelkan URL itu ke aplikasi Buku Kas Digital, di panel "Google Sheets".
 *
 * Setiap kali Anda mengubah skrip ini, Anda harus membuat deployment BARU
 * (Deploy > Manage deployments > pensil/edit > Version: New version > Deploy)
 * agar perubahan berlaku pada URL yang sama.
 */

function doGet(e) {
  try {
    var action = e.parameter.action;
    if (action === "getData") {
      return jsonResponse(getAllData());
    }
    return jsonResponse({ error: "Aksi tidak dikenal: " + action });
  } catch (err) {
    return jsonResponse({ error: String(err) });
  }
}

function doPost(e) {
  try {
    var body = JSON.parse(e.postData.contents);
    if (body.action === "saveData") {
      saveAllData(body.payload);
      return jsonResponse({ ok: true });
    }
    return jsonResponse({ error: "Aksi tidak dikenal: " + body.action });
  } catch (err) {
    return jsonResponse({ error: String(err) });
  }
}

function jsonResponse(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}

function getSheet(name, headers) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
    sheet.appendRow(headers);
    sheet.setFrozenRows(1);
  }
  return sheet;
}

function readRows(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow < 2) return [];
  return sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues().filter(function (r) {
    return r[0] !== "" && r[0] !== null;
  });
}

function formatDateCell(v) {
  if (v instanceof Date) {
    return Utilities.formatDate(v, Session.getScriptTimeZone(), "yyyy-MM-dd");
  }
  return v || "";
}

function getAllData() {
  var txSheet = getSheet("Transactions", [
    "id", "scope", "date", "type", "category", "detail", "amount",
    "account", "fromAccount", "toAccount", "createdAt",
  ]);
  var accSheet = getSheet("Accounts", ["scope", "name"]);
  var catSheet = getSheet("Categories", ["scope", "type", "name"]);

  var transactions = readRows(txSheet).map(function (r) {
    return {
      id: String(r[0]),
      scope: r[1],
      date: formatDateCell(r[2]),
      type: r[3],
      category: r[4] || "",
      detail: r[5] || "",
      amount: Number(r[6]) || 0,
      account: r[7] || "",
      fromAccount: r[8] || "",
      toAccount: r[9] || "",
      createdAt: r[10] || "",
    };
  });

  var accounts = {};
  readRows(accSheet).forEach(function (r) {
    var scope = r[0];
    if (!accounts[scope]) accounts[scope] = [];
    accounts[scope].push(r[1]);
  });

  var categories = {};
  readRows(catSheet).forEach(function (r) {
    var scope = r[0], type = r[1];
    if (!categories[scope]) categories[scope] = {};
    if (!categories[scope][type]) categories[scope][type] = [];
    categories[scope][type].push(r[2]);
  });

  return { transactions: transactions, accounts: accounts, categories: categories };
}

function clearBody(sheet) {
  var lastRow = sheet.getLastRow();
  if (lastRow > 1) {
    sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).clearContent();
  }
}

function saveAllData(payload) {
  var txSheet = getSheet("Transactions", [
    "id", "scope", "date", "type", "category", "detail", "amount",
    "account", "fromAccount", "toAccount", "createdAt",
  ]);
  clearBody(txSheet);
  var txRows = (payload.transactions || []).map(function (t) {
    return [
      t.id, t.scope, t.date, t.type, t.category || "", t.detail || "",
      t.amount, t.account || "", t.fromAccount || "", t.toAccount || "", t.createdAt || "",
    ];
  });
  if (txRows.length) txSheet.getRange(2, 1, txRows.length, 11).setValues(txRows);

  var accSheet = getSheet("Accounts", ["scope", "name"]);
  clearBody(accSheet);
  var accRows = [];
  Object.keys(payload.accounts || {}).forEach(function (scope) {
    (payload.accounts[scope] || []).forEach(function (name) {
      accRows.push([scope, name]);
    });
  });
  if (accRows.length) accSheet.getRange(2, 1, accRows.length, 2).setValues(accRows);

  var catSheet = getSheet("Categories", ["scope", "type", "name"]);
  clearBody(catSheet);
  var catRows = [];
  Object.keys(payload.categories || {}).forEach(function (scope) {
    Object.keys(payload.categories[scope] || {}).forEach(function (type) {
      (payload.categories[scope][type] || []).forEach(function (name) {
        catRows.push([scope, type, name]);
      });
    });
  });
  if (catRows.length) catSheet.getRange(2, 1, catRows.length, 3).setValues(catRows);
}
