/* Admin-only Shopee CSV import UI. Loaded after the main application script. */
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const parser = window.FixKembalianReportImport;
  if (!parser || !byId("affiliateReportFile")) return;

  let parsedFile = null;
  let previewRows = [];
  let fileName = "";

  function setStatus(value) {
    const node = byId("affiliateCsvStatus");
    if (node) node.textContent = value;
  }

  function populateColumn(selectId, headers, guessedIndex) {
    const select = byId(selectId);
    select.innerHTML = '<option value="-1">-- Pilih kolom --</option>' + headers.map((header, index) =>
      '<option value="' + index + '">' + escapeHTML(header || ("Kolom " + (index + 1))) + '</option>'
    ).join("");
    select.value = guessedIndex >= 0 ? String(guessedIndex) : "-1";
  }

  async function loadMemberMap() {
    const [submissionsResult, profilesResult] = await Promise.all([
      db.from("product_submissions").select("user_id,affiliate_url")
        .eq("status", "approved").eq("platform", "shopee").limit(5000),
      db.from("profiles").select("id,full_name").limit(5000)
    ]);
    if (submissionsResult.error) throw submissionsResult.error;
    if (profilesResult.error) throw profilesResult.error;
    const names = new Map((profilesResult.data || []).map(profile => [profile.id, profile.full_name || ""]));
    const members = new Map();
    for (const submission of submissionsResult.data || []) {
      const subId = getAffiliateSubId(submission.affiliate_url);
      if (!subId) continue;
      const existing = members.get(subId);
      if (existing && existing.userId !== submission.user_id) {
        members.set(subId, { ambiguous: true, userId: null, fullName: "" });
      } else if (!existing) {
        members.set(subId, {
          ambiguous: false,
          userId: submission.user_id,
          fullName: names.get(submission.user_id) || ""
        });
      }
    }
    return members;
  }

  function showPreview(rows) {
    const target = byId("affiliateCsvPreview");
    target.innerHTML = rows.slice(0, 30).map(item =>
      '<article class="csv-import-row ' + (item.ready ? "is-ready" : "is-error") + '">' +
      '<strong>Baris ' + item.line + ' · ' + (item.ready ? escapeHTML(item.fullName) : "Perlu diperiksa") + '</strong>' +
      '<div class="small">Sub ID: ' + escapeHTML(item.subId || "-") + '</div>' +
      '<div class="small">Pesanan: ' + escapeHTML(item.orderReference || "-") +
      ' · ID Affiliate: ' + escapeHTML(item.externalCommissionId || "-") + '</div>' +
      '<div class="small">Komisi: ' + (Number.isSafeInteger(item.amount) ? money(item.amount) : "-") + '</div>' +
      '<div class="small">' + escapeHTML(item.ready ? "Siap diimport sebagai pending." : item.reason) + '</div>' +
      '</article>'
    ).join("") + (rows.length > 30
      ? '<div class="small">Pratinjau menampilkan 30 dari ' + rows.length + ' baris.</div>'
      : "");
  }

  async function previewImport() {
    if (!parsedFile) return setStatus("Pilih file CSV terlebih dahulu.");
    const subIdColumn = Number(byId("affiliateCsvSubIdColumn").value);
    const orderColumn = Number(byId("affiliateCsvOrderColumn").value);
    const externalColumn = Number(byId("affiliateCsvExternalColumn").value);
    const amountColumn = Number(byId("affiliateCsvAmountColumn").value);
    if (subIdColumn < 0 || amountColumn < 0) {
      return setStatus("Pilih kolom Sub ID dan Komisi Aktual terlebih dahulu.");
    }
    const amountHeader = parser.normalizeHeader(parsedFile.headers[amountColumn]);
    if (amountHeader.startsWith("est_") || amountHeader.includes("estimated") || amountHeader.includes("estimasi")) {
      return setStatus("Kolom estimasi tidak boleh diimport. Pilih kolom komisi aktual dari laporan Shopee yang sudah divalidasi.");
    }
    if (orderColumn < 0 && externalColumn < 0) {
      return setStatus("Pilih minimal satu kolom identitas transaksi: Nomor Pesanan atau ID Pesanan Affiliate.");
    }

    byId("affiliateCsvImportButton").disabled = true;
    byId("affiliateCsvPreview").textContent = "Mencocokkan Sub ID dengan seluruh anggota...";
    try {
      const members = await loadMemberMap();
      const seenKeys = new Set();
      previewRows = parsedFile.rows.map((row, index) => {
        const item = { line: index + 2, ready: false, reason: "" };
        try {
          item.subId = parser.cleanSubId(row[subIdColumn]);
          item.orderReference = orderColumn >= 0 ? String(row[orderColumn] || "").trim() : "";
          item.externalCommissionId = externalColumn >= 0 ? String(row[externalColumn] || "").trim() : "";
          item.amount = parser.parseRupiah(row[amountColumn]);
          if (!item.subId) throw new Error("Sub ID kosong.");
          if (item.amount < 10) throw new Error("Komisi harus minimal Rp10.");
          if (item.orderReference.length > 180 || item.externalCommissionId.length > 180) {
            throw new Error("ID pesanan melebihi 180 karakter.");
          }
          item.sourceKey = parser.buildSourceItemKey(item.subId, item.orderReference, item.externalCommissionId);
          if (seenKeys.has(item.sourceKey)) throw new Error("Transaksi duplikat di dalam file CSV.");
          seenKeys.add(item.sourceKey);
          const member = members.get(item.subId);
          if (!member) throw new Error("Sub ID belum cocok dengan pengajuan anggota yang disetujui.");
          if (member.ambiguous) throw new Error("Sub ID terhubung ke lebih dari satu anggota; perlu pemeriksaan manual.");
          item.userId = member.userId;
          item.fullName = member.fullName || ("Member " + member.userId.slice(0, 8));
          item.ready = true;
        } catch (error) {
          item.reason = error.message || "Baris tidak dapat diproses.";
        }
        return item;
      });

      const ready = previewRows.filter(item => item.ready).length;
      const invalid = previewRows.length - ready;
      showPreview(previewRows);
      byId("affiliateCsvImportButton").disabled = ready === 0;
      setStatus("Pratinjau selesai: " + ready + " siap diimport, " + invalid +
        " perlu diperiksa. Semua komisi yang diimport akan berstatus pending; tidak ada cashback yang dikreditkan otomatis.");
    } catch (error) {
      previewRows = [];
      byId("affiliateCsvPreview").textContent = "";
      setStatus("Gagal mencocokkan laporan: " + (error.message || "Kesalahan tidak diketahui."));
    }
  }

  async function importRows() {
    if (!db || !currentUser) return message("Silakan login sebagai Owner/Admin.");
    const readyRows = previewRows.filter(item => item.ready);
    if (!readyRows.length) return setStatus("Belum ada baris yang siap diimport.");
    if (!confirm("Import " + readyRows.length + " komisi sebagai pending? Belum ada saldo cashback yang akan dikreditkan.")) return;

    const button = byId("affiliateCsvImportButton");
    button.disabled = true;
    const reportReference = (byId("affiliateReportReference").value.trim() || fileName).slice(0, 220);
    let imported = 0;
    let duplicates = 0;
    let failed = 0;
    let firstFailure = "";

    for (let index = 0; index < readyRows.length; index += 1) {
      const item = readyRows[index];
      button.textContent = "Import " + (index + 1) + "/" + readyRows.length;
      setStatus("Memproses baris " + (index + 1) + " dari " + readyRows.length + "...");
      try {
        const { data: existing, error: lookupError } = await db.from("affiliate_commissions")
          .select("id").eq("source_item_key", item.sourceKey).limit(1);
        if (lookupError) throw lookupError;
        if ((existing || []).length) {
          duplicates += 1;
          continue;
        }

        const { data, error } = await db.rpc("admin_create_affiliate_commission", {
          p_user_id: item.userId,
          p_order_reference: item.orderReference || null,
          p_source_item_key: item.sourceKey,
          p_commission_amount: item.amount,
          p_product_id: null,
          p_provider_code: "shopee_direct",
          p_external_commission_id: item.externalCommissionId || null,
          p_source_report_reference: reportReference || null
        });
        if (error) throw error;
        if (!data || !data.success) throw new Error(data?.error || "RPC tidak mengonfirmasi penyimpanan.");
        imported += 1;
      } catch (error) {
        failed += 1;
        if (!firstFailure) firstFailure = error.message || "Gagal menyimpan satu baris.";
        console.error("Affiliate CSV row import failed:", item.line, error);
      }
    }

    button.textContent = "Import sebagai pending";
    button.disabled = false;
    setStatus("Import selesai. Berhasil: " + imported + " · Duplikat dilewati: " + duplicates +
      " · Gagal: " + failed + (firstFailure ? " · Contoh kendala: " + firstFailure : "") +
      ". Semua catatan yang berhasil dibuat tetap pending sampai Owner memvalidasi di antrean persetujuan.");
    await Promise.all([
      window.loadAdminCommissions?.(),
      window.loadAdminReconciliation?.(),
      window.loadOwnerWorkspace?.()
    ]);
  }

  byId("affiliateReportFile").addEventListener("change", async () => {
    parsedFile = null;
    previewRows = [];
    fileName = "";
    byId("affiliateCsvPreview").textContent = "";
    byId("affiliateCsvMapping").classList.add("hidden");
    byId("affiliateCsvPreviewButton").disabled = true;
    byId("affiliateCsvImportButton").disabled = true;
    const file = byId("affiliateReportFile").files?.[0];
    if (!file) return setStatus("Pilih file CSV laporan Shopee untuk memulai.");
    if (file.size > 10 * 1024 * 1024) return setStatus("Ukuran file melebihi batas 10 MB.");
    try {
      const text = await file.text();
      parsedFile = parser.parseCsv(text);
      fileName = file.name;
      if (!byId("affiliateReportReference").value.trim()) byId("affiliateReportReference").value = file.name;
      const guessed = parser.guessColumns(parsedFile.headers);
      populateColumn("affiliateCsvSubIdColumn", parsedFile.headers, guessed.subId);
      populateColumn("affiliateCsvOrderColumn", parsedFile.headers, guessed.orderReference);
      populateColumn("affiliateCsvExternalColumn", parsedFile.headers, guessed.externalCommissionId);
      populateColumn("affiliateCsvAmountColumn", parsedFile.headers, guessed.commissionAmount);
      byId("affiliateCsvMapping").classList.remove("hidden");
      byId("affiliateCsvPreviewButton").disabled = false;
      setStatus("File terbaca: " + parsedFile.rows.length + " baris data. Periksa pemetaan kolom sebelum pratinjau.");
    } catch (error) {
      setStatus("CSV tidak dapat dibaca: " + (error.message || "Format file tidak dikenali."));
    }
  });

  byId("affiliateCsvPreviewButton").addEventListener("click", previewImport);
  byId("affiliateCsvImportButton").addEventListener("click", importRows);
})();
