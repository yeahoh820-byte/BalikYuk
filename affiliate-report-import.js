(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.FixKembalianReportImport = api;
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  function parseCsv(input) {
    if (typeof input !== "string") throw new TypeError("Konten CSV harus berupa teks.");
    const source = input.replace(/^\uFEFF/, "");
    const firstLine = source.split(/\r?\n/, 1)[0] || "";
    const delimiters = [",", ";", "\t"];
    let delimiter = ",";
    let bestCount = -1;
    for (const candidate of delimiters) {
      let count = 0;
      let quoted = false;
      for (let i = 0; i < firstLine.length; i += 1) {
        const char = firstLine[i];
        if (char === '"') {
          if (quoted && firstLine[i + 1] === '"') i += 1;
          else quoted = !quoted;
        } else if (!quoted && char === candidate) count += 1;
      }
      if (count > bestCount) {
        bestCount = count;
        delimiter = candidate;
      }
    }

    const records = [];
    let record = [];
    let field = "";
    let quoted = false;
    for (let i = 0; i < source.length; i += 1) {
      const char = source[i];
      if (char === '"') {
        if (quoted && source[i + 1] === '"') {
          field += '"';
          i += 1;
        } else {
          quoted = !quoted;
        }
      } else if (!quoted && char === delimiter) {
        record.push(field);
        field = "";
      } else if (!quoted && (char === "\n" || char === "\r")) {
        if (char === "\r" && source[i + 1] === "\n") i += 1;
        record.push(field);
        if (record.some(value => String(value).trim() !== "")) records.push(record);
        record = [];
        field = "";
      } else {
        field += char;
      }
    }
    record.push(field);
    if (record.some(value => String(value).trim() !== "")) records.push(record);

    if (records.length < 2) throw new Error("CSV harus memiliki baris header dan minimal satu baris data.");
    const headers = records.shift().map(value => String(value).trim());
    if (!headers.some(Boolean)) throw new Error("Header CSV kosong.");
    const rows = records.map(values => headers.map((_, index) => String(values[index] ?? "").trim()));
    return { headers, rows, delimiter };
  }

  function normalizeHeader(value) {
    return String(value ?? "")
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "_")
      .replace(/^_+|_+$/g, "");
  }

  function guessColumns(headers) {
    const aliases = {
      subId: ["sub_id", "subid", "utm_content", "kode_sub_id", "id_sub", "sub_identifier"],
      orderReference: ["order_id", "orderid", "order_sn", "order_reference", "id_pemesanan", "nomor_pesanan", "no_pesanan", "pesanan"],
      externalCommissionId: ["affiliate_order_id", "affiliate_order_code", "kode_pesanan_affiliate", "external_commission_id", "conversion_id", "commission_id", "id_komisi"],
      commissionAmount: ["commission_amount", "actual_commission", "komisi_aktual", "komisi_affiliate", "komisi", "commission", "total_commission"]
    };
    const normalized = headers.map(normalizeHeader);
    const result = {};
    for (const [key, names] of Object.entries(aliases)) {
      // Never auto-map estimated commission columns as actual received commission.
      const candidates = normalized
        .map((header, index) => ({ header, index }))
        .filter(({ header }) => key !== "commissionAmount" ||
          !/(^|_)(est|estimated|estimasi)(_|$)/.test(header));
      let match = candidates.find(({ header }) => names.includes(header));
      if (!match) {
        match = candidates.find(({ header }) => names.some(alias =>
          header.startsWith(alias + "_") || header.endsWith("_" + alias)
        ));
      }
      result[key] = match ? match.index : -1;
    }
    return result;
  }

  function parseRupiah(value) {
    if (typeof value === "number") {
      if (!Number.isSafeInteger(value) || value < 0) throw new Error("Nominal harus berupa Rupiah bulat non-negatif.");
      return value;
    }
    let raw = String(value ?? "").trim();
    if (!raw) throw new Error("Nominal komisi kosong.");
    raw = raw.replace(/\b(?:idr|rp)\b/gi, "").replace(/\s+/g, "").replace(/[^0-9.,+-]/g, "");
    if (!raw || raw.startsWith("-") || raw.includes("-")) throw new Error("Nominal komisi tidak valid.");
    const comma = raw.lastIndexOf(",");
    const dot = raw.lastIndexOf(".");
    let integerPart = raw;
    let decimalPart = "";
    if (comma >= 0 && dot >= 0) {
      const decimalSeparator = comma > dot ? "," : ".";
      const splitAt = raw.lastIndexOf(decimalSeparator);
      integerPart = raw.slice(0, splitAt).replace(/[.,]/g, "");
      decimalPart = raw.slice(splitAt + 1);
    } else if (comma >= 0 || dot >= 0) {
      const separator = comma >= 0 ? "," : ".";
      const splitAt = raw.lastIndexOf(separator);
      const trailing = raw.length - splitAt - 1;
      if (trailing === 3) {
        integerPart = raw.replace(/[.,]/g, "");
      } else {
        integerPart = raw.slice(0, splitAt).replace(/[.,]/g, "");
        decimalPart = raw.slice(splitAt + 1);
      }
    }
    if (!/^\d+$/.test(integerPart) || (decimalPart && !/^\d+$/.test(decimalPart))) {
      throw new Error("Format nominal komisi tidak dikenali.");
    }
    if (decimalPart && /[1-9]/.test(decimalPart)) {
      throw new Error("Nominal memiliki pecahan. Periksa nilai laporan; database hanya menerima Rupiah bulat.");
    }
    const amount = Number(integerPart);
    if (!Number.isSafeInteger(amount)) throw new Error("Nominal komisi terlalu besar.");
    return amount;
  }

  function cleanSubId(value) {
    let text = String(value ?? "").trim();
    if (!text) return "";
    try {
      if (/^https?:\/\//i.test(text)) {
        const parsed = new URL(text);
        text = parsed.searchParams.get("utm_content") || parsed.searchParams.get("sub_id") || text;
      } else if (/^(?:utm_content|sub_id)=/i.test(text)) {
        const params = new URLSearchParams(text);
        text = params.get("utm_content") || params.get("sub_id") || "";
      }
    } catch (_) {
      return "";
    }
    return text.trim().replace(/^["']|["']$/g, "");
  }

  function buildSourceItemKey(subId, orderReference, externalCommissionId) {
    const sub = String(subId ?? "").trim();
    const order = String(orderReference ?? "").trim();
    const external = String(externalCommissionId ?? "").trim();
    if (!sub) throw new Error("Sub ID wajib diisi.");
    if (!order && !external) throw new Error("Nomor pesanan atau ID komisi affiliate wajib tersedia untuk mencegah pencatatan tanpa identitas transaksi.");
    const key = [sub, order, external].filter(Boolean).join(":");
    if (key.length > 220) throw new Error("Kunci transaksi melebihi 220 karakter. Periksa ID pesanan pada CSV.");
    return key;
  }

  return { parseCsv, normalizeHeader, guessColumns, parseRupiah, cleanSubId, buildSourceItemKey };
});
