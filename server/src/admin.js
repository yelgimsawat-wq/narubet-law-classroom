import { Router } from "express";
import bcrypt from "bcryptjs";
import { User, Content, CONTENT_KEYS, clearContentCache, getContent } from "./models.js";
import { auth, teacherOnly } from "./auth.js";
import { emptyProgress, applyScoreEdits } from "./grading.js";
import { studentFieldsError, classNoError, classNoTakenBy, needsClassNo } from "./api.js";

const r = Router();
r.use(auth, teacherOnly);

const findStudent = (id) => User.findOne({ _id: id, role: "student" });

r.get("/students", async (_req, res) => {
  res.json(await User.find({ role: "student" }).sort({ studentClass: 1, classNo: 1, username: 1 }));
});

r.post("/students", async (req, res) => {
  const err = studentFieldsError(req.body);
  if (err) return res.status(400).json({ error: err });
  const { name, studentClass, studentId, password } = req.body;
  let username = studentId.trim();
  if (username === "00000" && (await User.exists({ username: "00000" }))) {
    username = `00000#${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  }
  let classNo = null;
  if (req.body.classNo !== "" && req.body.classNo !== null && req.body.classNo !== undefined) {
    classNo = Number(req.body.classNo);
    const err2 = classNoError(classNo);
    if (err2) return res.status(400).json({ error: err2 });
    if (needsClassNo(studentClass) && (await classNoTakenBy(studentClass, classNo, null)))
      return res.status(409).json({ error: `เลขที่ ${classNo} ถูกใช้แล้วในห้อง ${studentClass}` });
  }
  const user = await User.create({
    username,
    name: name.trim(),
    studentClass,
    classNo,
    passwordHash: await bcrypt.hash(password, 10)
  });
  res.status(201).json(user);
});

r.patch("/students/:id", async (req, res) => {
  const user = await findStudent(req.params.id);
  if (!user) return res.status(404).json({ error: "ไม่พบนักเรียน" });
  const err = studentFieldsError(req.body, { requirePassword: false });
  if (err) return res.status(400).json({ error: err });
  if (["ครู", "บุคคลทั่วไป"].includes(req.body.studentClass) && user.studentClass !== req.body.studentClass) {
    return res.status(400).json({ error: "ไม่อนุญาตให้สมาชิกกลุ่มนักเรียนที่ลงทะเบียนแล้ว ย้ายไปอยู่กลุ่มครูหรือบุคคลทั่วไป เพื่อความเป็นระเบียบของระบบ" });
  }
  user.name = req.body.name.trim();
  user.studentClass = req.body.studentClass;
  if (req.body.studentId) {
    const nextId = req.body.studentId.trim();
    if (nextId === "00000") {
      if (!user.username.startsWith("00000")) {
        user.username = (await User.exists({ username: "00000", _id: { $ne: user._id } }))
          ? `00000#${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`
          : "00000";
      }
    } else {
      user.username = nextId;
    }
  }
  if (req.body.password) user.passwordHash = await bcrypt.hash(req.body.password, 10);
  if ("classNo" in req.body) {
    const raw = req.body.classNo;
    if (raw === "" || raw === null) {
      user.classNo = null; // ล้างเลขที่ -> นักเรียนจะถูกถามใหม่ตอนเข้าเว็บ
    } else {
      const classNo = Number(raw);
      const err2 = classNoError(classNo);
      if (err2) return res.status(400).json({ error: err2 });
      const taken = await classNoTakenBy(user.studentClass, classNo, user._id);
      if (taken) return res.status(409).json({ error: `เลขที่ ${classNo} ถูกใช้แล้วโดย ${taken.name} ในห้อง ${user.studentClass}` });
      user.classNo = classNo;
    }
  }
  await user.save();
  res.json(user);
});

r.post("/students/:id/reset-progress", async (req, res) => {
  const user = await findStudent(req.params.id);
  if (!user) return res.status(404).json({ error: "ไม่พบนักเรียน" });
  user.progress = emptyProgress();
  user.markModified("progress");
  await user.save();
  res.json(user);
});

r.patch("/students/:id/scores", async (req, res) => {
  const user = await findStudent(req.params.id);
  if (!user) return res.status(404).json({ error: "ไม่พบนักเรียน" });
  const err = applyScoreEdits(user.progress, req.body.unitProgress, (await getContent()).quizzes);
  if (err) return res.status(400).json({ error: err });
  user.markModified("progress");
  await user.save();
  res.json(user);
});

r.delete("/students/:id", async (req, res) => {
  const { deletedCount } = await User.deleteOne({ _id: req.params.id, role: "student" });
  if (!deletedCount) return res.status(404).json({ error: "ไม่พบนักเรียน" });
  res.status(204).end();
});

// Signing up with class "ครู" only creates a pending request (still role student);
// any existing teacher can approve it, which grants Backoffice access.
const PENDING_TEACHER = { role: "student", studentClass: "ครู" };

r.get("/teacher-requests", async (_req, res) => {
  res.json(await User.find(PENDING_TEACHER, { progress: 0 }).sort({ createdAt: 1 }));
});

r.post("/teacher-requests/:id/approve", async (req, res) => {
  const user = await User.findOneAndUpdate({ _id: req.params.id, ...PENDING_TEACHER }, { role: "teacher" }, { new: true, projection: { progress: 0 } });
  if (!user) return res.status(404).json({ error: "ไม่พบคำขอ (อาจถูกยืนยันไปแล้ว)" });
  res.json(user);
});

// Reject keeps the account but moves it to "บุคคลทั่วไป" so it stops showing as a request.
r.post("/teacher-requests/:id/reject", async (req, res) => {
  const user = await User.findOneAndUpdate({ _id: req.params.id, ...PENDING_TEACHER }, { studentClass: "บุคคลทั่วไป" }, { new: true, projection: { progress: 0 } });
  if (!user) return res.status(404).json({ error: "ไม่พบคำขอ (อาจถูกจัดการไปแล้ว)" });
  res.json(user);
});

const validKey =(req, res, next) => (CONTENT_KEYS.includes(req.params.key) ? next() : res.status(404).json({ error: "ไม่พบเนื้อหา" }));

r.get("/content/:key", validKey, async (req, res) => {
  const doc = await Content.findOne({ key: req.params.key }).lean();
  res.json({ key: req.params.key, data: doc?.data ?? null, updatedAt: doc?.updatedAt });
});

// Teacher-edited content: only checks top-level shape, the editor UI owns field-level structure.
r.put("/content/:key", validKey, async (req, res) => {
  const { data } = req.body;
  const isArrayKey = ["units", "diagnostic", "bibliography", "syllabus"].includes(req.params.key);
  if (isArrayKey ? !Array.isArray(data) : !data || typeof data !== "object" || Array.isArray(data))
    return res.status(400).json({ error: isArrayKey ? "ข้อมูลต้องเป็น Array" : "ข้อมูลต้องเป็น Object" });
  const doc = await Content.findOneAndUpdate({ key: req.params.key }, { data }, { upsert: true, new: true });
  clearContentCache();
  res.json({ key: doc.key, data: doc.data, updatedAt: doc.updatedAt });
});

export default r;
