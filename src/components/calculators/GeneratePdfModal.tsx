'use client';

import * as React from 'react';
import * as DialogPrimitive from '@radix-ui/react-dialog';
import {
  CheckCircle,
  FilePdf,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

const STORAGE_NAME_KEY = 'ri_pdf_client_name';
const STORAGE_MOBILE_KEY = 'ri_pdf_client_phone';

interface GeneratePdfModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  calculatorTitle: string;
  rowCount: number;
  onConfirm: (clientName: string, clientMobile?: string) => Promise<void>;
}

export function GeneratePdfModal({
  open,
  onOpenChange,
  calculatorTitle,
  rowCount,
  onConfirm,
}: GeneratePdfModalProps) {
  const [name, setName] = React.useState('');
  const [mobile, setMobile] = React.useState('');
  const [nameError, setNameError] = React.useState('');
  const [mobileError, setMobileError] = React.useState('');
  const [submitError, setSubmitError] = React.useState('');
  const [isGenerating, setIsGenerating] = React.useState(false);

  React.useEffect(() => {
    if (!open) return;
    setNameError('');
    setMobileError('');
    setSubmitError('');
    try {
      const savedName = sessionStorage.getItem(STORAGE_NAME_KEY);
      const savedMobile = sessionStorage.getItem(STORAGE_MOBILE_KEY);
      if (savedName) setName(savedName);
      if (savedMobile) setMobile(savedMobile);
    } catch {
      // sessionStorage unavailable
    }
  }, [open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const trimmedMobile = mobile.trim();

    let hasErr = false;
    if (trimmedName.length < 2) {
      setNameError('Please enter your name (at least 2 characters).');
      hasErr = true;
    } else {
      setNameError('');
    }

    if (trimmedMobile.length > 0) {
      const digitsOnly = trimmedMobile.replace(/\D/g, '');
      const validChars = /^[+\d\s-]+$/.test(trimmedMobile);
      if (!validChars || digitsOnly.length < 10 || digitsOnly.length > 13) {
        setMobileError(
          'Please enter a valid 10-digit mobile number or leave it blank.',
        );
        hasErr = true;
      } else {
        setMobileError('');
      }
    } else {
      setMobileError('');
    }

    if (hasErr) return;

    setSubmitError('');
    setIsGenerating(true);
    try {
      try {
        sessionStorage.setItem(STORAGE_NAME_KEY, trimmedName);
        if (trimmedMobile) {
          sessionStorage.setItem(STORAGE_MOBILE_KEY, trimmedMobile);
        } else {
          sessionStorage.removeItem(STORAGE_MOBILE_KEY);
        }
      } catch {
        // Ignore storage errors
      }

      await onConfirm(trimmedName, trimmedMobile || undefined);
      onOpenChange(false);
    } catch (err) {
      console.error('PDF generation failed:', err);
      setSubmitError(
        'Could not generate your PDF right now. Please try again.',
      );
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <DialogPrimitive.Root
      open={open}
      onOpenChange={(next) => {
        if (!isGenerating) onOpenChange(next);
      }}
    >
      <DialogPrimitive.Portal>
        <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-[#0A1628]/55 backdrop-blur-[2px]" />
        <DialogPrimitive.Content
          aria-describedby="pdf-modal-description"
          className="fixed left-1/2 top-1/2 z-50 w-[92vw] max-w-md -translate-x-1/2 -translate-y-1/2 rounded-2xl border border-[var(--color-border)] bg-[var(--color-card)] p-6 shadow-[var(--shadow-xl)] focus-visible:outline-none"
        >
          <div className="flex items-start justify-between gap-3 border-b border-[var(--color-border)] pb-4">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[var(--color-primary-soft)] text-[var(--color-primary)]">
                <FilePdf size={22} weight="fill" aria-hidden="true" />
              </span>
              <div>
                <DialogPrimitive.Title className="text-lg font-bold text-[var(--color-secondary)]">
                  Download Calculation PDF
                </DialogPrimitive.Title>
                <p className="text-xs font-medium text-[var(--color-primary)]">
                  {calculatorTitle}
                </p>
              </div>
            </div>
            <DialogPrimitive.Close
              disabled={isGenerating}
              aria-label="Close modal"
              className="inline-flex min-h-[38px] min-w-[38px] cursor-pointer items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-foreground)] transition-colors hover:bg-[var(--color-muted)] disabled:opacity-50"
            >
              <X size={18} weight="regular" aria-hidden="true" />
            </DialogPrimitive.Close>
          </div>

          <DialogPrimitive.Description
            id="pdf-modal-description"
            className="mt-3 text-sm text-[var(--color-muted-foreground)]"
          >
            Enter your name to personalize the top header of your Right
            Investment report.
          </DialogPrimitive.Description>

          <form onSubmit={handleSubmit} noValidate className="mt-4 flex flex-col gap-4">
            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pdf-client-name"
                className="text-sm font-semibold text-[var(--color-foreground)]"
              >
                Your Name <span className="text-[var(--color-destructive)]">*</span>
              </label>
              <Input
                id="pdf-client-name"
                type="text"
                autoFocus
                maxLength={80}
                placeholder="e.g., Rohan Kulkarni"
                value={name}
                aria-invalid={Boolean(nameError)}
                aria-describedby={nameError ? 'pdf-client-name-err' : undefined}
                disabled={isGenerating}
                onChange={(e) => {
                  setName(e.target.value);
                  if (nameError) setNameError('');
                }}
              />
              {nameError && (
                <p
                  id="pdf-client-name-err"
                  role="alert"
                  className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-destructive)]"
                >
                  <WarningCircle
                    size={15}
                    weight="fill"
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{nameError}</span>
                </p>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label
                htmlFor="pdf-client-mobile"
                className="text-sm font-semibold text-[var(--color-foreground)]"
              >
                Mobile Number{' '}
                <span className="text-xs font-normal text-[var(--color-muted-foreground)]">
                  (Optional)
                </span>
              </label>
              <Input
                id="pdf-client-mobile"
                type="tel"
                inputMode="tel"
                maxLength={16}
                placeholder="e.g., 98765 43210"
                value={mobile}
                aria-invalid={Boolean(mobileError)}
                aria-describedby={
                  mobileError ? 'pdf-client-mobile-err' : undefined
                }
                disabled={isGenerating}
                onChange={(e) => {
                  setMobile(e.target.value);
                  if (mobileError) setMobileError('');
                }}
              />
              {mobileError && (
                <p
                  id="pdf-client-mobile-err"
                  role="alert"
                  className="flex items-start gap-1.5 text-xs font-medium text-[var(--color-destructive)]"
                >
                  <WarningCircle
                    size={15}
                    weight="fill"
                    className="mt-0.5 shrink-0"
                    aria-hidden="true"
                  />
                  <span>{mobileError}</span>
                </p>
              )}
            </div>

            {submitError && (
              <p
                role="alert"
                className="flex items-start gap-1.5 rounded-lg bg-[var(--color-destructive-soft)] p-2.5 text-xs font-medium text-[var(--color-destructive)]"
              >
                <WarningCircle
                  size={15}
                  weight="fill"
                  className="mt-0.5 shrink-0"
                  aria-hidden="true"
                />
                <span>{submitError}</span>
              </p>
            )}

            <div className="mt-1 flex items-center justify-end gap-2.5">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                disabled={isGenerating}
                onClick={() => onOpenChange(false)}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                variant="primary"
                size="sm"
                disabled={isGenerating}
              >
                <FilePdf size={17} weight="fill" aria-hidden="true" />
                <span>
                  {isGenerating ? 'Generating PDF...' : 'Download PDF'}
                </span>
              </Button>
            </div>
          </form>
        </DialogPrimitive.Content>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
