import { useEffect, useRef, useState } from "react";
import countries from "./zone-countries.json";
import "./demo.css";

type Entry = {
  id: number;
  name: string;
  city: string;
  zone: string;
  photo?: string;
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

// Abbreviations use the same regional rules as There’s TimeZoneSearchIndex.
const abbreviations: Record<string, string> = {
  EST: "America/New_York",
  EDT: "America/New_York",
  CST: "America/Chicago",
  CDT: "America/Chicago",
  MST: "America/Denver",
  MDT: "America/Denver",
  PST: "America/Los_Angeles",
  PDT: "America/Los_Angeles",
  AKST: "America/Anchorage",
  AKDT: "America/Anchorage",
  HST: "Pacific/Honolulu",
  GMT: "Etc/GMT",
  BST: "Europe/London",
  CET: "Europe/Paris",
  CEST: "Europe/Paris",
  IST: "Asia/Kolkata",
  JST: "Asia/Tokyo",
  AEST: "Australia/Sydney",
  AEDT: "Australia/Sydney",
  UTC: "Etc/UTC",
};

function cities() {
  const options = new Map<string, string>(Object.entries(abbreviations));
  for (const zone of Intl.supportedValuesOf?.("timeZone") ?? []) {
    options.set(zone.split("/").pop()!.replace(/_/g, " "), zone);
  }
  for (const [key, zone] of Object.entries({
    "San Francisco": "America/Los_Angeles",
    Seattle: "America/Los_Angeles",
    "New York": "America/New_York",
    "Los Angeles": "America/Los_Angeles",
    Mumbai: "Asia/Kolkata",
    Delhi: "Asia/Kolkata",
    Kathmandu: "Asia/Kathmandu",
    London: "Europe/London",
    Sydney: "Australia/Sydney",
    Tokyo: "Asia/Tokyo",
    Paris: "Europe/Paris",
    Dublin: "Europe/Dublin",
    Tehran: "Asia/Tehran",
    Taipei: "Asia/Taipei",
  }))
    options.set(key, zone);
  const names = new Intl.DisplayNames(["en"], { type: "region" });
  const results = [...options]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([name, zone]) => {
      const code = country(zone);
      const detail = abbreviations[name]
        ? zone
        : (code && names.of(code)) || zone.split("/")[0];
      return { name, zone, detail };
    });
  // Fixed offsets from the app’s local index, including quarter-hour zones.
  const minutes = Array.from({ length: 27 }, (_, i) => (i - 12) * 60);
  minutes.push(-570, -210, 210, 270, 330, 345, 390, 525, 570, 630, 765);
  for (const value of minutes.sort((a, b) => a - b)) {
    const suffix = Math.abs(value) % 60;
    const name =
      "UTC" +
      (value < 0 ? "-" : "+") +
      Math.floor(Math.abs(value) / 60) +
      (suffix ? ":" + suffix : "");
    results.push({ name, zone: String(value), detail: "Fixed offset" });
  }
  return results;
}

function country(zone: string) {
  return (countries as Record<string, string>)[zone];
}

function flag(zone: string) {
  const code = country(zone);
  return code
    ? String.fromCodePoint(
        ...[...code].map((letter) => 127397 + letter.charCodeAt(0))
      )
    : "🌍";
}

