"use client";

import { useEffect, useId, useRef, useState } from "react";
import Image from "next/image";

const services = [
  ["▣", "Packaging Development", "Artwork, dielines and label checks built to clear regulators in worldwide markets — first pass, every time."],
  ["✦", "Promotional Designs", "Posters, brochures and visual aids that make a doctor stop mid-round and actually read."],
  ["▶", "Multimedia", "Product films, explainers and motion pieces that turn a molecule into a story worth watching."],
  ["◎", "Digital & Social Media Ads", "Thumb-stopping creative engineered for the two seconds before someone scrolls away."],
  ["◇", "3D Design & Modelling", "Photoreal cartons, vials and devices rendered before a single sheet goes to press."],
  ["◉", "Recording Service", "In-house voice-overs, narration and audio capture — clean takes, script to final mix."],
  ["✓", "Print Proof Approvals", "The last set of eyes before press. We catch the comma that costs a print run."],
  ["⌁", "Regulatory Coordination", "One bridge between design and dossier — artwork, claims and country codes aligned before submission."],
  ["✣", "AI Powered Initiatives", "Generative concepts, smart automation and faster iteration — technology doing the heavy lifting, humans doing the judgement."],
] as const;

const quickItems = ["Department Mission", "SOPs", "Organogram", "Assets Gallery", "Booking", "EP Rates"];
const teamMembers = [
  ["Amit Kumar", "Artwork & Packaging Design · Sr. Design Manager", "/team/amit-kumar.png"],
  ["Malkit Singh", "Multimedia Team · Sr. Graphic Designer", "/team/malkit-singh.png"],
  ["Deepak Sharma", "Artwork & Packaging Design · Sr. Product Designer", "/team/deepak-sharma.png"],
  ["Rishab Gangotra", "Artwork & Packaging Design · Product Designer", "/team/rishab-gangotra.png"],
  ["Nikhil Sekhri", "Multimedia Team · Graphic Designer", "/team/nikhil-sekhri.png"],
  ["Surbhi Barua", "Multimedia Team · Executive Assistant", "/team/surbhi-barua.png"],
  ["Subhash", "Multimedia Team · Executive Assistant", "/team/subhash.png"],
] as const;
type Upload = { name: string; url: string };
const permanentResources: Record<string, Upload[]> = {
  "Department Mission": [{ name: "Department Mission.pdf", url: "/resources/department-mission.pdf" }],
  "SOPs": [{ name: "SOPs.pdf", url: "/resources/sops.pdf" }],
  "Organogram": [{ name: "Organogram.pdf", url: "/resources/organogram.pdf" }],
  "EP Rates": [{ name: "EP Rates.png", url: "/resources/ep-rates.png" }],
  "Assets Gallery — Brand Logos": [{ name: "Venus Emblem.zip", url: "/resources/venus-emblem.zip" }],
};

const openFileDatabase = () => new Promise<IDBDatabase>((resolve, reject) => {
  const request = indexedDB.open("dstudio-file-library", 1);
  request.onupgradeneeded = () => request.result.createObjectStore("files", { keyPath: "id", autoIncrement: true });
  request.onsuccess = () => resolve(request.result);
  request.onerror = () => reject(request.error);
});

function Reel({ title }: { title: string }) {
  return <div className="reel-empty"><span>▧</span><p>Upload still images and they&apos;ll play here as a short animated reel.</p><a href="#quick-access">Add images</a><small>{title} reel</small></div>;
}

