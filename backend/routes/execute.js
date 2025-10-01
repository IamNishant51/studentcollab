const express = require("express");
const router = express.Router();
const auth = require("../middlewares/authMiddleware");
const Room = require("../models/Room");
const { exec } = require("child_process");
const fs = require("fs");
const path = require("path");
const os = require("os");

// Map language to file extension and run command
const langConfig = {
  javascript: { ext: "js", cmd: (f) => `node "${f}"` },
  python: { ext: "py", cmd: (f) => `python "${f}"` },
  cpp: { ext: "cpp", cmd: (f) => `g++ "${f}" -o "${f}.out" && "${f}.out"` },
  java: {
    ext: "java",
    cmd: (f) =>
      `javac "${f}" && java -cp "${path.dirname(f)}" ${path.basename(
        f,
        ".java"
      )}`,
  },
  c: { ext: "c", cmd: (f) => `gcc "${f}" -o "${f}.out" && "${f}.out"` },
  typescript: { ext: "ts", cmd: (f) => `ts-node "${f}"` },
  go: { ext: "go", cmd: (f) => `go run "${f}"` },
  ruby: { ext: "rb", cmd: (f) => `ruby "${f}"` },
  php: { ext: "php", cmd: (f) => `php "${f}"` },
  rust: { ext: "rs", cmd: (f) => `rustc "${f}" -o "${f}.out" && "${f}.out"` },
  kotlin: {
    ext: "kt",
    cmd: (f) =>
      `kotlinc "${f}" -include-runtime -d "${f}.jar" && java -jar "${f}.jar"`,
  },
  swift: { ext: "swift", cmd: (f) => `swift "${f}"` },
  r: { ext: "r", cmd: (f) => `Rscript "${f}"` },
  scala: { ext: "scala", cmd: (f) => `scala "${f}"` },
  perl: { ext: "pl", cmd: (f) => `perl "${f}"` },
  dart: { ext: "dart", cmd: (f) => `dart "${f}"` },
  shell: { ext: "sh", cmd: (f) => `bash "${f}"` },
};

router.post("/", auth, async (req, res) => {
  const { code, language, roomId } = req.body;
  if (!code || !language || !langConfig[language]) {
    return res.status(400).json({ error: "Invalid code or language" });
  }
  const ext = langConfig[language].ext;
  const tmpDir = os.tmpdir();
  const filename = path.join(tmpDir, `studentcollab_${Date.now()}.${ext}`);
  fs.writeFileSync(filename, code);
  const cmd = langConfig[language].cmd(filename);
  exec(cmd, { timeout: 8000 }, async (err, stdout, stderr) => {
    fs.unlink(filename, () => {});
    if (language === "cpp" || language === "c" || language === "rust") {
      fs.unlink(filename + ".out", () => {});
    }
    if (language === "kotlin") {
      fs.unlink(filename + ".jar", () => {});
    }
    const payload = { output: err ? stderr || err.message : stdout };
    // Respond to the caller first
    res.json(payload);

    // If roomId is provided and requester is admin, broadcast output to room
    try {
      if (roomId) {
        const room = await Room.findOne({ roomId });
        if (
          room &&
          room.adminId &&
          room.adminId.toString() === req.user._id.toString()
        ) {
          const io = req.app.get("io");
          if (io)
            io.to(roomId).emit("run_output", {
              ...payload,
              language,
              by: req.user._id,
            });
        }
      }
    } catch {
      // ignore broadcast errors
    }
  });
});

module.exports = router;
