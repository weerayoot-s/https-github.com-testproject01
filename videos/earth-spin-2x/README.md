# ถ้าโลกหมุนเร็วขึ้น 2 เท่า — Night Flat

วิดีโอแนวตั้ง 1080×1920, 30 fps, 82 วินาที วาดด้วยโค้ด (higgsedit JSX) ใช้เสียงพากย์จาก Lumina TTS

- `edit/edit.jsx` — ไฟล์หลัก (ฟอนต์ Kanit, เสียง `../voice.mp3`, ซับไตเติล)
- `edit/scenes1.jsx`, `edit/scenes2.jsx` — ฉาก S1–S9 ตามเวลาของเสียงพากย์
- `edit/chars.jsx` — ภูมิ (เสื้อปัก Mr.OodDog), แมว, ลุงเปี๊ยก
- `edit/set.jsx`, `edit/props.jsx` — ฉากถนน/ดวงจันทร์, ลูกโลก, นาฬิกา, ตาชั่ง, ดาวเทียม, ทีวี, น้ำท่วม
- `edit/captions.jsx` — ซับไทยพร้อมคำเน้นสีเหลือง

Build: `higgsedit build edit.jsx` แล้ว `higgsedit render . --out ../raw.mp4` จากนั้น normalize เสียงที่ -14 LUFS
