# The Clock They Set Wrong on Purpose — โปรเจกต์วิดีโอ

Short แนวตั้ง 1080×1920, 30 fps, สไตล์ Full 3D (three.js เรนเดอร์ใน Chromium แบบ headless)

## ไฟล์สำคัญ
- `exports/gps-clock-short_v2.mp4` — วิดีโอฉบับสุดท้าย (71.0 วินาที)
- `exports/gps-clock-short_v2.en.srt` — ซับไตเติลภาษาอังกฤษ ตรงกับเสียงพูดจริง
- `web/film.js` — ฉาก กล้อง การ์ดข้อมูล และซับ (ทุกเฟรมคำนวณจากเวลา t อย่างเดียว ทำซ้ำได้)
- `audio/narration_arthur.mp3` — เสียงบรรยายต้นฉบับ (Higgsfield, ElevenLabs v4, เสียง Arthur, take เดียว)
- `audio/words.json`, `audio/words_final.json` — เวลาของแต่ละคำ (forced alignment ด้วย pocketsphinx)
- `audio/narration_final.wav` — เสียงบรรยายหลังลดช่วงเงียบและเร่ง 1.08 เท่า
- `audio/music_sfx.wav` — ดนตรีและเสียงประกอบที่สังเคราะห์ด้วยโค้ดทั้งหมด (`tools/sound.py`)
- `audio/mix_final.wav` — มิกซ์สุดท้าย (-14.9 LUFS, ดนตรีต่ำกว่าเสียงพูดประมาณ 16 LU)

## คำสั่งที่ใช้จริง (ภาษาอังกฤษ)
```bash
npm i three@0.170.0
python3 -m venv .venv && .venv/bin/pip install pocketsphinx==5.0.4 numpy
ffmpeg -i audio/narration_arthur.mp3 -ac 1 -ar 16000 -f s16le audio/narration_16k.raw
.venv/bin/python tools/force_align.py audio/script_lines.json audio/narration_16k.raw audio/words.json
.venv/bin/python tools/tighten.py
node tools/render.js renders/v7_full --stills 4,10,30     # test stills
node tools/render.js renders/v7_full --workers 3          # full render -> video_only.mp4 + timeline.json
.venv/bin/python tools/sound.py renders/v7_full/timeline.json audio/music_sfx.wav
ffmpeg -i audio/narration_final.wav -i audio/music_sfx.wav -filter_complex "[0]volume=3.5dB[v];[1]volume=-7dB[m];[v][m]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map "[a]" -ac 2 audio/mix_final.wav
ffmpeg -i renders/v7_full/video_only.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart exports/gps-clock-short_v2.mp4
```
Playwright และ Chromium มีติดตั้งในเครื่องอยู่แล้ว (`require('playwright')`)

## แหล่งที่มาของ asset
- ภาพทั้งหมดสร้างด้วยโค้ดใน `web/film.js` (โลก ดาวเทียม จรวด เมือง ป้าย) ไม่มีภาพจากแหล่งอื่น
- ดาวเทียมเป็นแบบทั่วไป ไม่มีธงหรือเครื่องหมายทางทหาร จรวดเป็นแบบทั่วไป ไม่ใช่รุ่นจริง
- ไม่มีการจำลองใบหน้าของไอน์สไตน์ แสดงเป็นข้อความเท่านั้น
- เสียงบรรยาย: Higgsfield (ElevenLabs v4, preset voice "Arthur")
- ดนตรีและเสียงประกอบ: สังเคราะห์ด้วย `tools/sound.py` ไม่มี sample จากภายนอก
- ข้อเท็จจริงและแหล่งอ้างอิง: ดู `../gps-clock-script.md`
