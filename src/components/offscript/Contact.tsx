import { useState, useRef } from "react";
import { useServerFn } from "@tanstack/react-start";
import { useMutation } from "@tanstack/react-query";
import { ArrowUpRight, Check, Copy } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { submitContact } from "@/lib/contact.functions";
import { contactSchema } from "@/lib/contact-schema";
import gsap from "gsap";
export function Contact() {
  const [copied, setCopied] = useState(false);
  const [type, setType] = useState("Website");
  const [error, setError] = useState("");
  const [sent, setSent] = useState(false);
  const success = useRef<HTMLDivElement>(null);
  const submit = useServerFn(submitContact);
  const mutation = useMutation({ mutationFn: submit });
  async function copy() {
    try {
      await navigator.clipboard.writeText("hello@offscript.studio");
      setCopied(true);
    } catch {
      setError("Copy isn’t available here. You can email hello@offscript.studio directly.");
    }
  }
  return (
    <section id="contact" className="contact section">
      <div className="contact-top">
        <span className="small">TELL US WHAT YOU HAVE IN MIND</span>
        <span className="availability">
          <i />
          AVAILABLE FOR PROJECTS
        </span>
      </div>
      <h2 className="reveal-heading">
        HAVE AN IDEA?
        <br />
        LET’S GO <span>OFFSCRIPT.</span>
      </h2>
      <div className="contact-grid">
        <div>
          <p>
            Tell us what you’re working on, what you need,
            <br />
            and when you’d like it ready.
          </p>
          <button className="email-copy" onClick={copy}>
            hello@offscript.studio {copied ? <Check size={22} /> : <Copy size={22} />}
          </button>
          <span className="small contact-hint" role="status">
            {copied ? "EMAIL ADDRESS COPIED" : "CLICK THE ADDRESS TO COPY IT"}
          </span>
        </div>
        <div className="form-wrap">
          {sent ? (
            <div className="form-success" ref={success}>
              <Check size={40} />
              <h3>Thanks for getting in touch.</h3>
              <p>We’ve received your project details.</p>
              <button className="text-link" onClick={() => setSent(false)}>
                Send another idea ↗
              </button>
            </div>
          ) : (
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (mutation.isPending) return;
                setError("");
                const fd = new FormData(e.currentTarget);
                const input = contactSchema.safeParse({
                  name: fd.get("name"),
                  email: fd.get("email"),
                  project_type: type,
                  budget: fd.get("budget"),
                  message: fd.get("message"),
                  trap: fd.get("company") ?? "",
                });
                if (!input.success) {
                  setError(input.error.issues[0]?.message ?? "Please check your details.");
                  return;
                }
                try {
                  const result = await mutation.mutateAsync({ data: input.data });
                  if (result.ok) {
                    setSent(true);
                    window.dispatchEvent(new Event("offscript-enquiry-sent"));
                    requestAnimationFrame(() => {
                      if (
                        success.current &&
                        !matchMedia("(prefers-reduced-motion: reduce)").matches
                      )
                        gsap.from(success.current, { y: 20, opacity: 0, duration: 0.5 });
                    });
                  } else setError("Your enquiry couldn’t be saved. Please try again.");
                } catch {
                  setError("Your enquiry couldn’t be sent. Please try again.");
                }
              }}
            >
              <div className="form-row">
                <label>
                  Your name
                  <input name="name" required placeholder="Alex Morgan" maxLength={100} />
                </label>
                <label>
                  Email address
                  <input
                    name="email"
                    type="email"
                    required
                    placeholder="alex@yourbrand.com"
                    maxLength={254}
                  />
                </label>
              </div>
              <div className="form-row">
                <label>
                  What are we making?
                  <Select value={type} onValueChange={setType}>
                    <SelectTrigger aria-label="Project type">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {[
                        "Website",
                        "E-commerce",
                        "UI/UX Design",
                        "3D & Motion",
                        "Brand Identity",
                        "Something else",
                      ].map((t) => (
                        <SelectItem value={t} key={t}>
                          {t}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
                <label>
                  Your budget
                  <input name="budget" required placeholder="An estimate is fine" maxLength={100} />
                </label>
              </div>
              <label>
                A little about your idea
                <textarea
                  name="message"
                  required
                  minLength={10}
                  maxLength={5000}
                  placeholder="What do you need the site to do? Include your timeline if you have one."
                  rows={3}
                />
              </label>
              <label className="honeypot" aria-hidden="true">
                Company
                <input name="company" tabIndex={-1} autoComplete="off" />
              </label>
              <div className="form-bottom">
                <span className="small">A ROUGH OUTLINE IS ENOUGH TO START.</span>
                <button className="pill pill-light magnetic" disabled={mutation.isPending}>
                  {mutation.isPending ? "Sending…" : "Send Project Details"}
                  <ArrowUpRight size={17} />
                </button>
              </div>
            </form>
          )}
          {error && (
            <p role="alert" className="form-error">
              {error}
            </p>
          )}
        </div>
      </div>
    </section>
  );
}
