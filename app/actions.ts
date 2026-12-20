"use server";

import { createClient } from "@supabase/supabase-js";
import { Resend } from "resend";

export interface ContactActionState {
  success: boolean;
  message: string;
  fieldErrors?: Partial<Record<"name" | "email" | "message", string>>;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function submitContact(
  _prevState: ContactActionState,
  formData: FormData
): Promise<ContactActionState> {
  // 1. Honeypot check (bots fill hidden "website" field)
  const honeypot = String(formData.get("website") || "").trim();
  if (honeypot.length > 0) {
    return {
      success: true,
      message: "Thanks! Your message has been received.",
    };
  }

  // 2. Validate inputs
  const name = String(formData.get("name") || "").trim();
  const email = String(formData.get("email") || "").trim();
  const message = String(formData.get("message") || "").trim();
  const turnstileToken = String(formData.get("cf-turnstile-response") || "").trim();

  const fieldErrors: ContactActionState["fieldErrors"] = {};
  if (name.length < 2 || name.length > 120) {
    fieldErrors.name = "Please enter your name (2–120 characters).";
  }
  if (!EMAIL_RE.test(email) || email.length > 254) {
    fieldErrors.email = "Please enter a valid email address.";
  }
  if (message.length < 5 || message.length > 3000) {
    fieldErrors.message = "Please enter a short message (5–3000 characters).";
  }
  if (Object.keys(fieldErrors).length > 0) {
    return {
      success: false,
      message: "Please fix the highlighted fields.",
      fieldErrors,
    };
  }

  // 3. Optional Cloudflare Turnstile verification
  const turnstileSecret = process.env.TURNSTILE_SECRET_KEY;
  if (turnstileSecret) {
    if (!turnstileToken) {
      return {
        success: false,
        message: "Please complete the verification check and try again.",
      };
    }
    try {
      const verifyRes = await fetch(
        "https://challenges.cloudflare.com/turnstile/v0/siteverify",
        {
          method: "POST",
          headers: { "Content-Type": "application/x-www-form-urlencoded" },
          body: new URLSearchParams({
            secret: turnstileSecret,
            response: turnstileToken,
          }),
        }
      );
      const verifyJson = (await verifyRes.json()) as { success?: boolean };
      if (!verifyJson.success) {
        return {
          success: false,
          message: "Verification failed. Please refresh and try again.",
        };
      }
    } catch {
      return {
        success: false,
        message: "Could not verify security check right now. Please try again.",
      };
    }
  }

  // 4. Persist to Supabase
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey =
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ||
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return {
      success: false,
      message:
        "Contact backend isn't configured yet. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY in your environment.",
    };
  }

  try {
    const supabase = createClient(supabaseUrl, supabaseKey);
    const { error: dbError } = await supabase
      .from("contacts")
      .insert([{ name, email, message }]);

    if (dbError) {
      console.error("Supabase contact insert failed:", dbError.message);
      return {
        success: false,
        message: "Could not save your message right now. Please try again later.",
      };
    }
  } catch (err) {
    console.error("Supabase error:", err);
    return {
      success: false,
      message: "Database error occurred. Please try again later.",
    };
  }

  // 5. Send notification email via Resend (server-side only)
  const resendApiKey = process.env.RESEND_API_KEY;
  const notifyTo = process.env.CONTACT_NOTIFICATION_EMAIL;
  if (resendApiKey && notifyTo) {
    try {
      const resend = new Resend(resendApiKey);
      const from = process.env.RESEND_FROM_EMAIL || "BiteDrop <onboarding@resend.dev>";
      await resend.emails.send({
        from,
        to: [notifyTo],
        replyTo: email,
        subject: `New BiteDrop Inquiry from ${name}`,
        text: `Name: ${name}\nEmail: ${email}\n\nMessage:\n${message}`,
      });
    } catch (err) {
      // Do not fail the submission if email delivery has a transient issue
      console.error("Resend email error:", err);
    }
  }

  return {
    success: true,
    message: "Message sent! Our team will get back to you within 24 hours.",
  };
}
