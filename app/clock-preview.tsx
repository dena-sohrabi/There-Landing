import "./clock-preview.css";

const clocks = [
  {
    name: "Amy",
    location: "Taiwan, Taiwan",
    time: "4:45 AM",
    offset: "+4.5 hrs",
    photoY: 39,
    period: "night",
  },
  {
    name: "Mo",
    location: "Tehran, Asia",
    time: "12:15 AM",
    offset: "same time",
    photoY: 96,
    period: "night",
  },
  {
    name: "Ben",
    location: "Dublin, Europe",
    time: "12:15 AM",
    offset: "same time",
    photoY: 153,
    period: "night",
  },
  {
    name: "Dena",
    location: "SF, CA, United States",
    time: "1:45 PM",
    offset: "-10.5 hrs",
    photoY: 210,
    period: "early-afternoon",
  },
  {
    name: "LA office",
    location: "Los Angeles, CA, US",
    time: "1:45 PM",
    offset: "-10.5 hrs",
    photoY: 267,
    period: "late-afternoon",
  },
];

type Clock = (typeof clocks)[number];

function ClockRow({ clock }: { clock: Clock }) {
  return (
    <div className="clock-row">
      <div className="clock-avatar">
        {/* Only the original profile pictures come from the app screenshot. */}
        <svg viewBox={`243 ${clock.photoY} 44 44`} aria-hidden="true">
          <image href="/app@2x.jpg" width="784" height="522" />
        </svg>
        <img src={`/icons/${clock.period}.png`} alt="" />
      </div>
      <div className="clock-place">
        <span>{clock.name}</span>
        <small>{clock.location}</small>
      </div>
      <div className="clock-reading">
        <span>{clock.time}</span>
        <small>{clock.offset}</small>
      </div>
    </div>
  );
}

function ClockControls() {
  return (
    <div className="clock-controls">
      <span>
        <small>Add</small>
      </span>
      <span>
        <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
          <circle
            cx="12"
            cy="12"
            r="6.5"
            fill="none"
            stroke="currentColor"
            strokeWidth="4.5"
          />
          {Array.from({ length: 8 }, (_, i) => (
            <rect
              key={i}
              x="10"
              y="1"
              width="4"
              height="5"
              rx="1"
              transform={`rotate(${45 * i} 12 12)`}
            />
          ))}
        </svg>
      </span>
    </div>
  );
}

export function ClockPreview() {
  return (
    <div
      className="preview"
      role="img"
      aria-label="Screenshot of There app with a few entries"
    >
      <div className="preview-bar">
        <img src="/icons/menu-status.svg" width="60" height="18" alt="" />
        <img src="/icons/there-menu.png" width="20" height="20" alt="" />
        <span>12:15 AM</span>
      </div>
      <div className="preview-panel">
        {clocks.map((clock) => (
          <ClockRow key={clock.name} clock={clock} />
        ))}
        <ClockControls />
      </div>
    </div>
  );
}
