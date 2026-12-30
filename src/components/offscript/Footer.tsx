import { ArrowUpRight, ArrowUp } from "lucide-react";
import { Logo } from "./Logo";
export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <a href="#top" className="wordmark">
          <Logo />
          OFFSCRIPT<sup>®</sup>
        </a>
        <span>DESIGN & DEVELOPMENT BY GOKUL AND NAGASURYA.</span>
        <a href="#top" className="back-top">
          Back to top <ArrowUp size={16} />
        </a>
      </div>
      <div className="footer-bottom">
        <span>© 2026 OFFSCRIPT STUDIO</span>
        <span>
          DESIGNED & BUILT IN INDIA. <Logo />
        </span>
        <a href="mailto:hello@offscript.studio">
          Say hello <ArrowUpRight size={14} />
        </a>
      </div>
    </footer>
  );
}
