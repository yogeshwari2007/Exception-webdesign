"use client";

import React, { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ShieldAlert, X, ArrowRight } from "lucide-react";
import { TICKET_LIST, TICKET_TIERS, type TicketId } from "@/data/tickets";
import { SUMMIT } from "@/data/summit";
import { useSummit } from "./SummitContext";

interface FormErrors {
  fullName?: string;
  email?: string;
}

export function RegistrationModal() {
  const {
    isRegisterOpen,
    closeRegister,
    selectedTicket,
    setSelectedTicket,
  } = useSummit();

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [organization, setOrganization] = useState("");
  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const tier = TICKET_TIERS[selectedTicket];

  // Lock body scroll while open
  useEffect(() => {
    if (isRegisterOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isRegisterOpen]);

  const validate = (): FormErrors => {
    const next: FormErrors = {};
    if (fullName.trim().length < 2) {
      next.fullName = "Please enter your full name (at least 2 characters).";
    }
    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
    if (!emailPattern.test(email.trim())) {
      next.email = "Please enter a valid email address.";
    }
    return next;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validation = validate();
    setErrors(validation);
    if (Object.keys(validation).length > 0) return;

    const code = `TS27-${selectedTicket === "vip" ? "VIP" : "STD"}-${String(
      Math.floor(1000 + Math.random() * 9000)
    )}`;
    setSubmittedRef(code);
  };

  const handleResetAndClose = () => {
    setSubmittedRef(null);
    setErrors({});
    setFullName("");
    setEmail("");
    setOrganization("");
    closeRegister();
  };

  return (
    <AnimatePresence>
      {isRegisterOpen && (
        <div
          className="fixed inset-0 z-[75] flex items-center justify-center p-4 sm:p-6"
          role="dialog"
          aria-modal="true"
          aria-labelledby="register-modal-title"
        >
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={closeRegister}
            className="absolute inset-0 bg-obsidian/80 backdrop-blur-sm"
          />

          {/* Modal Surface */}
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.97 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 max-h-[92vh] w-full max-w-xl overflow-y-auto border border-white/15 bg-charcoal text-ivory shadow-2xl"
          >
            {/* Header */}
            <div className="flex items-start justify-between border-b border-line-dark px-6 py-5 sm:px-8">
              <div>
                <p className="font-mono text-[10px] tracking-[0.22em] text-signal uppercase">
                  {SUMMIT.brandMark} · Demo Registration
                </p>
                <h2
                  id="register-modal-title"
                  className="mt-1.5 font-display text-2xl font-bold tracking-[-0.03em] text-ivory sm:text-3xl"
                >
                  {submittedRef ? "SIGNAL RESERVED." : "CLAIM YOUR PASS."}
                </h2>
              </div>
              <button
                type="button"
                onClick={closeRegister}
                aria-label="Close registration modal"
                className="flex h-9 w-9 cursor-pointer items-center justify-center border border-white/15 text-ivory/75 transition-colors hover:border-signal hover:text-ivory"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 py-6 sm:px-8 sm:py-7">
              {submittedRef ? (
                /* === POLISHED DEMO SUCCESS STATE === */
                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <div className="mb-6 flex items-center gap-3 border border-signal/40 bg-signal/10 px-4 py-3 text-sm text-ivory">
                    <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-signal text-obsidian">
                      <Check className="h-3.5 w-3.5" />
                    </span>
                    <span>
                      Demo reservation preview created for <strong>{fullName.trim()}</strong>.
                    </span>
                  </div>

                  <div className="border border-line-dark bg-obsidian p-5">
                    <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
                      <span className={selectedTicket === "vip" ? "text-amber" : "text-signal"}>
                        {tier.name}
                      </span>
                      <span className="text-muted">REF // {submittedRef}</span>
                    </div>
                    <p className="mt-3 font-display text-3xl font-bold text-ivory">
                      {tier.priceFormatted}
                      <span className="ml-2 font-mono text-[10px] font-normal tracking-[0.14em] text-muted uppercase">
                        demo total
                      </span>
                    </p>
                    <dl className="mt-4 grid grid-cols-1 gap-2 border-t border-line-dark pt-4 text-xs sm:grid-cols-2">
                      <div>
                        <dt className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                          Attendee
                        </dt>
                        <dd className="mt-0.5 text-ivory">{fullName.trim()}</dd>
                      </div>
                      <div>
                        <dt className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                          Email
                        </dt>
                        <dd className="mt-0.5 text-ivory">{email.trim()}</dd>
                      </div>
                      {organization.trim() && (
                        <div>
                          <dt className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                            Organisation / College
                          </dt>
                          <dd className="mt-0.5 text-ivory">{organization.trim()}</dd>
                        </div>
                      )}
                      <div>
                        <dt className="font-mono text-[9px] tracking-[0.16em] text-muted uppercase">
                          Venue &amp; Dates
                        </dt>
                        <dd className="mt-0.5 text-ivory">
                          {SUMMIT.datesShort} · {SUMMIT.venueShort}
                        </dd>
                      </div>
                    </dl>
                  </div>

                  <p className="mt-4 flex items-start gap-2 font-mono text-[10px] leading-relaxed tracking-[0.06em] text-muted">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
                    <span>
                      Frontend demo only: no payment was charged and no live ticket was
                      issued on a server.
                    </span>
                  </p>

                  <div className="mt-6 flex flex-wrap justify-end gap-3">
                    <button
                      type="button"
                      onClick={() => setSubmittedRef(null)}
                      className="cursor-pointer border border-white/20 px-4 py-3 font-mono text-[10px] tracking-[0.16em] text-ivory uppercase transition-colors hover:border-signal hover:text-signal"
                    >
                      Register Another
                    </button>
                    <button
                      type="button"
                      onClick={handleResetAndClose}
                      className="cursor-pointer bg-signal px-5 py-3 font-mono text-[10px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors hover:bg-amber"
                    >
                      Done
                    </button>
                  </div>
                </motion.div>
              ) : (
                /* === REGISTRATION FORM === */
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  {/* Live Selected Pass Summary / Switcher */}
                  <div className="border border-line-dark bg-obsidian p-4">
                    <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] uppercase">
                      <span className="text-muted">Selected Pass</span>
                      <span
                        className={`font-semibold ${
                          selectedTicket === "vip" ? "text-amber" : "text-signal"
                        }`}
                      >
                        {tier.priceFormatted}
                      </span>
                    </div>
                    <div className="grid grid-cols-2 gap-2">
                      {TICKET_LIST.map((option) => {
                        const active = selectedTicket === option.id;
                        return (
                          <button
                            key={option.id}
                            type="button"
                            onClick={() => setSelectedTicket(option.id as TicketId)}
                            className={`cursor-pointer border px-3 py-2.5 text-left transition-colors ${
                              active
                                ? option.id === "vip"
                                  ? "border-amber bg-amber/15 text-ivory"
                                  : "border-signal bg-signal/15 text-ivory"
                                : "border-white/10 bg-transparent text-ivory/60 hover:border-white/30"
                            }`}
                          >
                            <span className="block font-mono text-[10px] font-semibold tracking-[0.16em] uppercase">
                              {option.name}
                            </span>
                            <span className="mt-0.5 block font-display text-sm font-bold">
                              {option.priceFormatted}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="reg-name"
                      className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-ivory/75 uppercase"
                    >
                      Full Name <span className="text-signal">*</span>
                    </label>
                    <input
                      id="reg-name"
                      name="fullName"
                      type="text"
                      autoComplete="name"
                      value={fullName}
                      onChange={(e) => {
                        setFullName(e.target.value);
                        if (errors.fullName) {
                          setErrors((prev) => ({ ...prev, fullName: undefined }));
                        }
                      }}
                      placeholder="e.g. Ananya Krishnan"
                      aria-invalid={Boolean(errors.fullName)}
                      aria-describedby={errors.fullName ? "reg-name-error" : undefined}
                      className={`w-full border bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/60 focus:outline-none ${
                        errors.fullName
                          ? "border-signal"
                          : "border-white/15 focus:border-signal"
                      }`}
                    />
                    {errors.fullName && (
                      <p
                        id="reg-name-error"
                        role="alert"
                        className="mt-1.5 font-mono text-[11px] text-signal"
                      >
                        {errors.fullName}
                      </p>
                    )}
                  </div>

                  {/* Email Address */}
                  <div>
                    <label
                      htmlFor="reg-email"
                      className="mb-1.5 block font-mono text-[10px] tracking-[0.18em] text-ivory/75 uppercase"
                    >
                      Email Address <span className="text-signal">*</span>
                    </label>
                    <input
                      id="reg-email"
                      name="email"
                      type="email"
                      autoComplete="email"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        if (errors.email) {
                          setErrors((prev) => ({ ...prev, email: undefined }));
                        }
                      }}
                      placeholder="you@domain.com"
                      aria-invalid={Boolean(errors.email)}
                      aria-describedby={errors.email ? "reg-email-error" : undefined}
                      className={`w-full border bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/60 focus:outline-none ${
                        errors.email
                          ? "border-signal"
                          : "border-white/15 focus:border-signal"
                      }`}
                    />
                    {errors.email && (
                      <p
                        id="reg-email-error"
                        role="alert"
                        className="mt-1.5 font-mono text-[11px] text-signal"
                      >
                        {errors.email}
                      </p>
                    )}
                  </div>

                  {/* Optional Organisation / College */}
                  <div>
                    <label
                      htmlFor="reg-org"
                      className="mb-1.5 flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-ivory/75 uppercase"
                    >
                      <span>Organisation or College</span>
                      <span className="text-muted">Optional</span>
                    </label>
                    <input
                      id="reg-org"
                      name="organization"
                      type="text"
                      autoComplete="organization"
                      value={organization}
                      onChange={(e) => setOrganization(e.target.value)}
                      placeholder="Studio, company, or university"
                      className="w-full border border-white/15 bg-obsidian px-4 py-3 text-sm text-ivory placeholder:text-muted/60 focus:border-signal focus:outline-none"
                    />
                  </div>

                  {/* Demo Disclaimer */}
                  <p className="flex items-start gap-2 border-t border-line-dark pt-4 font-mono text-[10px] leading-relaxed text-muted">
                    <ShieldAlert className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber" />
                    <span>
                      Frontend demo interaction: submitting previews a sample TS//27 pass
                      and does not process payments or store your details.
                    </span>
                  </p>

                  {/* Submit */}
                  <button
                    type="submit"
                    className={`group flex w-full cursor-pointer items-center justify-center gap-2 px-6 py-4 font-mono text-[11px] font-semibold tracking-[0.18em] text-obsidian uppercase transition-colors ${
                      selectedTicket === "vip"
                        ? "bg-amber hover:bg-ivory"
                        : "bg-signal hover:bg-amber"
                    }`}
                  >
                    <span>
                      Complete Demo Registration · {tier.priceFormatted}
                    </span>
                    <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </button>
                </form>
              )}
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
