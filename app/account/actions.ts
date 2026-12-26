"use server";

import { redirect } from "next/navigation";
import { authenticate, endSession } from "./store";

export async function submitAccount(previous: string, data: FormData) {
  const email = String(data.get("email") || "").trim().toLowerCase();
  const password = String(data.get("password") || "");
  const names = data.get("mode") === "register" ? {
    firstName: String(data.get("firstName") || "").trim(),
    lastName: String(data.get("lastName") || "").trim(),
  } : null;
  if (names && (!names.firstName || !names.lastName)) return "Enter your first and last name.";
  if (names && (names.firstName.length > 100 || names.lastName.length > 100)) return "Use up to 100 characters for each name.";
  if (email.length > 254 || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return "Enter a valid email address.";
  if (names && (password.length < 6 || password.length > 12)) return "Use a password of 6–12 characters.";
  // Existing customers may have longer passwords from the previous signup rules.
  if (!names && (password.length < 6 || password.length > 128)) return "Check your email and password.";
  const warning = await authenticate(email, password, names);
  if (warning) return warning;
  redirect("/history");
}

export async function signOut() {
  await endSession();
  redirect("/");
}
