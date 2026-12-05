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

## ฉบับภาษาไทย (`?lang=th`)
- `exports/lead-lab-short_th_v1.mp4` — วิดีโอภาษาไทย (69.8 วินาที, -14.2 LUFS) และ `exports/lead-lab-short_th_v1.th.srt` ซับภาษาไทย
- `audio/th/narration_mark_th.mp3` — เสียงบรรยายไทย (Higgsfield, ElevenLabs v4, เสียง "Mark", take เดียว)
- `audio/th/units_th.json` — บทไทยแบ่งเป็นวลี (เว้นวรรค) และหน่วยย่อยสำหรับซับ (`|`)
- `tools/th_align.py` — จัดเวลาไทยโดยไม่ใช้โมเดลรู้จำเสียงภาษาไทย: หาช่วงที่มีเสียงพูดจากระดับเสียง แล้วจับคู่วลีกับช่วงเสียงตามจำนวนตัวอักษร (dynamic programming) ตัดช่วงเงียบให้สั้นลง และเร่ง 1.06 เท่า เวลาของหน่วยย่อยภายในวลีเป็นค่าประมาณตามสัดส่วนตัวอักษร
- ข้อความบนจอ (การ์ด ป้าย บอลลูนคำพูด ชื่อเรื่องตอนจบ) แปลไทยใน `web/film.js` ผ่าน `tr(en, th)` ใช้ฟอนต์ Noto Sans Thai (`apt-get install fonts-noto-core`)

```bash
.venv/bin/python tools/th_align.py audio/th/narration_mark_th.mp3 audio/th/units_th.json audio/th/narration_final_th.wav audio/th/words_final_th.json 1.06
node tools/render.js renders/th_full --lang th --workers 3
.venv/bin/python tools/sound.py renders/th_full/timeline.json audio/th/music_sfx_th.wav
ffmpeg -i audio/th/narration_final_th.wav -i audio/th/music_sfx_th.wav -filter_complex "[0]volume=3.5dB[v];[1]volume=-7dB[m];[v][m]amix=inputs=2:normalize=0:duration=longest,loudnorm=I=-14:TP=-1.5:LRA=11,aresample=48000[a]" -map "[a]" -ac 2 audio/th/mix_final_th.wav
ffmpeg -i renders/th_full/video_only.mp4 -i audio/th/mix_final_th.wav -map 0:v -map 1:a -c:v libx264 -preset slow -crf 20 -pix_fmt yuv420p -r 30 -c:a aac -b:a 192k -shortest -movflags +faststart exports/lead-lab-short_th_v1.mp4
python3 tools/srt_th.py audio/th/words_final_th.json exports/lead-lab-short_th_v1.th.srt
```
