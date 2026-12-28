"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import TurnstileWidget from "@/components/forms/TurnstileWidget";
import { isInvalidTokenError, useFormToken } from "@/components/forms/useFormToken";
import { getAttributionForSubmit } from "@/lib/attribution";
import { MERITHUB_ASSESSMENT_URL } from "@/lib/constants";
import { trackLead } from "@/lib/track";
import OneToggle from "./OneToggle";
import { enhance } from "./enhance";

const REGION = "au";

/** Adds behaviour to the server-rendered HTML right before it. The form uses the same API, token, attribution and tracking as LeadForm. */
export default function PageV2Client() {
  const ref = useRef<HTMLSpanElement>(null);
  const turnstile = useRef("");
  const [slot, setSlot] = useState<Element | null>(null);
  const { ensureSubmitToken, refreshFormToken } = useFormToken();

  useEffect(() => {
    const root = ref.current?.previousElementSibling as HTMLElement | null;
    if (!root) return;
    const frame = requestAnimationFrame(() => setSlot(root.querySelector(".nx-ts")));

    const submit = async (v: Record<string, string>) => {
      const digits = (v.phone.match(/\d/g) || []).length;
      if (digits < 7 || digits > 15) return { ok: false, error: "Please enter a valid phone number (7 to 15 digits)." };
      const subject = [v.topic, v.goal && `Goal: ${v.goal}`].filter(Boolean).join(". ").slice(0, 100);
      const send = (token: { t: number; s: string } | null) =>
        fetch("/api/free-assessment", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...getAttributionForSubmit(REGION),
            ...(token ?? {}),
            ...(turnstile.current ? { "cf-turnstile-response": turnstile.current } : {}),
            submitType: "free_assessment",
            region: REGION,
            source: "page_v2",
            parentName: v.parentName.trim(),
            phone: v.phone.trim(),
            email: v.email.trim(),
            yearLevel: v.year,
            ...(subject ? { subject } : {}),
            ...(v.contact ? { preferredTime: `Reach by: ${v.contact}` } : {}),
            website: v.website,
          }),
        });
      try {
        let res = await send(await ensureSubmitToken());
        let data = await res.json().catch(() => ({}));
        if (isInvalidTokenError(res.status, data)) {
          const retry = await refreshFormToken(true);
          if (retry) {
            res = await send(retry);
            data = await res.json().catch(() => ({}));
          }
        }
        if (!res.ok) return { ok: false, error: data.error || "Something went wrong. Please try again." };
        if (!v.website?.trim() && !data.spam) trackLead("free_assessment", { region: REGION, year_level: v.year });
        return { ok: true, link: MERITHUB_ASSESSMENT_URL };
      } catch {
        return { ok: false, error: "Something went wrong and your details were not sent. Please try again." };
      }
    };

    const cleanup = enhance(root, { submit, onWhatsApp: () => trackLead("whatsapp", { region: REGION }) });
    return () => {
      cancelAnimationFrame(frame);
      cleanup();
    };
  }, [ensureSubmitToken, refreshFormToken]);

  return (
    <>
      <span ref={ref} hidden />
      <OneToggle />
      {slot ? createPortal(<TurnstileWidget onTokenChange={(t) => { turnstile.current = t; }} />, slot) : null}
    </>
  );
}
