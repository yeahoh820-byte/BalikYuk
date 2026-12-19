import test from "node:test";
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const report = require("../affiliate-report-import.js");

test("parses quoted comma CSV and embedded separators", () => {
  const parsed = report.parseCsv('Sub ID,Order ID,Commission\r\n"FixKembalian-abc---",ORD-1,"Rp 12.500"\r\n');
  assert.deepEqual(parsed.headers, ["Sub ID", "Order ID", "Commission"]);
  assert.deepEqual(parsed.rows[0], ["FixKembalian-abc---", "ORD-1", "Rp 12.500"]);
});

test("detects semicolon-delimited Shopee exports", () => {
  const parsed = report.parseCsv("Sub ID;Nomor Pesanan;Komisi Aktual\nFixKembalian-abc---;ORD-2;12.500");
  assert.equal(parsed.delimiter, ";");
  assert.deepEqual(report.guessColumns(parsed.headers), {
    subId: 0, orderReference: 1, externalCommissionId: -1, commissionAmount: 2
  });
});

test("recognizes UTM content and common affiliate report headers", () => {
  const columns = report.guessColumns(["utm_content", "Order ID", "Affiliate Order Code", "Commission Amount"]);
  assert.deepEqual(columns, {
    subId: 0, orderReference: 1, externalCommissionId: 2, commissionAmount: 3
  });
  assert.equal(report.guessColumns(["Sub ID", "Order ID", "Est. Commission"]).commissionAmount, -1);
});

test("recognizes Shopee ID Pemesanan and does not mistake Tag Link for Sub ID", () => {
  const columns = report.guessColumns([
    "ID Pemesanan",
    "Kode Pesanan Affiliate",
    "Tag_link1",
    "Tag_link2",
    "Komisi Barang Shopee(Rp)"
  ]);
  assert.equal(columns.orderReference, 0);
  assert.equal(columns.externalCommissionId, 1);
  assert.equal(columns.subId, -1);
  assert.equal(columns.commissionAmount, 4);
});

test("parses Indonesian Rupiah formats without silently rounding fractions", () => {
  assert.equal(report.parseRupiah("Rp 12.500"), 12500);
  assert.equal(report.parseRupiah("12,500"), 12500);
  assert.equal(report.parseRupiah("12.500,00"), 12500);
  assert.throws(() => report.parseRupiah("12,50"), /pecahan/);
  assert.throws(() => report.parseRupiah("12.500,75"), /pecahan/);
  assert.throws(() => report.parseRupiah("-500"), /tidak valid/);
});

test("extracts Sub ID from redirected URLs and UTM fields", () => {
  assert.equal(report.cleanSubId("utm_content=FixKembalian-abc---"), "FixKembalian-abc---");
  assert.equal(report.cleanSubId("utm_content=FixKembalian-abc---&utm_source=an_11393331057"), "FixKembalian-abc---");
  assert.equal(report.cleanSubId("https://shopee.co.id/product/1/2?utm_content=FixKembalian-abc---"), "FixKembalian-abc---");
});

test("creates a stable transaction key and requires an order identity", () => {
  assert.equal(
    report.buildSourceItemKey("FixKembalian-abc---", "ORD-3", "AFF-3"),
    "FixKembalian-abc---:ORD-3:AFF-3"
  );
  assert.equal(report.buildSourceItemKey("FixKembalian-abc---", "ORD-3", ""), "FixKembalian-abc---:ORD-3");
  assert.throws(() => report.buildSourceItemKey("FixKembalian-abc---", "", ""), /wajib tersedia/);
  assert.throws(() => report.buildSourceItemKey("x".repeat(220), "ORDER", ""), /220 karakter/);
});