function TeamCard({ name, role, defaultPhoto }: { name: string; role: string; defaultPhoto: string }) {
  const generatedId = useId();
  const storageKey = `Team Photo ${generatedId}`;
  const [photo, setPhoto] = useState<string | null>(null);
  useEffect(() => {
    openFileDatabase().then((db) => {
      const request = db.transaction("files", "readonly").objectStore("files").getAll();
      request.onsuccess = () => {
        const saved = (request.result as { category: string; blob: Blob }[]).filter((item) => item.category === storageKey).at(-1);
        if (saved) setPhoto(URL.createObjectURL(saved.blob));
      };
    }).catch(() => undefined);
  }, [storageKey]);
  useEffect(() => () => { if (photo) URL.revokeObjectURL(photo); }, [photo]);
  return <article className="team-card"><label className="team-photo"><Image src={photo ?? defaultPhoto} alt={name} fill unoptimized={Boolean(photo)} sizes="220px" /><small>＋ Change photo</small><input hidden type="file" accept="image/*" onChange={(e) => { const file=e.target.files?.[0]; if(file) { setPhoto(URL.createObjectURL(file)); openFileDatabase().then((db) => db.transaction("files", "readwrite").objectStore("files").add({ category: storageKey, name: file.name, blob: file, addedAt: new Date().toISOString() })).catch(() => undefined); } }} /></label><b contentEditable suppressContentEditableWarning>{name}</b><small contentEditable suppressContentEditableWarning>{role}</small></article>;
}

