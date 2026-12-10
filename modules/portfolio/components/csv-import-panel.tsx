"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select } from "@/components/ui/select";
import { ErrorState } from "@/components/ui/query-state";
import { TBody, TD, TH, THead, Table } from "@/components/ui/table";
import {
  IMPORT_FIELDS,
  IMPORT_FIELD_LABELS,
  MAX_IMPORT_BYTES,
  REQUIRED_IMPORT_FIELDS,
  canCommit,
  guessMapping,
  missingRequiredFields,
  parseCsvHeader,
  type ImportField,
  type ImportMapping,
} from "@/lib/csv-import";
import { formatDateTime } from "@/lib/format";
import { useCommitImportMutation, useImportPreviewMutation } from "@/hooks/use-portfolio";
import { useMoneyFormatter } from "@/hooks/use-fx";
import type { ImportCommitResult, ImportRowResult } from "@/services/api/portfolio";

const STATUS_LABEL: Record<ImportRowResult["status"], string> = {
  ok: "New",
  duplicate: "Skipped",
  error: "Error",
};

const STATUS_CLASS: Record<ImportRowResult["status"], string> = {
  ok: "text-emerald-300",
  duplicate: "text-amber-300",
  error: "text-red-300",
};

export function CsvImportPanel() {
  const preview = useImportPreviewMutation();
  const commit = useCommitImportMutation();
  const money = useMoneyFormatter();

  const [fileName, setFileName] = useState<string | null>(null);
  const [csvText, setCsvText] = useState<string | null>(null);
  const [headers, setHeaders] = useState<string[]>([]);
  const [mapping, setMapping] = useState<ImportMapping>({});
  const [fileError, setFileError] = useState<string | null>(null);
  const [result, setResult] = useState<ImportCommitResult | null>(null);

  const summary = preview.data?.summary ?? null;
  const missing = missingRequiredFields(mapping);

  function clearOutcome() {
    preview.reset();
    commit.reset();
    setResult(null);
  }

  async function handleFile(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    clearOutcome();
    if (file.size > MAX_IMPORT_BYTES) {
      setFileError("File is larger than 256 KB. Split it into smaller files.");
      setCsvText(null);
      setFileName(null);
      return;
    }
    const text = await file.text();
    const foundHeaders = parseCsvHeader(text);
    setFileError(null);
    setFileName(file.name);
    setCsvText(text);
    setHeaders(foundHeaders);
    setMapping(guessMapping(foundHeaders));
  }

  function changeMapping(field: ImportField, header: string) {
    clearOutcome();
    setMapping((prev) => ({ ...prev, [field]: header || undefined }));
  }

  function runPreview() {
    if (!csvText || missing.length > 0) return;
    preview.mutate({ csv: csvText, mapping });
  }

  function runCommit() {
    if (!csvText || !canCommit(summary)) return;
    commit.mutate(
      { csv: csvText, mapping },
      {
        onSuccess: (data) => {
          setResult(data);
          setCsvText(null);
          setFileName(null);
          setHeaders([]);
          setMapping({});
          preview.reset();
        },
      },
    );
  }

  const importableCount = summary?.importable ?? 0;

  return (
    <Card className="xl:col-span-2">
      <CardHeader>
        <CardTitle>Import CSV</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <p className="text-xs text-zinc-500">
          Upload a CSV, match its columns, check the preview, then import. Rows already recorded are skipped. Nothing
          is imported while any row has an error.
        </p>

        <label className="grid gap-1 text-xs text-zinc-400">
          CSV file
          <input
            type="file"
            accept=".csv,text/csv"
            onChange={handleFile}
            className="text-sm text-zinc-300 file:mr-3 file:rounded-md file:border file:border-zinc-700 file:bg-zinc-900 file:px-3 file:py-1.5 file:text-zinc-200"
          />
        </label>
        {fileError ? <ErrorState error={new Error(fileError)} /> : null}
        {fileName ? <p className="text-xs text-zinc-500">Loaded {fileName} · {headers.length} columns</p> : null}

        {result ? (
          <div role="status" className="rounded-md border border-emerald-900/60 bg-emerald-950/30 p-3 text-sm text-emerald-300">
            Imported {result.imported} transaction{result.imported === 1 ? "" : "s"}. Skipped {result.duplicates_skipped} already
            recorded.
          </div>
        ) : null}

        {csvText ? (
          <>
            <div className="grid gap-3 sm:grid-cols-2">
              {IMPORT_FIELDS.map((field) => {
                const required = REQUIRED_IMPORT_FIELDS.includes(field);
                return (
                  <label key={field} className="grid gap-1 text-xs text-zinc-400">
                    {IMPORT_FIELD_LABELS[field]}
                    {required ? " *" : ""}
                    <Select value={mapping[field] ?? ""} onChange={(event) => changeMapping(field, event.target.value)}>
                      <option value="">{required ? "Choose a column" : "Not in file"}</option>
                      {headers.map((header) => (
                        <option key={header} value={header}>
                          {header}
                        </option>
                      ))}
                    </Select>
                  </label>
                );
              })}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <Button type="button" variant="outline" onClick={runPreview} disabled={missing.length > 0 || preview.isPending}>
                {preview.isPending ? "Checking..." : "Preview"}
              </Button>
              {missing.length > 0 ? (
                <p className="text-xs text-zinc-500">
                  Map {missing.map((field) => IMPORT_FIELD_LABELS[field]).join(", ")} to continue.
                </p>
              ) : null}
            </div>
          </>
        ) : null}

        {preview.isError ? <ErrorState error={preview.error} onRetry={runPreview} /> : null}

        {summary ? (
          <div className="space-y-3">
            <dl className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-4">
              <Stat label="Rows" value={summary.total} />
              <Stat label="New" value={summary.importable} />
              <Stat label="Already recorded" value={summary.duplicates} />
              <Stat label="Errors" value={summary.errors} tone={summary.errors > 0 ? "error" : undefined} />
            </dl>

            {summary.errors > 0 ? (
              <p className="rounded-md border border-red-900/60 bg-red-950/30 p-3 text-sm text-red-300">
                Fix the rows marked Error in your CSV, then preview again.
              </p>
            ) : null}

            <div className="max-h-72 overflow-auto rounded-md border border-zinc-800">
              <Table>
                <THead>
                  <tr>
                    <TH>Line</TH>
                    <TH>Status</TH>
                    <TH>Type</TH>
                    <TH>Symbol</TH>
                    <TH className="text-right">Amount</TH>
                    <TH>When</TH>
                    <TH>Note</TH>
                  </tr>
                </THead>
                <TBody>
                  {preview.data?.rows.map((row) => (
                    <tr key={row.line} className="border-b border-zinc-900/60">
                      <TD>{row.line}</TD>
                      <TD className={STATUS_CLASS[row.status]}>{STATUS_LABEL[row.status]}</TD>
                      <TD>{row.transaction?.txn_type ?? "—"}</TD>
                      <TD>{row.transaction?.symbol ?? "—"}</TD>
                      <TD className="text-right">{row.transaction ? money.format(row.transaction.amount) : "—"}</TD>
                      <TD>{row.transaction ? formatDateTime(row.transaction.txn_time) : "—"}</TD>
                      <TD className="text-zinc-400">{row.reason ?? ""}</TD>
                    </tr>
                  ))}
                </TBody>
              </Table>
            </div>

            {commit.isError ? <ErrorState error={commit.error} /> : null}
            <Button type="button" className="w-full" onClick={runCommit} disabled={!canCommit(summary) || commit.isPending}>
              {commit.isPending
                ? "Importing..."
                : `Import ${importableCount} new transaction${importableCount === 1 ? "" : "s"}`}
            </Button>
          </div>
        ) : null}
      </CardContent>
    </Card>
  );
}

function Stat({ label, value, tone }: { label: string; value: number; tone?: "error" }) {
  return (
    <div className="rounded-md border border-zinc-800 p-3">
      <dt className="text-xs text-zinc-500">{label}</dt>
      <dd className={`text-lg font-semibold ${tone === "error" ? "text-red-300" : "text-zinc-100"}`}>{value}</dd>
    </div>
  );
}
