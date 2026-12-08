# Library catalogue

Generated from `lb-index.jsx`. Pictures: `catalog/<category>-<page>.jpg` (12 props a page, in this order),
`catalog/tones.jpg`, `catalog/scenes-1.jpg`, `catalog/scenes-2.jpg` (all backdrops in this order), `catalog/scenes-thai.jpg`,
`catalog/scenes-rooms.jpg` (kitchen and office), `catalog/scenes-time.jpg` (day, dawn, dusk, night).
Every prop also takes the standard `x, y, s, at, dur, enter, idle, tone, rot, flip, a, seed` (see README.md).


## space

| key | ชื่อ | component | own options |
|---|---|---|---|
| `space.planet` | ดาวเคราะห์มีวงแหวน | `Planet` (lb-space) | col, ring, ringCol, bands |
| `space.sun` | ดวงอาทิตย์ | `Sun` (lb-space) | rays turn with dur |
| `space.rocket` | จรวด | `Rocket` (lb-space) | col, flame; tilt with rot |
| `space.comet` | ดาวหาง | `Comet` (lb-space) | col, tail |
| `space.ufo` | ยูเอฟโอ | `UFO` (lb-space) | beam |
| `space.blackhole` | หลุมดำ | `BlackHole` (lb-space) | col |
| `space.twinkle` | ดาวระยิบ | `Twinkle` (lb-space) | idle pulse |
| `space.earth` | โลก | `Earth` (engine (wrapped)) | dur, passes (spin) |
| `space.moon` | ดวงจันทร์ | `Moon` (engine (wrapped)) | halo |
| `space.satellite` | ดาวเทียม | `Satellite` (engine (wrapped)) | dur |
| `space.asteroid` | อุกกาบาต/หินอวกาศ | `Asteroid` (engine (wrapped)) | seed |
| `space.flare` | แสงแฉก | `Flare` (engine (wrapped)) |  |

## nature

| key | ชื่อ | component | own options |
|---|---|---|---|
| `nature.tree` | ต้นไม้ | `Tree` (lb-nature) | kind round / pine / palm, col |
| `nature.cloud` | เมฆ | `Cloud` (lb-nature) | col |
| `nature.raincloud` | เมฆฝน | `RainCloud` (lb-nature) | col, rain |
| `nature.bolt` | สายฟ้า | `Bolt` (lb-nature) | col |
| `nature.mountain` | ภูเขา | `Mountain` (lb-nature) | col, snow |
| `nature.flower` | ดอกไม้ | `Flower` (lb-nature) | col |
| `nature.rock` | ก้อนหิน | `Rock` (lb-nature) | col, seed |
| `nature.cactus` | กระบองเพชร | `Cactus` (lb-nature) | col |
| `nature.fish` | ปลา | `Fish` (lb-nature) | col |
| `nature.bird` | นก | `Bird` (lb-nature) | col |
| `nature.wave` | คลื่น | `Wave` (lb-nature) | col |
| `nature.snowflake` | เกล็ดหิมะ | `Snowflake` (lb-nature) | col |

## city

| key | ชื่อ | component | own options |
|---|---|---|---|
| `city.building` | ตึก | `Building` (lb-city) | floors, w, col, lit, win, off |
| `city.house` | บ้าน | `House` (lb-city) | wall, roof, lit |
| `city.tower` | ตึกสูง/หอคอย | `Tower` (lb-city) | col |
| `city.car` | รถยนต์ | `Car` (lb-city) | col; flip -1 faces left |
| `city.bus` | รถเมล์ | `Bus` (lb-city) | col |
| `city.train` | รถไฟความเร็วสูง | `Train` (lb-city) | col, stripe |
| `city.plane` | เครื่องบิน | `Plane` (lb-city) | col, tail |
| `city.boat` | เรือ | `Boat` (lb-city) | col |
| `city.trafficlight` | ไฟจราจร | `TrafficLight` (lb-city) | on red / yellow / green |
| `city.roadsign` | ป้ายบอกทาง | `RoadSign` (lb-city) | text, col |

## home