// Subtract wall clocks on the same instant, including dates across midnight.
function reading(date: Date, zone: string) {
  if (Number.isFinite(Number(zone))) {
    const shifted = new Date(date.getTime() + Number(zone) * 60000);
    return {
      hour: shifted.getUTCHours(),
      offset: (Number(zone) + date.getTimezoneOffset()) / 60,
    };
  }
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

function format(date: Date, timeZone?: string) {
  if (timeZone && Number.isFinite(Number(timeZone))) {
    date = new Date(date.getTime() + Number(timeZone) * 60000);
    timeZone = "UTC";
  }
  return date.toLocaleTimeString(undefined, {
    timeZone,
    hour: "numeric",
    minute: "2-digit",
  });
}

function difference(hours: number) {
  if (!hours) return "same time";
  return (hours > 0 ? "+" : "") + hours.toFixed(hours % 0.5 ? 2 : 1) + " hrs";
}

// Hour boundaries and artwork from the Mac app's DayPeriod.
function period(hour: number) {
  if (hour < 5 || hour >= 22) return "night";
  if (hour < 8) return "early-morning";
  if (hour < 12) return "late-morning";
  if (hour < 15) return "early-afternoon";
  if (hour < 17) return "late-afternoon";
  return hour < 19 ? "early-evening" : "evening";
}

function Avatar({ entry, hour }: { entry: Entry; hour?: number }) {
  return (
    <span className="avatar" aria-hidden="true">
      {entry.photo ? (
        <img className="photo" src={entry.photo} alt="" />
      ) : entry.zone ? (
        flag(entry.zone)
      ) : (
        <svg width="32" viewBox="0 0 32 32" fill="currentColor">
          <path
            fillRule="evenodd"
            d="M4 5h21a3 3 0 0 1 3 3v7a10 10 0 0 0-5-1l-4-4-8 9-4-4-6 6V8a3 3 0 0 1 3-3zm3 3a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5zM1 22l6-6 4 5 8-9 2 2a10 10 0 0 0-6 11H4q-3 0-3-3"
          />
          <circle cx="24" cy="23" r="7" />
          <path d="M20 23h8m-4-4v8" stroke="white" strokeWidth="1.6" />
        </svg>
      )}
      {hour !== undefined && (
        <img alt="" className="period" src={`/demo/${period(hour)}.png`} />
      )}
    </span>
  );
}

function LocationPicker({
  pick,
  back,
}: {
  pick: (city: string, zone: string) => void;
  back: () => void;
}) {
  const [items] = useState(cities);
  const [query, setQuery] = useState("");
  const [focus, setFocus] = useState(0);
  const input = useRef<HTMLInputElement>(null);
  const options = useRef<HTMLDivElement>(null);
  useEffect(() => {
    input.current?.focus({ preventScroll: true });
  }, []);
  useEffect(() => {
    options.current?.children[focus]?.scrollIntoView({ block: "nearest" });
  }, [focus]);
  const needle = query
    .trim()
    .toLowerCase()
    .replace(/^gmt(?=[+-])/, "utc");
  const rows = items
    .filter(({ name, zone, detail }) =>
      [name, zone, detail].some((x) => x.toLowerCase().includes(needle))
    )
    .sort(
      (a, b) =>
        Number(b.name.toLowerCase().startsWith(needle)) -
        Number(a.name.toLowerCase().startsWith(needle))
    );
  function choose(index: number) {
    const item = rows[index];
    if (item)
      pick(
        abbreviations[item.name] || item.name.startsWith("UTC")
          ? item.name
          : `${item.name}, ${item.detail}`,
        item.zone
      );
  }
  return (
    <div className="locations">
      <input
        ref={input}
        aria-label="Search for a city or timezone"
        placeholder="Search for a city or timezone"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setFocus(0);
          if (options.current) options.current.scrollTop = 0;
        }}
        onKeyDown={(e) => {
          if (e.key === "Escape") {
            e.stopPropagation();
            back();
          }
          if (e.key === "Enter") {
            e.preventDefault();
            choose(focus);
          }
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            setFocus(
              Math.max(
                0,
                Math.min(
                  rows.length - 1,
                  focus + (e.key === "ArrowDown" ? 1 : -1)
                )
              )
            );
          }
        }}
      />
      <div ref={options}>
        {rows.map(({ name, detail }, index) => (
          <button
            key={name}
            type="button"
            className={index === focus ? "active" : ""}
            onClick={() => choose(index)}
          >
            {name}
            <small>{detail}</small>
          </button>
        ))}
        {!rows.length && <small>No results</small>}
      </div>
    </div>
  );
}

