import { useState } from "react";
import { useAuth } from "../auth.jsx";
import { useLang } from "../i18n.jsx";
import { api } from "../api.js";
import { ThemeToggle } from "../ui.jsx";

export const MAX_CLASS_NO = 60;

// ห้อง ม.6/x เท่านั้นที่ต้องมีเลขที่ — ครู/บุคคลทั่วไป ข้ามไป
export const needsClassNo = (user) =>
  user?.role === "student" && /^ม\.6\/\d+$/.test(user?.studentClass || "") && !user?.classNo;

/**
 * หน้าบังคับกรอกเลขที่ครั้งแรก ปิดไม่ได้จนกว่าจะกรอก
 * (ออกได้ทางเดียวคือออกจากระบบ เผื่อเข้าผิดบัญชี)
 */
export default function ClassNoGate() {
  const { user, setUser, logout } = useAuth();
  const { tx } = useLang();
  const [value, setValue] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(e) {
    e.preventDefault();
    const classNo = Number(value);
    if (!Number.isInteger(classNo) || classNo < 1 || classNo > MAX_CLASS_NO) {
      setErr(tx(`กรุณากรอกเลขที่เป็นตัวเลข 1–${MAX_CLASS_NO}`, `Enter a roll number from 1–${MAX_CLASS_NO}`));
      return;
    }
    setBusy(true);
    setErr("");
    try {
      setUser(await api("/me/class-no", { method: "PATCH", body: { classNo } }));
    } catch (e2) {
      setErr(e2.message);
      setBusy(false);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-theme" style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <ThemeToggle />
      </div>
      <section className="auth-side">
        <div className="auth-logos">
          <img
            className="school-emblem"
            src="/emblem.png"
            alt={tx("ตราโรงเรียนสวนกุหลาบวิทยาลัย ธนบุรี", "Suankularb Wittayalai Thonburi School emblem")}
            width="64"
            height="64"
            onError={(e) => (e.currentTarget.style.display = "none")}
          />
        </div>
        <p className="school-name">{tx("โรงเรียนสวนกุหลาบวิทยาลัย ธนบุรี", "Suankularb Wittayalai Thonburi School")}</p>
        <p className="muted small">
          {tx(
            "กรอกเลขที่เพียงครั้งเดียว เพื่อให้ครูตรวจคะแนนได้ตรงกับสมุดรายชื่อของห้อง",
            "Fill in your roll number once so your teacher's score sheet matches the class register."
          )}
        </p>
      </section>

      <div className="auth-form-wrap">
        <form className="auth-form" onSubmit={submit}>
          <h1>{tx("กรอกเลขที่ของคุณ", "Enter your roll number")}</h1>
          <p className="muted small">
            {tx(
              "ก่อนเข้าใช้งาน กรุณากรอกเลขที่ในห้องของคุณ กรอกครั้งเดียว ไม่ต้องกรอกซ้ำอีก",
              "Before you continue, please enter your roll number. You only need to do this once."
            )}
          </p>

          <div className="form-field">
            <label>{tx("ชื่อ-นามสกุล", "Full Name")}</label>
            <input className="form-input" value={user?.name || ""} readOnly disabled />
          </div>

          <div className="form-grid" style={{ margin: 0 }}>
            <div className="form-field">
              <label>{tx("ห้อง", "Class")}</label>
              <input className="form-input" value={user?.studentClass || ""} readOnly disabled />
            </div>
            <div className="form-field">
              <label htmlFor="class-no">{tx("เลขที่", "Roll No.")}</label>
              <input
                id="class-no"
                className="form-input num"
                type="number"
                inputMode="numeric"
                min="1"
                max={MAX_CLASS_NO}
                step="1"
                value={value}
                onChange={(e) => setValue(e.target.value)}
                placeholder={tx("เช่น 12", "e.g. 12")}
                required
                autoFocus
              />
            </div>
          </div>

          <small className="small muted" style={{ display: "block", marginTop: 4 }}>
            {tx(
              "กรอกเลขที่ตามสมุดรายชื่อห้องของตัวเอง ไม่ใช่รหัสประจำตัว หากกรอกผิดให้แจ้งครูเพื่อแก้ไข",
              "Use the roll number from your class register, not your student ID. Ask your teacher if you need it corrected."
            )}
          </small>

          {err && <p className="form-error" style={{ marginTop: 12 }}>{err}</p>}

          <button className="btn btn-primary" disabled={busy} aria-busy={busy} style={{ marginTop: 12 }}>
            <span>{tx("บันทึกและเข้าใช้งาน", "Save and continue")}</span>
          </button>

          <button type="button" className="btn btn-sm" onClick={logout} style={{ marginTop: 8 }}>
            {tx("ไม่ใช่บัญชีของฉัน — ออกจากระบบ", "Not my account — sign out")}
          </button>
        </form>
      </div>
    </div>
  );
}
