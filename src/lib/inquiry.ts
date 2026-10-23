import { brand } from "@/lib/brand";

export const projectTypes = ["Residential", "Commercial", "Hospitality", "Interior Design", "Renovation"] as const;

export type Inquiry = { name: string; email: string; projectType: string; message: string };
export type InquiryErrors = Partial<Record<keyof Inquiry, string>>;
export const whatsappNumber = brand.whatsapp;

export function validateInquiry(values: Inquiry): InquiryErrors {
  const errors: InquiryErrors = {};
  if (!values.name.trim()) errors.name = "Please enter your name.";
  else if (values.name.trim().length > 120) errors.name = "Please use 120 characters or fewer.";
  if (!values.email.trim()) errors.email = "Please enter your email address.";
  else if (values.email.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim()) || values.email.split("@")[1]?.includes("..")) errors.email = "Please enter a valid email address.";
  if (!(projectTypes as readonly string[]).includes(values.projectType)) errors.projectType = "Please select a project type.";
  if (!values.message.trim()) errors.message = "Please tell us about your project.";
  else if (values.message.trim().length > 2000) errors.message = "Please use 2,000 characters or fewer.";
  return errors;
}

export function inquiryUrl(values: Inquiry, project?: string) {
  if (Object.keys(validateInquiry(values)).length) throw new Error("Invalid inquiry");
  const body = ["Hello VANTRA STUDIO, I would like to discuss a project.", "", ...(project ? ["Regarding: " + project] : []), "Name: " + values.name.trim(), "Email: " + values.email.trim(), "Project type: " + values.projectType, "", values.message.trim()].join("\n");
  return "https://wa.me/" + whatsappNumber + "?text=" + encodeURIComponent(body);
}