function Editor({
  entry,
  save,
  back,
}: {
  entry: Entry;
  save: (value: Entry) => void;
  back: () => void;
}) {
  const [draft, setDraft] = useState(entry);
  const [choosing, setChoosing] = useState(false);
  const [photos, setPhotos] = useState(false);
  const file = useRef<HTMLInputElement>(null);
  const adding = draft.id === -1;
  return (
    <form
      className="editor"
      onSubmit={(e) => {
        e.preventDefault();
        if (draft.zone && !choosing)
          save({ ...draft, name: draft.name.trim() });
      }}
    >
      <div className="demo-title">
        <button type="button" aria-label="Back" onClick={back}>
          <svg
            width="12"
            height="14"
            viewBox="0 0 12 14"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <path d="M8.5 2 3.5 7l5 5" />
          </svg>
        </button>
        {adding ? "🗺️  Add Time Zone" : "✍️  Edit Time Zone"}
      </div>
      <button
        type="button"
        className="portrait"
        aria-label="Set photo"
        onClick={() => setPhotos(!photos)}
      >
        <Avatar entry={draft} />
      </button>
      <input
        type="file"
        ref={file}
        hidden
        accept="image/png,image/webp,image/jpeg"
        onChange={(e) => {
          const image = e.target.files?.[0];
          if (!image) return;
          const reader = new FileReader();
          reader.onload = () =>
            setDraft((d) => ({ ...d, photo: String(reader.result) }));
          reader.readAsDataURL(image);
          setPhotos(false);
        }}
      />
      {photos && (
        <div className="photo-menu">
          Set from{" "}
          <button type="button" onClick={() => file.current?.click()}>
            Finder
          </button>
          {draft.photo && (
            <button
              type="button"
              onClick={() => {
                setDraft({ ...draft, photo: undefined });
                setPhotos(false);
              }}
            >
              Remove
            </button>
          )}
        </div>
      )}
      <label>
        Name
        <input
          value={draft.name}
          onFocus={() => setPhotos(false)}
          onChange={(e) => setDraft({ ...draft, name: e.target.value })}
          placeholder="eg. Dena or London Office"
          maxLength={48}
        />
      </label>
      <button
        type="button"
        className="location"
        onClick={() => {
          setPhotos(false);
          setChoosing(true);
        }}
      >
        {draft.city || "Set location / timezone"}
      </button>
      <button type="submit" className="save" disabled={!draft.zone}>
        {adding ? "Add" : "Update"}
      </button>
      {choosing && (
        <>
          <button
            type="button"
            className="dismiss"
            aria-label="Dismiss search"
            onClick={() => setChoosing(false)}
          />
          <LocationPicker
            back={() => setChoosing(false)}
            pick={(city, zone) => {
              setDraft({ ...draft, city, zone });
              setChoosing(false);
            }}
          />
        </>
      )}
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
  const [menu, setMenu] = useState<"settings" | Entry>();
  const [ascending, setAscending] = useState(true);
  const next = useRef(initial.length);
  const panel = useRef<HTMLDivElement>(null);
  const list = useRef<HTMLDivElement>(null);
  const open = time !== "closed";
  const slider = typeof time === "number";
  const localHour = now
    ? now.getHours() + Math.floor(now.getMinutes() / 30) / 2
    : 0;
  const offset = slider ? time - localHour : 0;
  const date = now && new Date(now.getTime() + offset * 3600000);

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
    if (!menu) return;
    function dismiss(e: PointerEvent) {
      if (!(e.target as Element).closest(".demo-settings, .gear"))
        setMenu(undefined);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [menu]);

  useEffect(() => {
    function escape(e: KeyboardEvent) {
      if (e.key !== "Escape" || !panel.current?.contains(e.target as Node))
        return;
      if (menu) setMenu(undefined);
      else if (edit) setEdit(undefined);
      else change(slider ? "now" : "closed");
    }
    document.addEventListener("keydown", escape);
    return () => document.removeEventListener("keydown", escape);
  }, [menu, edit, slider, change]);

  function showEditor(entry: Entry) {
    setMenu(undefined);
    setEdit(entry);
    change("now");
  }
  function toggle() {
    setEdit(undefined);
    setMenu(undefined);
    change(open ? "closed" : "now");
  }
  function save(value: Entry) {
    const id = value.id === -1 ? next.current++ : value.id;
    setEntries(
      value.id === -1
        ? [...entries, { ...value, id }]
        : entries.map((e) => (e.id === id ? value : e))
    );
    setEdit(undefined);
    requestAnimationFrame(() =>
      list.current
        ?.querySelector('[data-entry="' + id + '"]')
        ?.scrollIntoView({ block: "nearest" })
    );
  }

  const clocks = entries.map((entry) => ({
    entry,
    ...(date ? reading(date, entry.zone) : { hour: 0, offset: 0 }),
  }));
  if (date)
    clocks.sort(
      (a, b) =>
        (a.offset - b.offset) * (ascending ? 1 : -1) ||
        (a.entry.name || a.entry.city).localeCompare(
          b.entry.name || b.entry.city
        )
    );

  return (
    <div
      className="preview"
      ref={panel}
      role="group"
      aria-label="There app demo"
    >
      <button
        className="menubar"
        aria-label="Toggle There menu"
        aria-expanded={open}
        onClick={toggle}
      >
        <img alt="" src="/demo/there.png" />
        <span className="menu-icons" />
        <span>
          {now &&
            now.toLocaleDateString("en-US", {
              month: "short",
              day: "numeric",
            })}{" "}
          {now && format(now)}
        </span>
      </button>
      {open && (
        <div className="popover">
          {edit ? (
            <Editor entry={edit} save={save} back={() => setEdit(undefined)} />
          ) : (
            <div className="clock-view">
              <div className="clock-list" ref={list}>
                {clocks.map(({ entry, hour, offset }) => (
                  <button
                    key={entry.id}
                    className="person"
                    data-entry={entry.id}
                    onClick={() => showEditor(entry)}
                    onContextMenu={(e) => {
                      e.preventDefault();
                      e.currentTarget.focus({ preventScroll: true });
                      setMenu(entry);
                    }}
                  >
                    <Avatar entry={entry} hour={date ? hour : undefined} />
                    <span>
                      {entry.name || entry.city}
                      <small>{entry.city}</small>
                    </span>
                    <span>
                      {date ? format(date, entry.zone) : "—"}
                      <small>{date ? difference(offset) : "—"}</small>
                    </span>
                  </button>
                ))}
                {!entries.length && (
                  <div className="empty-demo">
                    <img width="158" src="/demo/empty.png" alt="" />
                    Hey There!<small>Add your first timezone</small>
                  </div>
                )}
              </div>
              {slider && (
                <div className="slider">
                  <button
                    title="Reset to now"
                    aria-label="Reset to now"
                    onClick={() => change("now")}
                  >
                    {offset > 0 ? "+" : ""}
                    {offset.toFixed(1)} {Math.abs(offset) === 1 ? "hr" : "hrs"}
                  </button>
                  <span>{date && format(date)}</span>
                  <input
                    type="range"
                    aria-label="Preview time"
                    style={{
                      background: `linear-gradient(to right, #007aff ${
                        (time / 23.5) * 100
                      }%, #cfcfd3 ${(time / 23.5) * 100}%)`,
                    }}
                    min="0"
                    max="23.5"
                    step=".5"
                    value={time}
                    onChange={(e) => change(+e.target.value)}
                  />
                </div>
              )}
              <div className="demo-actions">
                <button className="add" onClick={() => showEditor(empty)}>
                  Add
                </button>
                <button
                  aria-label="Time Slider"
                  title="Time Slider"
                  aria-pressed={slider}
                  onClick={() => change(slider ? "now" : localHour)}
                >
                  <svg
                    width="16"
                    height="16"
                    viewBox="0 0 20 20"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.3"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  >
                    <path d="M2.7 10a7.3 7.3 0 0 1 14.2-2.4M.5 8l2.2 2.6L5 8m12.3 2a7.3 7.3 0 0 1-14.2 2.4M15 12l2.3-2.6 2.2 2.6M10 5.5v4.6l2.4 2.1" />
                  </svg>
                </button>
                <button
                  className="gear"
                  aria-label="Settings"
                  title="Settings"
                  aria-expanded={menu === "settings"}
                  onClick={() =>
                    setMenu(menu === "settings" ? undefined : "settings")
                  }
                >
                  <svg
                    width="14"
                    height="14"
                    viewBox="0 0 24 24"
                    fill="currentColor"
                  >
                    <path
                      fillRule="evenodd"
                      d="M12 3a9 9 0 1 1 0 18 9 9 0 0 1 0-18m0 5a4 4 0 1 0 0 8 4 4 0 1 0 0-8"
                    />
                    {Array.from({ length: 8 }, (_, i) => (
                      <rect
                        key={i}
                        x="9.7"
                        width="4.6"
                        height="5"
                        rx="1"
                        transform={`rotate(${i * 45} 12 12)`}
                      />
                    ))}
                  </svg>
                </button>
              </div>
              {menu === "settings" ? (
                <div className="demo-settings">
                  <button disabled title="Available in the Mac app">
                    Launch at Login
                  </button>
                  <label>
                    <input
                      type="checkbox"
                      checked={ascending}
                      onChange={() => {
                        setAscending(!ascending);
                        setMenu(undefined);
                      }}
                    />
                    Ascending order
                  </label>
                  <hr />
                  <small>Support</small>
                  <a
                    href="https://twitter.com/messages/compose?recipient_id=1434101346110689282"
                    rel="noreferrer"
                    target="_blank"
                  >
                    DM on X
                  </a>
                  <a href="mailto:support@there.pm">Email Us</a>
                  <hr />
                  <a href="https://there.pm" rel="noreferrer" target="_blank">
                    Open Website
                  </a>
                  <a
                    href="https://x.com/ThereHQ"
                    rel="noreferrer"
                    target="_blank"
                  >
                    Follow on X
                  </a>
                  <hr />
                  <button onClick={toggle}>Quit</button>
                </div>
              ) : (
                menu && (
                  <div
                    className="demo-settings row-menu"
                    style={{
                      top: Math.max(
                        6,
                        Math.min(
                          218,
                          clocks.findIndex((c) => c.entry.id === menu.id) * 57 +
                            32 -
                            (list.current?.scrollTop ?? 0)
                        )
                      ),
                    }}
                  >
                    <button onClick={() => showEditor(menu)}>Edit</button>
                    <button
                      className="remove"
                      onClick={() => {
                        setEntries(entries.filter((e) => e.id !== menu.id));
                        setMenu(undefined);
                      }}
                    >
                      Delete
                    </button>
                  </div>
                )
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
