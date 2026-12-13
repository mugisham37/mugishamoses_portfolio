"use client";
import { useSearchParams } from "next/navigation";
import { ContactForm } from "@/components/sections/ContactForm";

/** Reads ?service= (from the Services sheet) to preselect the project type. */
export function ServicePreset() {
  return <ContactForm service={useSearchParams().get("service")} />;
}
