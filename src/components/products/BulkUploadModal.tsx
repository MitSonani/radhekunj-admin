'use client';

import { useRef, useState, type ChangeEvent, type DragEvent } from 'react';
import { Button } from '@/components/common/Button';
import { Modal } from '@/components/common/Modal';
import { FormError } from '@/components/forms/FormError';
import { useProductMutations } from '@/hooks/useProductMutations';
import type { BulkUploadResult } from '@/services/api';
import { ApiError } from '@/types/api';

const MAX_FILE_SIZE_BYTES = 15 * 1024 * 1024; // 15MB
const ALLOWED_EXTENSIONS = ['.csv', '.xlsx', '.xls'];

function formatBytes(bytes: number): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
}

function isValidFileExtension(fileName: string): boolean {
  const lower = fileName.toLowerCase();
  return ALLOWED_EXTENSIONS.some((ext) => lower.endsWith(ext));
}

interface BulkUploadModalProps {
  open: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

export function BulkUploadModal({ open, onClose, onSuccess }: BulkUploadModalProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<BulkUploadResult | null>(null);

  const {
    bulkUpload,
    downloadTemplate,
    isBulkUploading,
    isDownloadingTemplate,
    error: apiError,
    setError: setApiError,
  } = useProductMutations();

  const resetState = () => {
    setSelectedFile(null);
    setValidationError(null);
    setResult(null);
    setApiError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleModalClose = () => {
    if (isBulkUploading) return;
    resetState();
    onClose();
  };

  const handleValidateAndSetFile = (file: File) => {
    setValidationError(null);
    setResult(null);
    setApiError(null);

    if (!isValidFileExtension(file.name)) {
      setValidationError('Please select a valid CSV (.csv) or Excel (.xlsx, .xls) file.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      setValidationError(
        `File size (${formatBytes(file.size)}) exceeds the maximum allowed size of 15 MB.`
      );
      return;
    }

    setSelectedFile(file);
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      handleValidateAndSetFile(file);
    }
  };

  const handleDragOver = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);

    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleValidateAndSetFile(file);
    }
  };

  const handleDownloadTemplate = async () => {
    try {
      await downloadTemplate();
    } catch {
      // Error handled via useProductMutations
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      setValidationError('Please select a file to upload.');
      return;
    }

    setValidationError(null);
    setApiError(null);

    try {
      const uploadResult = await bulkUpload(selectedFile);
      setResult(uploadResult);

      if (
        (uploadResult.productsCreated > 0 ||
          uploadResult.productsUpdated > 0 ||
          uploadResult.variantsCreated > 0 ||
          uploadResult.variantsUpdated > 0) &&
        onSuccess
      ) {
        onSuccess();
      }
    } catch (err) {
      if (err instanceof ApiError && err.details && typeof err.details === 'object') {
        const detailsObj = err.details as Record<string, unknown>;
        if (Array.isArray(detailsObj.errors)) {
          setResult(err.details as BulkUploadResult);
        }
      }
    }
  };

  return (
    <Modal
      open={open}
      onClose={handleModalClose}
      title="Bulk Upload Products"
      className="max-w-2xl"
      footer={
        <div className="flex w-full items-center justify-between gap-3">
          <div>
            {result && (
              <Button
                variant="outline"
                size="sm"
                onClick={resetState}
                disabled={isBulkUploading}
              >
                Upload Another File
              </Button>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleModalClose}
              disabled={isBulkUploading}
            >
              {result ? 'Done' : 'Cancel'}
            </Button>
            <Button
              variant="primary"
              onClick={handleUpload}
              disabled={!selectedFile || isBulkUploading || Boolean(result && result.success)}
              isLoading={isBulkUploading}
            >
              {isBulkUploading ? 'Uploading & Processing...' : 'Upload Products'}
            </Button>
          </div>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Template Download Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-lg border border-border-subtle bg-surface-muted/50 p-3.5">
          <div className="space-y-0.5">
            <p className="text-sm font-medium text-text">Need the proper spreadsheet format?</p>
            <p className="text-xs text-text-muted">
              Download our sample CSV template containing all required columns and variant examples.
            </p>
          </div>
          <Button
            variant="secondary"
            size="sm"
            onClick={handleDownloadTemplate}
            isLoading={isDownloadingTemplate}
            className="shrink-0"
          >
            <svg
              className="h-4 w-4 mr-1.5"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth="2"
                d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"
              />
            </svg>
            Download Template
          </Button>
        </div>

        {/* Drag & Drop File Zone */}
        {!result && (
          <div
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
            className={`cursor-pointer rounded-lg border-2 border-dashed p-6 text-center transition-colors ${
              isDragging
                ? 'border-primary bg-primary/5'
                : selectedFile
                ? 'border-border-subtle bg-surface-muted/30 hover:border-text-secondary'
                : 'border-border hover:border-text-secondary hover:bg-surface-muted/20'
            }`}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv, application/vnd.openxmlformats-officedocument.spreadsheetml.sheet, application/vnd.ms-excel"
              onChange={handleFileChange}
              className="hidden"
            />

            <div className="flex flex-col items-center justify-center space-y-2">
              <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface-muted text-text-muted">
                {selectedFile ? (
                  <svg className="h-6 w-6 text-primary" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                ) : (
                  <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"
                    />
                  </svg>
                )}
              </div>

              {selectedFile ? (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text">{selectedFile.name}</p>
                  <p className="text-xs text-text-muted">{formatBytes(selectedFile.size)}</p>
                  <p className="text-xs text-primary font-medium pt-1">
                    Click or drag & drop another file to replace
                  </p>
                </div>
              ) : (
                <div className="space-y-1">
                  <p className="text-sm font-semibold text-text">
                    Click to browse or drag & drop Excel / CSV file
                  </p>
                  <p className="text-xs text-text-muted">
                    Supports Excel (.xlsx, .xls) and CSV (.csv) up to 15 MB
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Validation or API Errors */}
        {validationError && <FormError message={validationError} />}
        {apiError && !result && <FormError message={apiError} />}

        {/* Processing Indicator */}
        {isBulkUploading && (
          <div className="flex items-center justify-center gap-3 rounded-lg border border-border bg-surface-muted/50 p-4">
            <svg className="h-5 w-5 animate-spin text-primary" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            <span className="text-sm font-medium text-text">
              Validating rows, parsing variants, and synchronizing catalog...
            </span>
          </div>
        )}

        {/* Upload Result Summary */}
        {result && (
          <div className="space-y-3">
            <div
              className={`rounded-lg border p-4 text-sm ${
                result.success
                  ? 'border-emerald-200 bg-emerald-50 text-emerald-900 dark:border-emerald-900/50 dark:bg-emerald-950/20 dark:text-emerald-300'
                  : 'border-amber-200 bg-amber-50 text-amber-900 dark:border-amber-900/50 dark:bg-amber-950/20 dark:text-amber-300'
              }`}
            >
              <div className="flex items-center gap-2 font-semibold text-base mb-2">
                <span>{result.success ? '✓' : '⚠️'}</span>
                <span>
                  {result.success
                    ? 'Bulk upload processed successfully!'
                    : `Completed with ${result.errors.length} validation error(s)`}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-current/10">
                <div className="rounded bg-black/5 dark:bg-white/5 p-2">
                  <div className="text-xs text-text-muted">Total Rows</div>
                  <div className="text-lg font-bold">{result.totalRows}</div>
                </div>
                <div className="rounded bg-black/5 dark:bg-white/5 p-2">
                  <div className="text-xs text-text-muted">Products Created</div>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {result.productsCreated}
                  </div>
                </div>
                <div className="rounded bg-black/5 dark:bg-white/5 p-2">
                  <div className="text-xs text-text-muted">Products Updated</div>
                  <div className="text-lg font-bold">{result.productsUpdated}</div>
                </div>
                <div className="rounded bg-black/5 dark:bg-white/5 p-2">
                  <div className="text-xs text-text-muted">Variants Created</div>
                  <div className="text-lg font-bold text-emerald-600 dark:text-emerald-400">
                    {result.variantsCreated}
                  </div>
                </div>
              </div>

              {result.variantsUpdated > 0 && (
                <p className="mt-2 text-xs">
                  Variants updated: <strong>{result.variantsUpdated}</strong>
                </p>
              )}
            </div>

            {/* Error table */}
            {result.errors.length > 0 && (
              <div className="space-y-1.5">
                <p className="text-xs font-semibold text-danger">
                  Row Validation Errors ({result.errors.length}):
                </p>
                <div className="max-h-52 overflow-y-auto rounded-lg border border-red-200 dark:border-red-900/50">
                  <table className="w-full text-left text-xs">
                    <thead className="sticky top-0 bg-red-100/80 dark:bg-red-950/60 font-semibold text-red-900 dark:text-red-200">
                      <tr>
                        <th className="px-3 py-2 w-16">Row</th>
                        <th className="px-3 py-2 w-36">Identifier / SKU</th>
                        <th className="px-3 py-2">Error Details</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-red-100 dark:divide-red-900/30">
                      {result.errors.map((err, idx) => (
                        <tr key={idx} className="bg-red-50/40 dark:bg-red-950/20">
                          <td className="px-3 py-2 font-mono font-medium text-text">{err.row}</td>
                          <td className="px-3 py-2 font-mono text-text-secondary">
                            {err.identifier || '—'}
                          </td>
                          <td className="px-3 py-2 text-danger">{err.error}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </Modal>
  );
}
