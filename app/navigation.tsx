import "./navigation.css";

export const Footer = () => {
  return (
    <footer className="site-footer">
      <p>
        <span>©️ {new Date().getFullYear()} There</span> Made by{" "}
        <a href="https://x.com/dena_sohrabi" target="_blank" rel="noreferrer">
          Dena Sohrabi
        </a>{" "}
        and{" "}
        <a href="https://x.com/morajabi" target="_blank" rel="noreferrer">
          Mo Rajabi
        </a>
      </p>
      <div className="socials">
        <a href="https://v1.there.pm">V1</a>
        <a href="mailto:hey@there.pm">hey@there.pm</a>
        <a
          href="https://x.com/ThereHQ"
          target="_blank"
          rel="noopener noreferrer"
        >
          Follow on X
        </a>

        <a
          href="https://github.com/dena-sohrabi/There"
          target="_blank"
          rel="noopener noreferrer"
        >
          GitHub
        </a>
        <a href="/donate" target="_blank" rel="noopener noreferrer">
          Donate <span style={{ fontSize: 12 }}>❤️</span>
        </a>
      </div>
    </footer>
  );
};

export const Menu = () => {
  return (
    <div className="site-nav">
      <a href="/">
        <img src="/icons/Icon.png" width={104} alt="thereLogo" />
      </a>
      <div style={{ display: "flex", gap: 18, alignItems: "center" }}>
        <a href="https://x.com/ThereHQ">Follow on X (Twitter)</a>

        <a href="https://github.com/dena-sohrabi/There">
          <img
            src="/icons/github-mark.svg"
            alt="github logo"
            className="git-logo"
          />
        </a>
      </div>
    </div>
  );
};
