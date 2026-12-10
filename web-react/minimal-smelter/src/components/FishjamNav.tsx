import fishjamLogo from "../assets/fishjam-logo.svg";

// The top bar of the Fishjam site (fishjam.io): the logo, then links to the
// docs and to this example's code. Its look is in demo.css.
const DOCS_URL = "https://fishjam.io/docs/tutorials/react-quick-start";
const CODE_URL =
  "https://github.com/fishjam-cloud/examples/tree/main/web-react/minimal-smelter";

const ArrowUpRight = () => (
  <svg
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth={2}
    strokeLinecap="round"
    strokeLinejoin="round"
    aria-hidden="true"
  >
    <path d="M7 7h10v10" />
    <path d="M7 17 17 7" />
  </svg>
);

export const FishjamNav = () => (
  <nav className="demo-nav">
    <a
      className="demo-nav-logo"
      href="https://fishjam.io"
      target="_blank"
      rel="noopener noreferrer"
    >
      <img src={fishjamLogo} alt="Fishjam" width={117} height={32} />
    </a>
    <div className="demo-nav-links">
      <a href={DOCS_URL} target="_blank" rel="noopener noreferrer">
        Docs
        <ArrowUpRight />
      </a>
      <a href={CODE_URL} target="_blank" rel="noopener noreferrer">
        GitHub
        <ArrowUpRight />
      </a>
    </div>
  </nav>
);
