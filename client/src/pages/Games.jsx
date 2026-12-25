import { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../auth.jsx";
import { UNIT_EN_META, useLang } from "../i18n.jsx";
import { Icon, PageHead, has } from "../ui.jsx";

const EXTERNAL_GAMES = [
  {
    id: "urban-law-neon-drive",
    title: "URBAN LAW: NEON DRIVE",
    badgeTh: "เกม 3D จำลองวินัยจราจร",
    badgeEn: "3D Traffic Law Game",
    subtitleTh: "3D Traffic Open World · กฎหมายจราจรไทย",
    subtitleEn: "3D Traffic Open World · Thai Traffic Law",
    descTh:
      "ซิ่งมันส์ในเมือง 3 มิติ พร้อมฝึกวินัยจราจร สอบใบขับขี่ เปลี่ยนรถ เปลี่ยนอาชีพ และทำภารกิจสุดท้าทายตามหลักกฎหมายจราจร",
    descEn:
      "Drive through a 3D neon city while practicing Thai traffic discipline, taking the driving license test, switching cars, choosing careers, and completing missions.",
    url: "https://urban-law-neon-drive.vercel.app/",
    highlightsTh: [
      "ไฟแดง & ทางม้าลายจริง",
      "รถ 5 สไตล์ แต่งขับได้จริง",
      "4 อาชีพ พร้อมภารกิจ",
      "สะสมแต้มใบขับขี่ 12/12"
    ],
    highlightsEn: [
      "Real traffic lights & crosswalks",
      "5 customizable car styles",
      "4 careers with missions",
      "Collect 12/12 license points"
    ]
  }
];

export default function Games() {
  const { user, content } = useAuth();
  const { lang, tx } = useLang();
  const [activeGame, setActiveGame] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [iframeLoaded, setIframeLoaded] = useState(false);
  const frameRef = useRef(null);

  const up = user.progress?.unitProgress || {};
  const uTitle = (u) => (lang === "en" && UNIT_EN_META[u.id] ? UNIT_EN_META[u.id].title : u.title);

  const openInline = (game) => {
    setIframeLoaded(false);
    setActiveGame(game);
    setReloadKey((k) => k + 1);
  };

  const toggleFullscreen = () => {
    const el = frameRef.current;
    if (!el) return;
    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      el.requestFullscreen?.();
    }
  };

  return (
    <>
      <PageHead
        title={tx("เกมเพื่อการศึกษา", "Educational Games")}
        subtitle={tx(
          "ฝึกทักษะกฎหมายผ่านเกมจำลอง 3 มิติ และมินิเกมทบทวนความรู้ประจำหน่วยทั้ง 5 หน่วย",
          "Practice legal concepts through an interactive 3D simulator and 5 built-in unit review minigames."
        )}
      />

      {EXTERNAL_GAMES.map((g) => (
        <section key={g.id} className="editorial-panel">
          <div className="panel-header" style={{ flexWrap: "wrap", gap: 10 }}>
            <div>
              <div className="row" style={{ gap: 8, marginBottom: 6 }}>
                <span className="seal-badge seal-info">{tx(g.badgeTh, g.badgeEn)}</span>
                <span className="mono-tag">{tx(g.subtitleTh, g.subtitleEn)}</span>
              </div>
              <h2 style={{ margin: 0 }}>{g.title}</h2>
            </div>
            <div className="row" style={{ gap: 8 }}>
              <button
                type="button"
                className="btn btn-primary"
                onClick={() => (activeGame?.id === g.id ? setActiveGame(null) : openInline(g))}
              >
                <Icon name={activeGame?.id === g.id ? "stop" : "play"} size={16} />
                {activeGame?.id === g.id
                  ? tx("ปิดหน้าต่างเกม", "Close Game")
                  : tx("เล่นเกมในหน้านี้", "Play Here")}
              </button>
              <a
                className="btn btn-sky"
                href={g.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="external" size={16} />
                {tx("เปิดเต็มจอ (แท็บใหม่)", "Open in New Tab")}
              </a>
            </div>
          </div>

          <p className="muted" style={{ marginBottom: 14 }}>
            {tx(g.descTh, g.descEn)}
          </p>

          <div className="row" style={{ gap: 8, flexWrap: "wrap", marginBottom: 14 }}>
            {(lang === "en" ? g.highlightsEn : g.highlightsTh).map((item) => (
              <span key={item} className="seal-badge">
                {item}
              </span>
            ))}
          </div>

          <div className="legal-box" style={{ margin: 0, display: "flex", justifyContent: "space-between", alignItems: "center", gap: 12, flexWrap: "wrap" }}>
            <span className="small muted">
              {tx("ลิงก์ต้นทาง:", "Source link:")}{" "}
              <a href={g.url} target="_blank" rel="noopener noreferrer">
                urban-law-neon-drive.vercel.app
              </a>
            </span>
            <span className="small muted">
              {tx(
                "หมายเหตุ: เกมนี้เป็นสื่อ 3 มิติ อาจใช้ทรัพยากรเครื่องมากขึ้น แนะนำเปิดเต็มจอเพื่อประสบการณ์ที่ดีที่สุด",
                "Note: This 3D WebGL game may perform best in full screen or in a new tab."
              )}
            </span>
          </div>
        </section>
      ))}

      {activeGame && (
        <section className="editorial-panel">
          <div className="panel-header" style={{ flexWrap: "wrap", gap: 8 }}>
            <h2 style={{ margin: 0 }}>{activeGame.title}</h2>
            <div className="row" style={{ gap: 8 }}>
              <button
                type="button"
                className="btn btn-sm"
                onClick={() => {
                  setIframeLoaded(false);
                  setReloadKey((k) => k + 1);
                }}
              >
                <Icon name="refresh" size={15} /> {tx("โหลดใหม่", "Reload")}
              </button>
              <button type="button" className="btn btn-sm" onClick={toggleFullscreen}>
                <Icon name="maximize" size={15} /> {tx("เต็มจอ", "Fullscreen")}
              </button>
              <a
                className="btn btn-sky btn-sm"
                href={activeGame.url}
                target="_blank"
                rel="noopener noreferrer"
              >
                <Icon name="external" size={15} /> {tx("แท็บใหม่", "New Tab")}
              </a>
              <button type="button" className="btn btn-sm" onClick={() => setActiveGame(null)}>
                {tx("ปิด", "Close")}
              </button>
            </div>
          </div>
          <div ref={frameRef} className="frame-box">
            {!iframeLoaded && <div className="sk" aria-hidden="true" />}
            <iframe
              key={`${activeGame.id}-${reloadKey}`}
              src={activeGame.url}
              title={activeGame.title}
              className={iframeLoaded ? "loaded" : ""}
              allow="fullscreen; autoplay"
              allowFullScreen
              onLoad={() => setIframeLoaded(true)}
            />
          </div>
        </section>
      )}

      <section className="editorial-panel">
        <div className="panel-header">
          <h2>{tx("มินิเกมทบทวนความรู้ประจำหน่วย", "Unit Review Minigames")}</h2>
          <span className="mono-tag">{tx("บันทึกคะแนนอัตโนมัติ", "Auto-scored")}</span>
        </div>
        <div className="legal-grid-2">
          {content.units.map((u) => {
            const mg = content.minigames?.[u.id];
            const score = up[u.id]?.gameScore;
            return (
              <div
                key={u.id}
                className="legal-box"
                style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", gap: 10 }}
              >
                <div>
                  <div className="row between" style={{ gap: 6, marginBottom: 6 }}>
                    <span className="seal-badge">{tx(`หน่วยที่ ${u.id}`, `Unit ${u.id}`)}</span>
                    <span className={`seal-badge ${has(score) ? "seal-pass" : ""}`}>
                      {has(score) ? `${score}%` : tx("ยังไม่เล่น", "Not played")}
                    </span>
                  </div>
                  <h4 style={{ margin: "0 0 4px" }}>{uTitle(u)}</h4>
                  {mg && (
                    <p className="small muted" style={{ margin: 0 }}>
                      {mg.title}
                    </p>
                  )}
                </div>
                <div>
                  <Link className="btn btn-sm btn-sky" to={`/units/${u.id}/minigame`}>
                    <Icon name="game" size={15} /> {tx("เข้าเล่นมินิเกม", "Play Minigame")}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