| key | ชื่อ | component | own options |
|---|---|---|---|
| `home.phone` | มือถือ | `Phone` (lb-home) | screen, text |
| `home.laptop` | แล็ปท็อป | `Laptop` (lb-home) | screen |
| `home.mug` | แก้วกาแฟ | `Mug` (lb-home) | col, drink, steam |
| `home.book` | หนังสือ | `Book` (lb-home) | col, title |
| `home.alarmclock` | นาฬิกาปลุก | `AlarmClock` (lb-home) | h, m |
| `home.bulb` | หลอดไฟ/ไอเดีย | `Bulb` (lb-home) | on |
| `home.battery` | แบตเตอรี่ | `Battery` (lb-home) | v 0..1 |
| `home.coins` | เหรียญ/เงิน | `Coins` (lb-home) | n, sym |
| `home.burger` | เบอร์เกอร์ | `Burger` (lb-home) |  |
| `home.bottle` | ขวดน้ำ | `Bottle` (lb-home) | level, col |
| `home.icecube` | น้ำแข็ง | `IceCube` (lb-home) |  |
| `home.fan` | พัดลม | `Fan` (lb-home) | blades turn with dur |
| `home.clock` | นาฬิกาแขวน | `Clock` (engine (wrapped)) | dur, turns |
| `home.tv` | ทีวี | `TV` (engine (wrapped)) | staticAt + dur: the picture turns to static |
| `home.calendar` | ปฏิทิน | `Calendar` (engine (wrapped)) | top, big, small |

## body

| key | ชื่อ | component | own options |
|---|---|---|---|
| `body.heart` | หัวใจ | `Heart` (lb-body) | idle pulse |
| `body.lungs` | ปอด | `Lungs` (lb-body) | col |
| `body.bone` | กระดูก | `Bone` (lb-body) |  |
| `body.tooth` | ฟัน | `Tooth` (lb-body) |  |
| `body.eye` | ดวงตา | `Eye` (lb-body) | iris |
| `body.dna` | ดีเอ็นเอ | `DNA` (lb-body) | c1, c2 |
| `body.syringe` | เข็มฉีดยา | `Syringe` (lb-body) | liquid; tilt with rot |
| `body.cell` | เซลล์ | `Cell` (lb-body) | col, nucleus |
| `body.thermo` | ปรอทวัดไข้ | `Thermo` (lb-body) | v 0..1 |
| `body.virus` | ไวรัส | `Virus` (lb-body) | col, knob |
| `body.bandage` | พลาสเตอร์ยา | `Bandage` (lb-body) | rot |
| `body.brain` | สมอง | `Brain` (engine (wrapped)) | style, dur |
| `body.germ` | เชื้อโรค | `Germ` (engine (wrapped)) | seed |
| `body.pill` | เม็ดยา | `Pill` (engine (wrapped)) | ring |
| `body.rod` | แบคทีเรียแท่ง | `Rod` (engine (wrapped)) | col |
| `body.spiky` | เชื้อโรคหนาม | `Spiky` (engine (wrapped)) | col |
| `body.stomach` | กระเพาะ | `Stomach` (engine (wrapped)) |  |
| `body.liver` | ตับ | `Liver` (engine (wrapped)) |  |
| `body.kidneys` | ไต | `Kidneys` (engine (wrapped)) |  |

## science

| key | ชื่อ | component | own options |
|---|---|---|---|
| `science.atom` | อะตอม | `Atom` (lb-science) | idle spin |
| `science.flask` | ขวดทดลอง | `Flask` (lb-science) | liquid |
| `science.testtube` | หลอดทดลอง | `TestTube` (lb-science) | liquid |
| `science.magnet` | แม่เหล็ก | `Magnet` (lb-science) | col, field |
| `science.microscope` | กล้องจุลทรรศน์ | `Microscope` (lb-science) | col |
| `science.magnifier` | แว่นขยาย | `Magnifier` (lb-science) |  |
| `science.gear` | เฟือง | `Gear` (lb-science) | teeth; idle spin |
| `science.telescope` | กล้องโทรทรรศน์ | `Telescope` (lb-science) | col |

## disaster

