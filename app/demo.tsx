import { useEffect, useRef, useState } from "react";
import "./demo.css";

type Entry = {
  id: number;
  name: string;
  city: string;
  zone: string;
};

const initial: Entry[] = [
  { id: 0, name: "Amy", city: "Taiwan, Taiwan", zone: "Asia/Taipei" },
  { id: 1, name: "Mo", city: "Tehran, Asia", zone: "Asia/Tehran" },
  { id: 2, name: "Ben", city: "Dublin, Europe", zone: "Europe/Dublin" },
  {
    id: 3,
    name: "Dena",
    city: "SF, CA, United States",
    zone: "America/Los_Angeles",
  },
  {
    id: 4,
    name: "LA office",
    city: "Los Angeles, CA, LA",
    zone: "America/Los_Angeles",
  },
];

const empty: Entry = { id: -1, name: "", city: "", zone: "" };

function cities() {
  const options = new Map<string, string>();
  const zones = Intl.supportedValuesOf?.("timeZone") ?? [];
  for (const zone of zones) {
    options.set(zone.split("/").pop()!.replace(/_/g, " "), zone);
  }
  for (const entry of initial) options.set(entry.city, entry.zone);
  for (const [label, zone] of Object.entries({
    "San Francisco": "America/Los_Angeles",
    Seattle: "America/Los_Angeles",
    "New York": "America/New_York",
    London: "Europe/London",
    Paris: "Europe/Paris",
    Berlin: "Europe/Berlin",
    Delhi: "Asia/Kolkata",
    Mumbai: "Asia/Kolkata",
    Tokyo: "Asia/Tokyo",
    Sydney: "Australia/Sydney",
    Singapore: "Asia/Singapore",
    Taipei: "Asia/Taipei",
    Dublin: "Europe/Dublin",
    Tehran: "Asia/Tehran",
    "Los Angeles": "America/Los_Angeles",
    UTC: "UTC",
  }))
    options.set(label, zone);
  return [...options].sort(([a], [b]) => a.localeCompare(b));
}

// Subtract wall clocks on the same instant, including dates across midnight.
function reading(date: Date, zone: string) {
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: zone,
    hourCycle: "h23",
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "numeric",
  }).formatToParts(date);
  const value = (key: string) =>
    Number(parts.find((p) => p.type === key)?.value);
  const hour = value("hour");
  const wall = Date.UTC(
    value("year"),
    value("month") - 1,
    value("day"),
    hour,
    value("minute")
  );
  const offset =
    (Math.floor(wall / 60000) -
      Math.floor(date.getTime() / 60000) +
      date.getTimezoneOffset()) /
    60;
  return { hour, offset };
}

function format(date: Date, use24: boolean, timeZone?: string) {
  return date.toLocaleTimeString(use24 ? "en-GB" : "en-US", {
    timeZone,
    hour: use24 ? "2-digit" : "numeric",
    minute: "2-digit",
  });
}

function difference(hours: number) {
  if (!hours) return "same time";
  return (hours > 0 ? "+" : "") + hours.toFixed(hours % 0.5 ? 2 : 1) + " hrs";
}

function Avatar({ entry, hour }: { entry: Entry; hour?: number }) {
  const day = hour !== undefined && hour >= 6 && hour < 19;
  return (
    <span className="avatar" aria-hidden="true">
      {entry.id >= 0 && entry.id < initial.length ? (
        <span
          className="photo"
          style={{ backgroundPosition: `-243px -${38 + 57 * entry.id}px` }}
        />
      ) : (
        <span className="initial">
          {(entry.name.trim() || entry.city || "+")[0].toUpperCase()}
        </span>
      )}
      {hour !== undefined && (
        <img
          alt=""
          className={day ? "light" : "dark"}
          src={day ? "/sky/sun.webp" : "/sky/moon.webp"}
        />
      )}
    </span>
  );
}

function Editor({
  entry,
  save,
  back,
  remove,
}: {
  entry: Entry;
  save: (value: Entry) => void;
  back: () => void;
  remove: () => void;
}) {
  const [name, setName] = useState(entry.name);
  const [city, setCity] = useState(entry.city);
  const [options] = useState(cities);
  const picked = options.find(
    ([label]) => label.toLowerCase() === city.trim().toLowerCase()
  );
  const adding = entry.id === -1;
  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (picked)
          save({
            id: entry.id,
            name: name.trim(),
            city: picked[0],
            zone: picked[1],
          });
      }}
    >
      <Avatar entry={{ ...entry, name, city }} />
      <label>
        Name
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          maxLength={48}
          placeholder="Name"
        />
      </label>
      <label>
        City
        <input
          list="demo-cities"
          value={city}
          onFocus={(e) => e.target.select()}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Search for a city"
          required
          autoComplete="off"
        />
      </label>
      <datalist id="demo-cities">
        {options.map(([label]) => (
          <option key={label} value={label} />
        ))}
      </datalist>
      <div className="demo-actions">
        {!adding && (
          <button className="remove" type="button" onClick={remove}>
            Delete
          </button>
        )}
        <button type="button" onClick={back}>
          Cancel
        </button>
        <button className="save" disabled={!picked} type="submit">
          {adding ? "Add" : "Save"}
        </button>
      </div>
    </form>
  );
}

export type PreviewTime = number | "now" | "closed";

