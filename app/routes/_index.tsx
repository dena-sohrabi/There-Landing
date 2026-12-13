import type { MetaFunction } from "@remix-run/node";
import { useState } from "react";
import { Menu, Footer } from "~/navigation";
import "~/landing.css";

export const meta: MetaFunction = () => {
  return [
    { title: "There - Timezones in your menubar" },
    {
      name: "description",
      content:
        "Track local time of your friends, teammates and family. You can set photo and name and add them to your menubar.",
    },
  ];
};

function Install() {
  const [brewing, setBrewing] = useState(false);
  const [copied, setCopied] = useState(false);
  const [downloading, setDownloading] = useState(false);

  return (
    <div className="install">
      {downloading ? (
        <p className="sharing">
          <a
            href="https://twitter.com/intent/tweet?text=I%20love%20this%20time%20zone%20app:%20there.pm%20by%20@dena_sohrabi%20@morajabi"
            className="download tweet"
          >
            <span style={{ marginRight: 8 }}>𝕏</span> Tweet There 🫡
          </a>
          <a href="https://assets-cdn.there.pm/there/There.zip" download>
            Download
          </a>{" "}
          is starting!
        </p>
      ) : (
        <a
          href="https://assets-cdn.there.pm/there/There.zip"
          download
          target="_self"
          className="download"
          onClick={() => {
            setDownloading(true);
          }}
        >
          <img src="/icons/apple.svg" alt="" width="21" height="21" />
          Download for macOS
        </a>
      )}

      {brewing ? (
        <p className="requirements command">
          <code>brew install --cask there</code>

          <button
            className="copy"
            aria-label="Copy Homebrew command"
            onClick={() => {
              if (!navigator.clipboard) return;
              navigator.clipboard
                .writeText("brew install --cask there")
                .then(() => {
                  setCopied(true);
                  setTimeout(() => setCopied(false), 1000);
                })
                .catch(() => setCopied(false));
            }}
          >
            {copied ? (
              "✔️"
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="17"
                height="17"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <rect x="9" y="9" width="13" height="13" rx="2" ry="2"></rect>
                <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"></path>
              </svg>
            )}
          </button>
        </p>
      ) : (
        <p className="requirements">
          <span>macOS 13+ | 4.8 MB |</span>
          <button className="homebrew" onClick={() => setBrewing((b) => !b)}>
            Install via homebrew
          </button>
        </p>
      )}
    </div>
  );
}

function Sky() {
  return (
    <div className="sky" aria-hidden="true">
      <svg className="orbits" viewBox="0 0 1440 730" fill="none">
        <path d="M-60 395C117 683 460 410 325 243S-30 356 48 527Q120 675 447 695" />
        <path d="M1510 179C1383 91 1177 141 1110 266C990 490 1380 640 1510 445" />
      </svg>
      <div className="day">
        <img className="sun" src="/sky/sun.webp" alt="" />
        <img className="sun-cloud" src="/sky/cloud0.webp" alt="" />
      </div>
      <div className="night">
        <img className="moon" src="/sky/moon.webp" alt="" />
        <img className="moon-cloud" src="/sky/cloud1.webp" alt="" />
        <img className="star star-one" src="/sky/star.webp" alt="" />
        <img className="star star-two" src="/sky/star.webp" alt="" />
      </div>
      <i />
      <i />
      <i />
      <i />
      <i />
      <i />
    </div>
  );
}

function ClockPreview() {
  const inset = 6;
  const rowHeight = 60;
  const rows = [35, 92, 149, 206, 263].map((sourceY, index) => ({
    sourceY,
    center: inset + (index + 0.5) * rowHeight,
  }));

  return (
    <div className="preview-panel" role="img" aria-label="Screenshot of There app with a few entries">
      {/* Keep the glass, highlight and photo backings on the same grid. */}
      <svg viewBox="0 0 320 350" fill="white" aria-hidden="true">
        <rect x={inset} y={inset} width="308" height={rowHeight} rx="17" opacity=".4" />
        {rows.map(({ center }) => (
          <g key={center}>
            <circle cx="36" cy={center} r="22" />
            <circle cx="54" cy={center + 11} r="8" />
          </g>
        ))}
        <rect x={inset} y="314" width="44" height="30" rx="15" opacity=".65" />
        <circle cx="299" cy="329" r="15" opacity=".55" />
      </svg>
      {/* Reuse the native screenshot at its original scale, moving only the crops. */}
      <svg className="preview-content" viewBox="0 0 320 350" aria-hidden="true">
        <defs>
          <image
            id="clock-list"
            href="/app@2x.jpg"
            x="-229"
            y="-26"
            width="784"
            height="522"
          />
          {/* Exclude the pointer that straddles the first two rows. */}
          <clipPath id="clock-row">
            <rect x="10" y="-24" width="56" height="48" />
            <rect x="66" y="-17" width="244" height="34" />
          </clipPath>
        </defs>
        {rows.map(({ center, sourceY }) => (
          <g key={center} transform={`translate(0 ${center})`} clipPath="url(#clock-row)">
            <use href="#clock-list" y={-sourceY} />
          </g>
        ))}
        <svg x={inset} y="314" width="44" height="30" viewBox="6 313 44 30">
          <use href="#clock-list" />
        </svg>
        <svg x="284" y="314" width="30" height="30" viewBox="281 313 30 30">
          <use href="#clock-list" />
        </svg>
      </svg>
    </div>
  );
}

const companies = [
  "Apple",
  "Shopify",
  "IBM",
  "Zapier",
  "Amazon",
  "Atlassian",
  "Dribbble",
  "Loom",
  "Zoom",
];

const features = [
  [
    "🌍",
    "Easy to use",
    "Add time zones by city, country, abbrs like PST, or UTC offsets",
  ],
  [
    "👥",
    "People, not time zones",
    "Set their name and photo by entering their X or Telegram handle. Or pick a photo locally.",
  ],
  [
    "🔒",
    "Local and private",
    "No sign up required. All information kept on your device.",
  ],
  [
    "🪶",
    "Lightweight",
    "Native, ultra low resource usage, keep it running all the time.",
  ],
];

export default function Index() {
  return (
    <div className="home">
      <main>
        <div className="hero">
          <Menu />
          <Sky />
          <header className="intro">
            <h1>
              Local time of your
              <br /> friends, teammates
              <br /> or family <em>in menubar</em>
            </h1>
            <Install />
          </header>
          <div className="world">
            <img className="earth" src="/sky/globe.webp" alt="" />
            <img className="west" src="/sky/cloud1.webp" alt="" />
            <img className="east" src="/sky/cloud0.webp" alt="" />
            <div className="preview">
              <div className="preview-bar" aria-hidden="true">
                <img src="/icons/there-menu.png" width="20" height="20" alt="" />
              </div>
              <ClockPreview />
            </div>
          </div>
        </div>
        <section className="community">
          <h2>
            Used by <strong>+17,000 people</strong> including people from
            companies like:
          </h2>
          <div>
            {companies.map((name) => (
              <img
                key={name}
                src={`/icons/${name.toLowerCase()}.svg`}
                alt={name + " logo"}
              />
            ))}
          </div>
        </section>
        <section className="features" aria-label="Features">
          {features.map(([icon, title, copy]) => (
            <article key={title}>
              <span>{icon}</span>
              <h2>{title}</h2>
              <p>{copy}</p>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </div>
  );
}