export default function Home() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [uploads, setUploads] = useState<Record<string, Upload[]>>({});
  const fileInput = useRef<HTMLInputElement>(null);
  const [target, setTarget] = useState(quickItems[0]);

  useEffect(() => {
    openFileDatabase().then((db) => {
      const request = db.transaction("files", "readonly").objectStore("files").getAll();
      request.onsuccess = () => {
        const restored: Record<string, Upload[]> = {};
        for (const item of request.result as { category: string; name: string; blob: Blob }[]) {
          (restored[item.category] ??= []).push({ name: item.name, url: URL.createObjectURL(item.blob) });
        }
        setUploads(restored);
      };
    }).catch(() => undefined);
  }, []);

  useEffect(() => () => Object.values(uploads).flat().forEach((file) => URL.revokeObjectURL(file.url)), [uploads]);

  const chooseFile = (label: string) => { setTarget(label); fileInput.current?.click(); };
  const addFile = (file?: File) => {
    if (!file) return;
    const entry = { name: file.name, url: URL.createObjectURL(file) };
    setUploads((current) => ({ ...current, [target]: [...(current[target] ?? []), entry] }));
    openFileDatabase().then((db) => db.transaction("files", "readwrite").objectStore("files").add({ category: target, name: file.name, blob: file, addedAt: new Date().toISOString() })).catch(() => undefined);
  };
  const filesFor = (category: string) => [...(permanentResources[category] ?? []), ...(uploads[category] ?? [])];

  return <div className="site-shell">
    <header className="nav"><a className="logo" href="#top"><Image src="/dstudio-emblem.png" width={48} height={78} priority alt="D'Studio logo" /></a><nav className={menuOpen ? "open" : ""}>
      <a href="#about">About</a><a href="#services">Services</a><a href="#work">Work</a><a href="#contact">Contact</a>
    </nav><button className="menu" onClick={() => setMenuOpen(!menuOpen)} aria-label="Toggle menu">{menuOpen ? "×" : "☰"}</button></header>

    <main>
      <section id="top" className="hero section"><div className="hero-copy"><p className="eyebrow">VENUS REMEDIES — INTERNAL CREATIVE DEPARTMENT</p><h1>Where creative intelligence meets precision.</h1><p className="lede">Science gives medicine its purpose. D’Studio gives it clarity, compliance and impact. Powered by regulatory intelligence, creativity and AI-first technology, we build pharmaceutical experiences ready for regulators, markets and people.</p><div className="actions"><a className="button dark" href="#work">View our work <b>→</b></a><a className="button" href="#services">Explore services</a></div></div><div className="hero-image"><Image src="/home-banner.gif" fill priority unoptimized sizes="(max-width: 800px) 100vw, 50vw" alt="Animated D'Studio creative technology banner" /></div></section>

      <section id="quick-access" className="quick section-block">
        <div className="container">
          <h2>Quick Access</h2>
          <div className="quick-intro">
            <strong>One destination. Everything D’Studio.</strong>
            <p>A shared creative intelligence hub for Venus Nation — bringing essential resources, galleries and creative assets together in one seamless space to explore, access and put into action.</p>
          </div>
          <input ref={fileInput} hidden type="file" onChange={(e) => { addFile(e.target.files?.[0]); e.currentTarget.value = ""; }}/>
          <div className="quick-grid">
            {quickItems.map((label) => <article key={label} className={label === "Assets Gallery" || label === "Booking" ? "split-card" : ""}>
              <div><h3>{label}</h3>{label !== "Booking" && label !== "Assets Gallery" && (filesFor(label).length ? <span className="file-actions"><button className="view-files" onClick={() => window.open(filesFor(label)[0].url, "_blank", "noopener,noreferrer")} aria-label={`View ${label} file`}>View</button><a className="download-file" href={filesFor(label)[0].url} download={filesFor(label)[0].name} aria-label={`Download ${label} file`}>⇩</a></span> : <button onClick={() => chooseFile(label)}>＋ Add file</button>)}</div>
              {label === "Assets Gallery" ? <div className="asset-groups">
                <div className="asset-group">
                  <button className="asset-action department-action" onClick={() => { const savedFile = filesFor("Assets Gallery — Department Logos")[0]; if (savedFile) window.open(savedFile.url, "_blank", "noopener,noreferrer"); else chooseFile("Assets Gallery — Department Logos"); }}><b>Department logos</b><span>{filesFor("Assets Gallery — Department Logos").length ? "View" : "＋ Add assets"}</span></button>
                  {filesFor("Assets Gallery — Department Logos").length ? <ul className="asset-files">{filesFor("Assets Gallery — Department Logos").map((file) => <li key={file.url}><a href={file.url} target="_blank" rel="noreferrer">▤ {file.name} ↗</a></li>)}</ul> : <p className="asset-empty">No department logos uploaded yet.</p>}
                </div>
                <div className="asset-group">
                  <button className="asset-action brand-action" onClick={() => { const savedFile = filesFor("Assets Gallery — Brand Logos")[0]; if (savedFile) window.open(savedFile.url, "_blank", "noopener,noreferrer"); else chooseFile("Assets Gallery — Brand Logos"); }}><b>Venus Emblem</b><span>{filesFor("Assets Gallery — Brand Logos").length ? "View" : "＋ Add assets"}</span></button>
                  {filesFor("Assets Gallery — Brand Logos").length ? <ul className="asset-files">{filesFor("Assets Gallery — Brand Logos").map((file) => <li key={file.url}><a href={file.url} target="_blank" rel="noreferrer">▤ {file.name} ↗</a></li>)}</ul> : <p className="asset-empty">No brand logos uploaded yet.</p>}
                </div>
              </div> : label === "Booking" ? <div className="split-links booking-links">
                <a className="booking-action artwork-action" href="https://forms.clickup.com/f/35w0j-1362/DY1RDFU32WRLXGVYDL" target="_blank" rel="noreferrer"><b>Request Artwork Link</b><span>Open form ↗</span></a>
                <a className="booking-action recording-action" href="https://bit.ly/1800Record" target="_blank" rel="noreferrer"><b>Request Recording Room</b><span>Open form ↗</span></a>
                <a className="booking-action promotional-action" href="https://forms.clickup.com/f/35w0j-1299/JNXZ5MO9QRYO9TVPSG" target="_blank" rel="noreferrer"><b>Request Promotional Link</b><span>Open form ↗</span></a>
              </div> : filesFor(label).length ? <ul>{filesFor(label).map((file) => <li key={file.url}><a href={file.url} target="_blank" rel="noreferrer">▤ {file.name} ↗</a></li>)}</ul> : <p>No files uploaded yet.</p>}
            </article>)}
          </div>
        </div>
      </section>

      <section id="services" className="services section-block"><div className="container"><div className="intro"><h2>Nine disciplines. One studio.</h2><p>From the first dieline to the final press sheet, nothing leaves this floor until it earns the Venus name.</p></div><div className="service-grid">{services.map(([icon,title,text]) => <article key={title}><span>{icon}</span><h3>{title}</h3><p>{text}</p></article>)}</div></div></section>

      <section id="about" className="about section-block"><div className="container about-grid"><div className="awards"><span>✦</span><h2>Awards & Achievements</h2><p><strong>Recognition earned through consistency, innovation and impact.</strong></p><div><article><b>3×</b><small>Most Economical Department</small></article><article><b>1st</b><small>Entrepreneur Premier League</small></article><article><b>190%</b><small>Profit achievement</small></article></div></div><div className="about-copy"><h2>The creative engine inside the pharma company</h2><p>D’Studio is the creative, packaging and regulatory intelligence centre of Venus Remedies — where science, strategy and AI-first thinking come together.</p><p>We transform complex pharmaceutical information into clear, compliant, intelligent and market-ready brand experiences through regulatory precision, packaging expertise, visual storytelling and technology.</p><p>Working closely with research, regulatory, commercial and market teams, we understand the science first — then design smarter, faster and with greater impact.</p></div></div><div className="container team"><h2>The minds behind D’Studio</h2><p>Where regulatory precision, packaging expertise, creative communication, multimedia, social media and AI intelligence come together.</p><div>{teamMembers.map(([name,role,defaultPhoto])=><TeamCard key={name} name={name} role={role} defaultPhoto={defaultPhoto}/>)}</div></div></section>

      <section id="work" className="work section-block"><div className="container"><div className="work-lead"><div><span className="feature-icon">▧</span><h2>Work That Defines Us</h2><p>A curated showcase of D’Studio work — spanning packaging, promotional campaigns, visual communication, advertising, multimedia and digital experiences, shaped by science, regulatory precision and AI-first creative intelligence.</p></div><Reel title="D’Studio Work" /></div></div></section>

      <section id="feedback" className="feedback section-block"><div className="container two-col"><div><span className="feature-icon">♡</span><h2>Feedback & Suggestions</h2><p>Your feedback will be taken care by all members of D&apos;Studio, not the individual.</p><p>Tell us what worked, what dragged, and what you&apos;d change. Every note lands with the whole team — no blame, only better work next time.</p></div><article><p>Share a suggestion, flag a delay, or praise a job well done. We read everything and act as one studio.</p><a className="button accent" href="mailto:dstudio@venusremedies.com?subject=Feedback%20%26%20Suggestions%20for%20D'Studio">Share your feedback →</a><small>REVIEWED COLLECTIVELY • ANSWERED HONESTLY</small></article></div></section>

      <section className="life section-block"><div className="container two-col"><Reel title="Life Beyond Work"/><div><span className="feature-icon">✣</span><h2>Life Beyond Work</h2><p>Birthdays, festivals, late-night deadlines and the chai that got us through them. Add still images and we&apos;ll turn them into a short animated reel.</p></div></div></section>

      <section id="contact" className="contact section-block"><div className="container"><article><h2>Got a brief? Let&apos;s make it unforgettable.</h2><p>Campaign, Packaging, Promotional material, advertisements, film or final proof — send it over. Every great launch starts with someone walking into the studio.</p><div className="actions centered"><a className="button accent" href="https://forms.clickup.com/f/35w0j-1362/DY1RDFU32WRLXGVYDL" target="_blank" rel="noreferrer">Request Artwork Link</a><a className="button accent" href="https://forms.clickup.com/f/35w0j-1299/JNXZ5MO9QRYO9TVPSG" target="_blank" rel="noreferrer">Request Promotional Link</a><a className="button outline" href="mailto:dstudio_staff4@venusremedies.com?subject=Contact%20D%27Studio">Contact D&apos;Studio</a></div></article></div></section>
    </main>
    <footer><div className="container new-footer"><div><h2>D’Studio — Intelligence Behind the Experience</h2><strong>Made for Venus Nation. Ready for the world.</strong></div><a className="back-top" href="#top">↑ Back to Top</a><div className="footer-bottom"><span>© 2026 D’Studio · Venus Remedies. All rights reserved.</span><b>AI-FIRST · INNOVATION BY D’STUDIO</b></div></div></footer>
  </div>;
}
