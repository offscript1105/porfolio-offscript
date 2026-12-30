import { z } from "zod";
export const contactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name.").max(100),
  email: z.email("Please enter a valid email.").max(254),
  project_type: z.enum([
    "Website",
    "E-commerce",
    "UI/UX Design",
    "3D & Motion",
    "Brand Identity",
    "Something else",
  ]),
  budget: z.string().trim().min(1, "Please include a budget or say you’re not sure.").max(100),
  message: z.string().trim().min(10, "Tell us a little more about your idea.").max(5000),
  trap: z.string().max(200).default(""),
});
