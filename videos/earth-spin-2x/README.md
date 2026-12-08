# ถ้าโลกหมุนเร็วขึ้น 2 เท่า — Night Flat

วิดีโอแนวตั้ง 1080×1920, 30 fps, 73 วินาที (v2: บีบช่วงเงียบ + เพลง + SFX) วาดด้วยโค้ด (higgsedit JSX) ใช้เสียงพากย์จาก Lumina TTS

- `edit/edit.jsx` — ไฟล์หลัก (ฟอนต์ Kanit, เสียง `../voice.mp3`, ซับไตเติล)
- `edit/scenes1.jsx`, `edit/scenes2.jsx` — ฉาก S1–S9 ตามเวลาของเสียงพากย์
- `edit/chars.jsx` — ภูมิ (เสื้อปัก Mr.OodDog), แมว, ลุงเปี๊ยก
- `edit/set.jsx`, `edit/props.jsx` — ฉากถนน/ดวงจันทร์, ลูกโลก, นาฬิกา, ตาชั่ง, ดาวเทียม, ทีวี, น้ำท่วม
- `edit/captions.jsx` — ซับไทยพร้อมคำเน้นสีเหลือง
- `edit/timemap.jsx` — `T(t)` แปลงเวลาจากเสียงเดิมเป็นเสียงที่บีบช่วงเงียบแล้ว (ทุกฉาก/ซับใช้ฟังก์ชันนี้)
- `audio/tighten.py` — บีบช่วงเงียบเกิน 0.22 วิ ให้เหลือไม่เกิน 0.4 วิ → `voice_tight.wav` + `timemap.json`
- `audio/mix.py` — เพลงสังเคราะห์ (มาริมบา/เบส/บีท, ช่วงทะเล–พายุ–ดาวเทียมเป็นคีย์ไมเนอร์) + SFX 65 จุด, เพลงต่ำกว่าเสียงพากย์ ~11 dB

Build: `python3 audio/tighten.py` → `higgsedit build edit.jsx` → `higgsedit render . --out ../raw_v2.mp4` → `python3 audio/mix.py` → loudnorm -14 LUFS แล้ว mux เสียง `mix_final.wav` เข้ากับวิดีโอ