export function Demo({
  time,
  change,
}: {
  time: PreviewTime;
  change: (time: PreviewTime) => void;
}) {
  const [now, setNow] = useState<Date>();
  const [entries, setEntries] = useState(initial);
  const [edit, setEdit] = useState<Entry>();
  const [settings, setSettings] = useState(false);
  const [ascending, setAscending] = useState(false);
  const [use24, setUse24] = useState(false);
  const next = useRef(initial.length);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const showSlider = typeof time === "number";
  const open = time !== "closed";

  useEffect(() => {
    let timer: number;
    function tick() {
      setNow(new Date());
      timer = window.setTimeout(tick, 60000 - (Date.now() % 60000));
    }
    tick();
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!settings) return;
    function dismiss(e: PointerEvent) {
      if (!panel.current?.contains(e.target as Node)) setSettings(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [settings]);

  useEffect(() => {
    function escape(event: KeyboardEvent) {
      if (
        event.key !== "Escape" ||
        !panel.current?.contains(event.target as Node)
      )
        return;
      if (edit || settings) closeControls();
      else change(showSlider ? "now" : "closed");
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [edit, settings, change, showSlider]);

  function closeControls() {
    setEdit(undefined);
    setSettings(false);
  }
  const date = now && new Date(now);
  if (date && showSlider)
    date.setHours(Math.floor(time), (time % 1) * 60, 0, 0);
  const clocks = entries.map((entry) => ({
    entry,
    ...(date ? reading(date, entry.zone) : { hour: 0, offset: 0 }),
  }));
  if (date) clocks.sort((a, b) => (a.offset - b.offset) * (ascending ? 1 : -1));
  const localHour = now
    ? now.getHours() + Math.floor(now.getMinutes() / 30) / 2
    : 0;

  return (
    <div
      className="preview"
      ref={panel}
      role="group"
      aria-label="There app demo"
    >
      <button
        className="menubar"
        aria-expanded={open}
        aria-label="Toggle There menu"
        onClick={() => {
          closeControls();
          change(open ? "closed" : "now");
        }}
      >
        <span className="menu-icons" />
        <span>
          {now &&
            now.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}{" "}
          {now && format(now, use24)}
        </span>
      </button>
      {open && (
        <div className="popover">
          {edit ? (
            <Editor
              entry={edit}
              back={closeControls}
              remove={() => {
                setEntries(entries.filter((e) => e.id !== edit.id));
                closeControls();
              }}
              save={(value) => {
                const id = value.id === -1 ? next.current++ : value.id;
                setEntries(
                  value.id === -1
                    ? [...entries, { ...value, id }]
                    : entries.map((e) => (e.id === id ? value : e))
                );
                closeControls();
                requestAnimationFrame(() =>
                  list.current
                    ?.querySelector('[data-entry="' + id + '"]')
                    ?.scrollIntoView({ block: "nearest" })
                );
              }}
            />
          ) : (
            <>
              <div className="clock-list" ref={list}>
                {clocks.map(({ entry, offset, hour }) => (
                  <button
                    key={entry.id}
                    data-entry={entry.id}
                    className="person"
                    onClick={() => {
                      setSettings(false);
                      setEdit(entry);
                    }}
                  >
                    <Avatar entry={entry} hour={date ? hour : undefined} />
                    <span>
                      {entry.name || entry.city}
                      <small>{entry.city}</small>
                    </span>
                    <span>
                      {date ? format(date, use24, entry.zone) : "—"}
                      <small>{date ? difference(offset) : "—"}</small>
                    </span>
                  </button>
                ))}
                {!clocks.length && (
                  <button className="empty-demo" onClick={() => setEdit(empty)}>
                    Add
                  </button>
                )}
              </div>
              {showSlider && (
                <div className="slider">
                  <button
                    onClick={() => change("now")}
                    aria-label="Reset to now"
                  >
                    Now
                  </button>
                  <input
                    type="range"
                    aria-label="Preview time"
                    min="0"
                    max="23.5"
                    step="0.5"
                    value={time}
                    onChange={(e) => change(+e.target.value)}
                  />
                  <span>{date && format(date, use24)}</span>
                </div>
              )}
              <div className="demo-actions">
                <button
                  className="add"
                  onClick={() => {
                    setSettings(false);
                    setEdit(empty);
                  }}
                >
                  Add
                </button>
                <button
                  aria-label="Time Slider"
                  title="Time Slider"
                  aria-pressed={showSlider}
                  onClick={() => {
                    setSettings(false);
                    change(showSlider ? "now" : localHour);
                  }}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                  >
                    <path d="M3 11a9 9 0 1 1 2 7M3 5v6h6M12 7v5l3 2" />
                  </svg>
                </button>
                <button
                  aria-label="Settings"
                  title="Settings"
                  aria-expanded={settings}
                  onClick={() => setSettings(!settings)}
                >
                  <svg
                    viewBox="0 0 24 24"
                    width="20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  >
                    <circle cx="12" cy="12" r="7" />
                    <path d="M12 3V2M12 21v1M3 12H2M21 12h1M5 5l1 1M18 18l1 1M5 19l1-1M18 6l1-1" />
                  </svg>
                </button>
              </div>
              {settings && (
                <div className="demo-settings">
                  <label>
                    <input
                      type="checkbox"
                      checked={ascending}
                      onChange={() => setAscending(!ascending)}
                    />
                    Ascending order
                  </label>
                  <label>
                    <input
                      type="checkbox"
                      checked={use24}
                      onChange={() => setUse24(!use24)}
                    />
                    24-hour time
                  </label>
                  <button
                    onClick={() => {
                      setEntries(initial);
                      setAscending(false);
                      setUse24(false);
                      change("now");
                      closeControls();
                    }}
                  >
                    Reset demo
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}
