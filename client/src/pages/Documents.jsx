import { useEffect, useState } from "react";
import { useAuth } from "../auth.jsx";
import { BilingualHtml, DEVELOPERS_TEXT_TH, UNIT_EN_META, useLang } from "../i18n.jsx";
import { Icon, PageHead, downloadFile } from "../ui.jsx";
import { UnitVisuals } from "./Unit.jsx";

const BOOK_PDF = "/study.pdf";
const BOOK_NAME = "เอกสารประกอบการเรียนสังคมศึกษา6_ครูนฤเบศ.pdf";
const BOOK_PDF_EN = "/study-en.pdf";
const BOOK_NAME_EN = "Study_Material_Social_Studies_6_English_Edition_Narubet.pdf";

function standaloneDoc(units, title) {
  const body = units
    .map(
      (u) => `<section style="margin-bottom:36px; page-break-after:always;">
  <h1 style="color:#3730a3; border-bottom:2px solid #c9ccfb; padding-bottom:8px;">หน่วยที่ ${u.id}: ${u.title} (${u.pages})</h1>
  <p><strong>${u.subtitle}</strong> · ${u.hours} · ตัวชี้วัด: ${u.indicators.join(", ")}</p>
  ${u.sections.map((s) => `<div style="margin-top:18px;"><h2>${s.title} (${s.badge})</h2>${s.content}</div>`).join("")}
</section>`
    )
    .join("");
  return `<!DOCTYPE html><html lang="th"><head><meta charset="UTF-8"><title>${title}</title>
<link href="https://fonts.googleapis.com/css2?family=IBM+Plex+Sans+Thai:wght@400;600;700&display=swap" rel="stylesheet">
<style>body{font-family:'IBM Plex Sans Thai',sans-serif;color:#111827;max-width:980px;margin:0 auto;padding:36px;line-height:1.65}
table{width:100%;border-collapse:collapse;margin:14px 0}th,td{border:1px solid #d4d8e3;padding:10px;text-align:left;vertical-align:top}th{background:#f1f2ff}
.legal-box{border:1px solid #e6e8ef;background:#f8f9fc;padding:14px;margin:10px 0;border-radius:10px}.legal-grid-2{display:grid;grid-template-columns:1fr 1fr;gap:12px}</style></head>
<body><header style="border-bottom:3px solid #4f46e5;padding-bottom:12px;margin-bottom:28px;"><h1 style="margin:0;">เอกสารประกอบการเรียน รายวิชาสังคมศึกษา 6 กฎหมายที่ประชาชนควรรู้</h1>
<p style="margin:4px 0 0;color:#4b5563;">ห้องเรียนกฎหมายของครูนฤเบศ</p>
<pre style="margin:8px 0 0;font-family:inherit;color:#374151;font-size:0.9rem;">${DEVELOPERS_TEXT_TH}</pre></header>${body}</body></html>`;
}