| key | ชื่อ | component | own options |
|---|---|---|---|
| `disaster.flame` | ไฟ/เปลวไฟ | `Flame` (lb-disaster) | idle flicker |
| `disaster.tornado` | พายุทอร์นาโด | `Tornado` (lb-disaster) | col |
| `disaster.volcano` | ภูเขาไฟระเบิด | `Volcano` (lb-disaster) | col, lava |
| `disaster.crack` | รอยแยกแผ่นดินไหว | `Crack` (lb-disaster) | col |
| `disaster.meteor` | ดาวตก/อุกกาบาตพุ่ง | `Meteor` (lb-disaster) | deg, len |
| `disaster.iceberg` | ภูเขาน้ำแข็ง | `Iceberg` (lb-disaster) | water |
| `disaster.smoke` | ควัน/ฝุ่น | `Smoke` (lb-disaster) | col |
| `disaster.drop` | หยดน้ำ | `Drop` (lb-disaster) | col |
| `disaster.fireball` | ลูกไฟ | `Fireball` (engine (wrapped)) | seed |
| `disaster.mushroom` | เมฆรูปเห็ด | `Mushroom` (engine (wrapped)) | seed |

## data

| key | ชื่อ | component | own options |
|---|---|---|---|
| `data.bars` | กราฟแท่ง | `BarChart` (lb-data) | values, cols, labels; bars rise at at |
| `data.pie` | กราฟวงกลม | `PieChart` (lb-data) | pct, col, rest, label |
| `data.line` | กราฟเส้น | `LineChart` (lb-data) | pts, col |
| `data.gauge` | มาตรวัด | `Gauge` (lb-data) | v; needle swings at at |
| `data.progress` | แถบความคืบหน้า | `Progress` (lb-data) | v, w, col, label |
| `data.arrow` | ลูกศร | `Arrow` (lb-data) | len, curve, col, w; rot |
| `data.check` | ถูก | `Check` (lb-data) | col |
| `data.cross` | ผิด | `Cross` (lb-data) | col |
| `data.warn` | ป้ายเตือน | `Warn` (lb-data) | col |
| `data.bubble` | กรอบคำพูด | `Bubble` (lb-data) | text, w, tail, col, ink |
| `data.qmark` | เครื่องหมายคำถาม | `QMark` (lb-data) | col |
| `data.pin` | หมุดแผนที่ | `Pin` (lb-data) | col; enter drop |
| `data.hourglass` | นาฬิกาทราย | `Hourglass` (lb-data) | col, sand |

## food

| key | ชื่อ | component | own options |
|---|---|---|---|
| `food.tomyum` | ต้มยำกุ้ง | `TomYum` (lb-food) |  |
| `food.padthai` | ผัดไทย | `PadThai` (lb-food) |  |
| `food.somtam` | ส้มตำ | `SomTam` (lb-food) |  |
| `food.mangostickyrice` | ข้าวเหนียวมะม่วง | `MangoStickyRice` (lb-food) |  |
| `food.thaitea` | ชาไทย | `ThaiTea` (lb-food) |  |
| `food.noodle` | ก๋วยเตี๋ยว | `NoodleSoup` (lb-food) |  |
| `food.kraphao` | ข้าวกะเพราไข่ดาว | `KraphaoEgg` (lb-food) |  |
| `food.mooping` | หมูปิ้ง | `MooPing` (lb-food) |  |
| `food.greencurry` | แกงเขียวหวาน | `GreenCurry` (lb-food) |  |
| `food.coconut` | มะพร้าวน้ำหอม | `Coconut` (lb-food) |  |
| `food.durian` | ทุเรียน | `Durian` (lb-food) |  |
| `food.khaomangai` | ข้าวมันไก่ | `KhaoManGai` (lb-food) |  |

## animal

| key | ชื่อ | component | own options |
|---|---|---|---|
| `animal.elephant` | ช้าง | `Elephant` (lb-animals) | col; faces left |
| `animal.cat` | แมว | `Cat` (lb-animals) | col |
| `animal.dog` | หมา | `Dog` (lb-animals) | col |
| `animal.chicken` | ไก่ | `Chicken` (lb-animals) | col; faces left |
| `animal.pig` | หมู | `Pig` (lb-animals) | col; faces left |
| `animal.buffalo` | ควาย | `Buffalo` (lb-animals) | col; faces left |
| `animal.monkey` | ลิง | `Monkey` (lb-animals) | col |
| `animal.tiger` | เสือ (หัว) | `Tiger` (lb-animals) | col |
| `animal.rabbit` | กระต่าย | `Rabbit` (lb-animals) | col |
| `animal.frog` | กบ | `Frog` (lb-animals) | col |
| `animal.turtle` | เต่า | `Turtle` (lb-animals) | col, skin; faces left |
| `animal.crab` | ปู | `Crab` (lb-animals) | col |
| `animal.mosquito` | ยุง | `Mosquito` (lb-animals) | faces left |
| `animal.duck` | เป็ด | `Duck` (lb-animals) | col; faces left |
| `animal.bee` | ผึ้ง | `Bee` (lb-animals) | faces left |

