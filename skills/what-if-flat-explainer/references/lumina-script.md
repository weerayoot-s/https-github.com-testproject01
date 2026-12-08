# Writing the script for Lumina TTS

The user records the voice in their own Lumina TTS (luminatts.vercel.app, Thai). You hand them one
plain-text file they can paste in as is. Never ask for their Lumina password: generating the audio
needs their own login.

## Tag syntax (Lumina)

| tag | effect |
|---|---|
| `@อารมณ์=<label>` | emotion for the words that follow (needs a "V.2" voice) |
| `@หัวเราะ` `@นึกคำ` `@คิดทบทวน` `@ครุ่นคิด` `@นึกออก` `@ประหลาดใจ` | short vocal expressions |
| `@หยุดพัก=200ms` / `500ms` / `1s` | pause |
| `@ความเร็ว=0.8` / `1.0` / `1.2` / `1.5` | speed |
| `@ระดับเสียง=0.5` / `1.0` / `1.5` | volume |
| `@สะกดคำ=` | spell a word out |

Emotion labels that worked: อยากรู้อยากเห็น, ลึกลับ, ตื่นเต้น, กระตือรือร้น, ตื่นตกใจ, ล้อเล่น,
ประหลาดใจ, มั่นใจ, ทึ่ง, มีความสุข, ประชดประชัน, ยอมจำนน, วิตกกังวล, กลัว, ผิดหวัง, พึงพอใจ.

## Rules

- Put a tag on every phrase. The user asked for an emotion on each phrase, in exactly the
  `@อารมณ์=...` form.
- One paragraph per beat, with a blank line between paragraphs. End a paragraph with `@หยุดพัก=1s`
  and a sentence-internal beat with `@หยุดพัก=500ms`. Long pauses are fine: `tighten.py` shortens
  them later.
- Write numbers as Thai words so the TTS reads them right (สามพันสามร้อย, หนึ่งจุดสี่เปอร์เซ็นต์).
  Captions and labels show digits (3,300 / 1.4%).
- Structure:
  1. **Hook:** "ถ้าวันหนึ่ง... <premise> ชีวิตเราจะเปลี่ยนไปแค่ไหน?"
  2. **6-8 beats:** one consequence each, each with a number or an image that can be drawn.
  3. **A local joke** (ลุงเปี๊ยกได้ขายก๋วยเตี๋ยวเรือของจริง, ละครหลังข่าวจอซ่าทั้งประเทศ).
  4. **A short close:** "สรุปคือ... <the real world> ดีที่สุดแล้ว".
- Aim for 75-85 s raw, which is about 65-75 s after tightening.
- No "กดติดตาม / ตอนหน้า" outro unless the user asks for one.
- Facts must be right. Double-check numbers before writing them; the user publishes these.

## Example (the proven clip, outro removed)

```
@อารมณ์=อยากรู้อยากเห็น ถ้าวันหนึ่ง... @หยุดพัก=500ms @อารมณ์=ลึกลับ โลกหมุนเร็วขึ้นสองเท่า @อารมณ์=ตื่นเต้น ชีวิตเราจะเปลี่ยนไปแค่ไหน? @หยุดพัก=1s

@อารมณ์=กระตือรือร้น เรื่องแรกที่เจอทันที... @อารมณ์=ตื่นตกใจ หนึ่งวัน จะเหลือแค่สิบสองชั่วโมง! @หยุดพัก=1s

@อารมณ์=ล้อเล่น กลางวันเหลือแค่หกชั่วโมง ตื่นมากินข้าวเช้าเสร็จ... @หยุดพัก=500ms @อารมณ์=ประหลาดใจ อ้าว! มืดแล้ว @หยุดพัก=1s

@อารมณ์=มีความสุข ข่าวดีคือ แรงเหวี่ยงจะทำให้เราตัวเบาลง... @หยุดพัก=500ms @อารมณ์=ประชดประชัน ข่าวร้ายคือ เบาลงแค่หนึ่งจุดสี่เปอร์เซ็นต์ หนักห้าสิบโล ก็เหลือสี่สิบเก้าจุดสาม @อารมณ์=ยอมจำนน ยังต้องลดหุ่นต่อเหมือนเดิม @หยุดพัก=1s

@อารมณ์=พึงพอใจ สรุปคือ... โลกหมุนช้าๆ แบบที่เป็นอยู่นี่แหละ ดีที่สุดแล้ว
```
The full 9-paragraph script is `example/earth-spin-2x/script-lumina.txt`. Its last line still has
the outro that the user did not record.
