import Clip from "./Clip";

/**
 * Project covers. Live sites get a recording (Clip), the rest are drawn in code. Every size inside is in em and 1em is 1% of the
 * cover's width, so one drawing works as a thumbnail and at full size.
 * The numbers in them are sample data.
 */

const Bar = ({ w, h = 1, c = "#e4e4e2", r = 1 }) => (
  <i style={{ display: "block", width: `${w}em`, maxWidth: "100%", height: `${h}em`, background: c, borderRadius: `${r}em`, flex: "none" }} />
);
const T = ({ s = 1.6, c = "#1b1b1a", w = 400, children, ...rest }) => (
  <span style={{ fontSize: `${s}em`, lineHeight: 1.35, color: c, fontWeight: w }} {...rest}>{children}</span>
);

function UltraTick() {
  const taken = new Set([3, 4, 11, 12, 13, 22, 23, 30, 37, 38, 44, 45, 46, 52, 59, 60, 66]);
  const mine = new Set([33, 34]);
  return (
    <div className="win" style={{ display: "grid", gridTemplateColumns: "1fr 25em" }}>
      <div style={{ padding: "4em 4em 3em", display: "flex", flexDirection: "column", alignItems: "center", gap: "3em" }}>
        <div style={{ width: "38em", height: "4em", borderTop: "0.5em solid #1b1b1a", borderRadius: "50%", textAlign: "center", paddingTop: "0.9em" }}>
          <T s={1.4} c="#8a8a86">Stage</T>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(10, 3em)", gap: "1em" }}>
          {Array.from({ length: 70 }, (_, i) => (
            <i key={i} style={{ height: "3em", borderRadius: "0.9em 0.9em 0.5em 0.5em", background: mine.has(i) ? "#d9480f" : taken.has(i) ? "#dcdcd8" : "#fff", border: `0.2em solid ${mine.has(i) ? "#d9480f" : taken.has(i) ? "#dcdcd8" : "#bdbdb8"}` }} />
          ))}
        </div>
      </div>
      <div style={{ background: "#f6f5f2", padding: "4em 3em", display: "flex", flexDirection: "column", gap: "2.2em" }}>
        <T s={2} w={500}>Your seats</T>
        {["D4", "D5"].map((x) => (
          <div key={x} style={{ display: "flex", justifyContent: "space-between", background: "#fff", borderRadius: "1em", padding: "1.4em 1.6em" }}>
            <T w={500}>{x}</T><T c="#8a8a86">Held</T>
          </div>
        ))}
        <div>
          <T s={1.4} c="#8a8a86">Held for you</T><br />
          <T s={5} w={500}>04:32</T>
        </div>
        <div style={{ marginTop: "auto", background: "#d9480f", borderRadius: "1em", padding: "1.4em", textAlign: "center" }}><T c="#fff" w={500}>Pay now</T></div>
      </div>
    </div>
  );
}