export default function Documents() {
  const { content } = useAuth();
  const { lang, tx } = useLang();
  const [filter, setFilter] = useState("all");
  const [pdf, setPdf] = useState(null); // { url, name }
  useEffect(() => () => pdf?.url.startsWith("blob:") && URL.revokeObjectURL(pdf.url), [pdf]);

  const units = filter === "all" ? content.units : content.units.filter((u) => String(u.id) === filter);
  const unitFile = (u) => `เอกสารประกอบการเรียน_ส33102_หน่วยที่_${u.id}.html`;
  const bookFile = "เอกสารประกอบการเรียน_ส33102_ครบทั้ง_5_หน่วย_ครูนฤเบศ.html";

  return (
    <>
      <PageHead
        title={tx("คลังเอกสารประกอบการเรียน (ส33102)", "Study Textbook & Documents Repository (SO33102)")}
        subtitle={tx(
          "กฎหมายที่ประชาชนควรรู้ ชั้นมัธยมศึกษาปีที่ 6 · ครบทั้ง 5 หน่วย มีให้เลือกทั้งฉบับภาษาไทย (82 หน้า) และฉบับภาษาอังกฤษ (45 หน้า) อ่านออนไลน์หรือดาวน์โหลดได้ทันที",
          "Essential Laws for Citizens (Grade 12) · Complete 5-unit textbook available in both Thai Edition (82 pages) and English Edition (45 pages) — read online or download."
        )}
        actions={
          <>
            <button type="button" className="btn btn-primary" onClick={() => setPdf({ url: BOOK_PDF, name: tx("เอกสารประกอบการเรียน ฉบับภาษาไทย (82 หน้า)", "Study Material — Thai Edition (82 Pages)"), downloadName: BOOK_NAME })}>
              <Icon name="book" /> {tx("เปิดดู PDF (ภาษาไทย)", "View Thai PDF")}
            </button>
            <button type="button" className="btn btn-sky" onClick={() => setPdf({ url: BOOK_PDF_EN, name: tx("เอกสารประกอบการเรียน ฉบับภาษาอังกฤษ (45 หน้า)", "Study Material — English Edition (45 Pages)"), downloadName: BOOK_NAME_EN })}>
              <Icon name="book" /> {tx("เปิดดู PDF (ฉบับภาษาอังกฤษ)", "View English Edition PDF")}
            </button>
            <button type="button" className="btn" onClick={() => downloadFile(standaloneDoc(content.units, bookFile), bookFile)}>
              <Icon name="download" /> {tx("ฉบับดิจิทัล (.html)", "Digital Edition (.html)")}
            </button>
          </>
        }
      >
        <div className="legal-grid-2" style={{ marginBottom: 14 }}>
          <div className="legal-box" style={{ margin: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div className="row between" style={{ gap: 6, marginBottom: 6 }}>
                <span className="seal-badge seal-info">{tx("ฉบับภาษาไทย", "Thai Edition")}</span>
                <span className="small muted num">{tx("PDF · 82 หน้า", "PDF · 82 Pages")}</span>
              </div>
              <h4 style={{ margin: "0 0 4px" }}>{tx("เอกสารประกอบการเรียน รายวิชาสังคมศึกษา 6 (ฉบับภาษาไทย)", "Social Studies 6 Study Material (Thai Edition)")}</h4>
              <p className="small muted" style={{ margin: 0 }}>
                {tx("เรื่อง กฎหมายที่ประชาชนควรรู้ ครบทั้ง 5 หน่วยการเรียนรู้ โดย ครูนฤเบศ พานิชย์ โรงเรียนสวนกุหลาบวิทยาลัย ธนบุรี", "Laws Citizens Should Know — Complete 5 units in Thai by Teacher Narubet Phanich, Suankularb Wittayalai Thonburi School.")}
              </p>
            </div>
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-sky btn-sm" onClick={() => setPdf({ url: BOOK_PDF, name: tx("เอกสารประกอบการเรียน ฉบับภาษาไทย (82 หน้า)", "Study Material — Thai Edition (82 Pages)"), downloadName: BOOK_NAME })}>
                <Icon name="book" size={14} /> {tx("เปิดอ่านออนไลน์", "Read Online")}
              </button>
              <a className="btn btn-primary btn-sm" href={BOOK_PDF} download={BOOK_NAME}>
                <Icon name="download" size={14} /> {tx("ดาวน์โหลด PDF (ภาษาไทย)", "Download Thai PDF")}
              </a>
            </div>
          </div>

          <div className="legal-box" style={{ margin: 0, display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}>
            <div>
              <div className="row between" style={{ gap: 6, marginBottom: 6 }}>
                <span className="seal-badge seal-pass">{tx("ฉบับภาษาอังกฤษ (English Edition)", "English Edition (ฉบับภาษาอังกฤษ)")}</span>
                <span className="small muted num">{tx("PDF · 45 หน้า", "PDF · 45 Pages")}</span>
              </div>
              <h4 style={{ margin: "0 0 4px" }}>{tx("เอกสารประกอบการเรียน ฉบับภาษาอังกฤษ — Study Material: Social Studies 6 (SO33102)", "Study Material: Social Studies 6 — English Edition (SO33102)")}</h4>
              <p className="small muted" style={{ margin: 0 }}>
                {tx("เอกสารประกอบการเรียนวิชาสังคมศึกษา 6 เรื่อง Laws Citizens Should Know ระดับชั้น ม.6 (Grade 12) ครบทั้ง 5 หน่วยและบรรณานุกรม โดย Mr. Narubet Phanich", "Grade 12 (Matthayom 6) English Edition covering Units 1–5 (Introduction to Law, Civil Law, Criminal Law, Important National Laws, Justice Process) & Bibliography by Mr. Narubet Phanich.")}
              </p>
            </div>
            <div className="row" style={{ gap: 8, flexWrap: "wrap" }}>
              <button type="button" className="btn btn-sky btn-sm" onClick={() => setPdf({ url: BOOK_PDF_EN, name: tx("เอกสารประกอบการเรียน ฉบับภาษาอังกฤษ (45 หน้า)", "Study Material — English Edition (45 Pages)"), downloadName: BOOK_NAME_EN })}>
                <Icon name="book" size={14} /> {tx("เปิดอ่านออนไลน์ (ฉบับภาษาอังกฤษ)", "Read Online (English)")}
              </button>
              <a className="btn btn-primary btn-sm" href={BOOK_PDF_EN} download={BOOK_NAME_EN}>
                <Icon name="download" size={14} /> {tx("ดาวน์โหลด PDF (ฉบับภาษาอังกฤษ)", "Download English PDF")}
              </a>
            </div>
          </div>
        </div>

        <div className="row between">
          <div className="row" style={{ gap: 6 }}>
            <button type="button" className={`btn btn-sm ${filter === "all" ? "btn-navy" : ""}`} onClick={() => setFilter("all")}>{tx("ทั้ง 5 หน่วย", "All 5 Units")}</button>
            {content.units.map((u) => (
              <button key={u.id} type="button" className={`btn btn-sm ${filter === String(u.id) ? "btn-navy" : ""}`} onClick={() => setFilter(String(u.id))}>{tx(`หน่วยที่ ${u.id}`, `Unit ${u.id}`)}</button>
            ))}
          </div>
          <label className="btn btn-sm" style={{ cursor: "pointer" }}>
            {tx("เปิดไฟล์ PDF จากเครื่อง", "Open Local PDF")}
            <input
              type="file"
              accept="application/pdf"
              hidden
              onChange={(e) => {
                const f = e.target.files?.[0];
                if (f) setPdf({ url: URL.createObjectURL(f), name: f.name, downloadName: f.name });
              }}
            />
          </label>
        </div>
      </PageHead>

      {pdf && (
        <section className="editorial-panel">
          <div className="panel-header">
            <h2>{pdf.name}</h2>
            <div className="row">
              <a className="btn btn-sm" href={pdf.url} download={pdf.downloadName || pdf.name}><Icon name="download" size={15} /> {tx("ดาวน์โหลด", "Download")}</a>
              <button type="button" className="btn btn-sm" onClick={() => setPdf(null)}>{tx("ปิด", "Close")}</button>
            </div>
          </div>
          <div className="frame-box">
            <div className="sk" aria-hidden="true" />
            <iframe key={pdf.url} src={pdf.url} title={pdf.name || "PDF Viewer"} onLoad={(e) => e.currentTarget.classList.add("loaded")} />
          </div>
        </section>
      )}

      {units.map((u) => {
        const meta = lang === "en" ? UNIT_EN_META[u.id] : null;
        return (
          <section key={u.id}>
            <div className="unit-section-block">
              <div className="unit-section-header">
                <h2>
                  {tx(`หน่วยที่ ${u.id}: `, `Unit ${u.id}: `)}
                  {meta?.title || u.title} <span className="muted small">({meta?.pages || u.pages})</span>
                </h2>
                <button type="button" className="btn btn-sky btn-sm" onClick={() => downloadFile(standaloneDoc([u], unitFile(u)), unitFile(u))}>
                  <Icon name="download" size={15} /> {tx("ดาวน์โหลดหน่วยนี้", "Download Unit")}
                </button>
              </div>
              {u.sections.map((s, idx) => {
                const secKey = s.id || `u${u.id}-s${idx + 1}`;
                const secEn = meta?.sections?.[secKey];
                return (
                  <div key={s.id || s.title} style={{ marginBottom: 18 }}>
                    <h4>{secEn?.title || s.title} <span className="seal-badge">{secEn?.badge || s.badge}</span></h4>
                    <BilingualHtml className="legal-prose" html={s.content} />
                  </div>
                );
              })}
            </div>
            <UnitVisuals unitId={u.id} />
          </section>
        );
      })}

      <section className="editorial-panel">
        <h2 style={{ marginBottom: 10 }}>{tx("บรรณานุกรมและแหล่งเรียนรู้ทางกฎหมาย", "Bibliography and Legal References")}</h2>
        <ol style={{ marginLeft: "1.4rem" }}>
          {content.bibliography.map((b, i) => <BilingualHtml as="li" key={i} html={b} style={{ marginBottom: 6 }} />)}
        </ol>
      </section>
    </>
  );
}
