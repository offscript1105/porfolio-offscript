import { createServerFn } from "@tanstack/react-start";
import { contactSchema } from "./contact-schema";
export const submitContact = createServerFn({ method: "POST" })
  .inputValidator(contactSchema)
  .handler(async ({ data }) => {
    const { trap, ...submission } = data;
    const id = crypto.randomUUID();
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("contact_submissions").insert({ id, ...submission });
    if (error) {
      console.error("Contact submission could not be stored", error.code);
      return { ok: false };
    }
    if (!trap) {
      const { notifyOwner } = await import("@lovable.dev/email-js");
      const result = await notifyOwner(
        {
          subject: "New Offscript project enquiry",
          text: `Name: ${data.name}\nEmail: ${data.email}\nProject: ${data.project_type}\nBudget: ${data.budget}\n\n${data.message}`,
          replyTo: data.email,
        },
        { apiKey: process.env["LOVABLE_API_KEY"], idempotencyKey: `offscript-${id}` },
      );
      console.log("owner notification", JSON.stringify(result));
    }
    return { ok: true };
  });