function AiWorkspace() {
  const line = "#2c2d30";
  return (
    <div className="win" style={{ background: "#17181a", display: "grid", gridTemplateColumns: "17em 1fr 21em" }}>
      <div style={{ borderRight: `0.15em solid ${line}`, padding: "3em 2em", display: "flex", flexDirection: "column", gap: "1.8em" }}>
        <T c="#fff" w={500}>Workspace</T>
        {[9, 11, 8, 10, 7].map((w, i) => <div key={i} style={{ padding: "0.9em", margin: "-0.5em -0.9em", borderRadius: "0.8em", background: i === 1 ? line : "none" }}><Bar w={w} h={1.1} c={i === 1 ? "#cfd0d3" : "#4a4c51"} /></div>)}
      </div>
      <div style={{ padding: "3.5em", display: "flex", flexDirection: "column", gap: "2.4em" }}>
        <div style={{ alignSelf: "flex-end", background: line, borderRadius: "1.6em", padding: "1.2em 1.8em" }}><T c="#fff">What did we promise the client?</T></div>
        <div style={{ display: "flex", flexDirection: "column", gap: "0.8em" }}>
          {["Read 3 files", "Found 2 matching passages"].map((x) => <T key={x} s={1.35} c="#85888f">✓ {x}</T>)}
        </div>
        <div style={{ fontSize: "1.75em", lineHeight: 1.6, color: "#e6e6e8" }}>
          Two things: the booking page live by the 15th <Ref n="1" />, and a month of support after launch <Ref n="2" />.
        </div>
        <div style={{ marginTop: "auto", border: `0.15em solid ${line}`, borderRadius: "1.4em", padding: "1.5em 1.8em" }}><T c="#6b6e75">Ask about your files…</T></div>
      </div>
      <div style={{ background: "#1e1f22", padding: "3em 2.2em", display: "flex", flexDirection: "column", gap: "1.6em" }}>
        <T s={1.4} c="#85888f">Sources</T>
        {["proposal.pdf", "call-notes.md"].map((x, i) => (
          <div key={x} style={{ background: "#292a2e", borderRadius: "1.1em", padding: "1.5em", display: "grid", gap: "1.1em" }}>
            <T s={1.4} c="#fff"><span style={{ color: "#f2b84b" }}>{i + 1}</span> {x}</T><Bar w={14} c="#45474d" /><Bar w={11} c="#f2b84b" /><Bar w={8} c="#45474d" />
          </div>
        ))}
      </div>
    </div>
  );
}
const Ref = ({ n }) => <span style={{ background: "#f2b84b", color: "#17181a", borderRadius: "0.3em", padding: "0 0.35em", fontSize: "0.75em", fontWeight: 500 }}>{n}</span>;

function GogalEdu() {
  return (
    <div className="win" style={{ display: "grid", gridTemplateColumns: "1fr 27em" }}>
      <div style={{ padding: "3.5em", display: "flex", flexDirection: "column", gap: "2em" }}>
        <T s={1.4} c="#8a8a86">Web basics / Lesson 6</T>
        <div style={{ flex: 1, borderRadius: "1.4em", background: "#24458a", display: "grid", placeItems: "center", position: "relative", overflow: "hidden" }}>
          <T s={4.4} c="#fff" w={500}>How a page loads</T>
          <div style={{ position: "absolute", left: "2em", right: "2em", bottom: "2em", height: "0.7em", borderRadius: "1em", background: "#5472ae" }}><i style={{ display: "block", width: "46%", height: "100%", borderRadius: "1em", background: "#fff" }} /></div>
        </div>
        <div style={{ display: "grid", gap: "1em" }}><Bar w={36} h={1.3} /><Bar w={28} h={1.3} /></div>
      </div>
      <div style={{ background: "#f3f5fa", padding: "3.5em 2.6em", display: "flex", flexDirection: "column", gap: "1.3em" }}>
        <T s={1.8} w={500}>Course</T>
        {["What is the web", "Your first page", "Adding style", "Links and images", "Small quiz", "How a page loads", "Making it move"].map((x, i) => (
          <div key={x} style={{ display: "flex", alignItems: "center", gap: "1.2em", padding: "1.05em 1.2em", borderRadius: "1em", background: i === 5 ? "#fff" : "none" }}>
            <i style={{ width: "1.8em", height: "1.8em", borderRadius: "50%", flex: "none", background: i < 5 ? "#24458a" : "none", border: `0.25em solid ${i <= 5 ? "#24458a" : "#c3cbdc"}` }} />
            <T s={1.45} c={i > 5 ? "#8a8f9c" : "#1b1b1a"} w={i === 5 ? 500 : 400}>{x}</T>
          </div>
        ))}
      </div>
    </div>
  );
}

const COVERS = { ultratick: UltraTick, "ai-workspace": AiWorkspace, gogaledu: GogalEdu };

export default function Cover({ project, ...rest }) {
  const { slug, title, clip } = project;
  if (clip) return <div className="cover"><Clip slug={slug} title={title} {...rest} /></div>;
  const Drawing = COVERS[slug];
  return <div className={`cover drawn${rest.auto ? " auto" : ""}`} aria-hidden="true"><Drawing /></div>;
}