## thai

| key | ชื่อ | component | own options |
|---|---|---|---|
| `thai.temple` | โบสถ์/วัด | `Temple` (lb-thai) | roof, wall |
| `thai.chedi` | เจดีย์ | `Chedi` (lb-thai) | col |
| `thai.prang` | พระปรางค์ | `Prang` (lb-thai) | col |
| `thai.house` | เรือนไทย | `ThaiHouse` (lb-thai) | col, roof |
| `thai.spirithouse` | ศาลพระภูมิ | `SpiritHouse` (lb-thai) |  |
| `thai.sala` | ศาลาไทย | `Sala` (lb-thai) |  |
| `thai.tuktuk` | ตุ๊กตุ๊ก | `TukTuk` (lb-thai) | col, roof; faces left |
| `thai.longtail` | เรือหางยาว | `LongtailBoat` (lb-thai) | col, canopy; faces left |
| `thai.songthaew` | รถสองแถว | `Songthaew` (lb-thai) | col; faces left |
| `thai.skytrain` | รถไฟฟ้า | `Skytrain` (lb-thai) | col (stripe) |
| `thai.flag` | ธงชาติไทย | `ThaiFlag` (lb-thai) | wave |

## Backdrops (ฉาก)

Use with `Backdrop({ k, time, dur, seed, ... })`. Styles: the clip styles the backdrop belongs to (`all` = any).

| key | ชื่อ | styles | options |
|---|---|---|---|
| `sky.open` | ท้องฟ้าโล่ง | all | time |
| `city.day` | ถนนในเมือง | all | time |
| `city.dusk` | เมืองยามพลบริมน้ำ | dusk |  |
| `city.night-street` | ถนนกลางคืนกับรถเข็นก๋วยเตี๋ยว | night | Street({cart, uncle, moon}) |
| `nature.ocean` | ทะเลเปิด | all | time |
| `nature.beach` | ชายหาด | all | time |
| `nature.forest` | ป่าสน | all | time |
| `nature.desert` | ทะเลทราย | all | time |
| `nature.mountains` | เทือกเขา | all | time |
| `nature.polar` | ขั้วโลก | all | time |
| `nature.underwater` | ใต้ทะเล | all | fish |
| `indoor.kitchen` | ห้องครัว | all | time (window) |
| `indoor.lab` | ห้องแล็บ | all |  |
| `indoor.classroom` | ห้องเรียน (กระดานดำ) | all | board, size |
| `indoor.bedroom` | ห้องนอนกลางคืน | violet | clock, sleeper |
| `indoor.office` | ออฟฟิศ (โต๊ะ เก้าอี้ จอ) | all | chair, who (seated character), monitor, mx |
| `space.orbit` | โลกจากวงโคจร | dusk, violet |  |
| `space.violet` | อวกาศสีม่วง | violet |  |
| `space.night` | อวกาศกลางคืน | night |  |
| `abstract.studio` | ฉากสตูดิโอ (ข้อมูล/กราฟ) | all | col |
| `abstract.violet` | พื้นม่วงโบเก้ | violet |  |
| `body.cells` | ในร่างกาย (เซลล์) | violet |  |
| `body.grain` | พื้นเกรนสีหลัก | grain | col blue / yellow / red |
| `body.blood` | กระแสเลือด | grain |  |
| `body.gut` | ผนังลำไส้ | grain |  |
| `thai.temple` | ลานวัด | all | time |
| `thai.ricefield` | ทุ่งนา ต้นตาล | all | time, buffalo |
| `thai.floatingmarket` | ตลาดน้ำ | all | time |
| `thai.river` | แม่น้ำกับพระปรางค์ยามพลบ | all | time (default dusk) |
| `thai.andaman` | ทะเลอันดามัน เกาะหินปูน | all | time |
