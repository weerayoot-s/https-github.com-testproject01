# The Man Who Couldn't Get the Lead Out of His Lab — โปรเจกต์วิดีโอ

Short แนวตั้ง 1080×1920, 30 fps, สไตล์ 2D stickmen in a 3D world (three.js เรนเดอร์ใน Chromium แบบ headless)

## ไฟล์สำคัญ
- `exports/lead-lab-short_v2.mp4` — วิดีโอฉบับสุดท้าย (ประมาณ 66 วินาที)
- `exports/lead-lab-short_v2.en.srt` — ซับไตเติลภาษาอังกฤษ ตรงกับเสียงพูดจริง (`tools/srt.py`)
- `web/film.js` — 7 ฉาก (แล็บสกปรก แล็บสะอาด ทะเล/ภูเขา/กรีนแลนด์ แท่งน้ำแข็ง เมือง ปั๊มน้ำมัน ท้องฟ้า) กล้อง การ์ดข้อมูล และซับ ทุกเฟรมคำนวณจากเวลา t อย่างเดียว
- `audio/narration_arthur.mp3` — เสียงบรรยายต้นฉบับ (Higgsfield, ElevenLabs v4, เสียง Arthur, take เดียว)
- `audio/words.json`, `audio/words_final.json` — เวลาของแต่ละคำ (forced alignment ด้วย pocketsphinx)
- `audio/narration_final.wav` — เสียงบรรยายหลังลดช่วงเงียบและเร่ง 1.08 เท่า
- `audio/music_sfx.wav` — ดนตรีและเสียงประกอบที่สังเคราะห์ด้วยโค้ด (`tools/sound.py`)
- `audio/mix_final.wav` — มิกซ์สุดท้าย

`node_modules` และ `.venv` เป็น symlink ไปที่ `../gps-film/` (ใช้ three.js และ pocketsphinx ชุดเดียวกัน)

## คำสั่งที่ใช้จริง (ภาษาอังกฤษ)
```bash
ffmpeg -i audio/narration_arthur.mp3 -ac 1 -ar 16000 -f s16le audio/narration_16k.raw
.venv/bin/python tools/force_align.py audio/script_lines.json audio/narration_16k.raw audio/words.json
.venv/bin/python tools/tighten.py
node tools/render.js renders/v4_stills --stills 25.5,42.8,53      # test stills
node tools/render.js renders/v3_full --workers 3                    # full render -> video_only.mp4 + timeline.json
.venv/bin/python tools/sound.py renders/v3_full/timeline.json audio/music_sfx.wav
ffmpeg -i audio/narration_final.wav -i audio/music_sfx.wav -filter_complex "[0]volume=3.5dB[v];[1]volume=-7dB[m];[v][m]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map "[a]" -ac 2 audio/mix_final.wav
ffmpeg -i renders/v3_full/video_only.mp4 -i audio/mix_final.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart exports/lead-lab-short_v2.mp4
python3 tools/srt.py audio/words_final.json exports/lead-lab-short_v2.en.srt
```

## แหล่งที่มาของ asset
- ภาพทั้งหมดสร้างด้วยโค้ดใน `web/film.js` ไม่มีภาพจากแหล่งอื่น
- Patterson เป็น stickman ทั่วไป ไม่ได้เลียนแบบหน้าตาจริง ผู้เชี่ยวชาญในฉากเมืองไม่ระบุชื่อ และ "It's natural." เป็นการสรุปจุดยืน ไม่ใช่คำพูดจริง
- ปั๊มน้ำมันไม่มีโลโก้แบรนด์จริง
- เสียงบรรยาย: Higgsfield (ElevenLabs v4, preset voice "Arthur")
- ดนตรีและเสียงประกอบ: สังเคราะห์ด้วย `tools/sound.py` ไม่มี sample จากภายนอก
- ข้อเท็จจริงและแหล่งอ้างอิง: ดู `../lead-lab-script.md`
