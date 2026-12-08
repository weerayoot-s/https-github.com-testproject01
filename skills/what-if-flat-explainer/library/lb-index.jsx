// lb-index.jsx - the catalogue: every prop and backdrop by key, with a Thai name. Pick by key:
//   <Use k="space.rocket" x={540} y={900} s={1.2} at={0.4} tone="dusk" />      (any prop)
//   {Backdrop({ k: "nature.ocean", time: "dusk", dur: d })}                     (any full-screen scene)
// Keys, Thai names and notes are listed in library/CATALOG.md; pictures in library/catalog/*.jpg.
import { W, H, Wrap } from "./lb-kit.jsx";
import * as SP from "./lb-space.jsx";
import * as NA from "./lb-nature.jsx";
import * as CI from "./lb-city.jsx";
import * as HO from "./lb-home.jsx";
import * as BO from "./lb-body.jsx";
import * as SC from "./lb-science.jsx";
import * as DI from "./lb-disaster.jsx";
import * as DA from "./lb-data.jsx";
import * as FO from "./lb-food.jsx";
import * as AN from "./lb-animals.jsx";
import * as TH from "./lb-thai.jsx";
import * as SN from "./lb-scenes.jsx";
import { Globe, Clock, TV, Satellite } from "./props.jsx";
import { Street, Space } from "./scene.jsx";
import { Asteroid, Moon as DMoon, Flare, Fireball, Mushroom } from "./dusk.jsx";
import { Pill, Rod, Spiky, Stomach, Liver, Kidneys, GrainBG, BloodFlow, Villi, G } from "./grain.jsx";
import { Brain, Germ, Calendar, VSpace, VioletBG, MicroBG, CellField, Bedroom } from "./violet.jsx";

// engine components, wrapped to the library standard (centre x, y; s = 1 about 300 px)
const wrap = (fn) => (o) => Wrap(o, (cx, cy, s) => fn(cx, cy, s, o));
const X = {
  Earth: wrap((cx, cy, s, o) => Globe({ cx, cy, r: 140 * s, dur: o.dur ?? 1, passes: o.passes ?? 0.25 })),
  Satellite: wrap((cx, cy, s, o) => Satellite({ x: cx, y: cy, s, dur: o.dur ?? 1 })),
  Asteroid: wrap((cx, cy, s, o) => Asteroid({ cx, cy, r: 140 * s, seed: o.seed ?? 3 })),
  Moon: wrap((cx, cy, s, o) => DMoon({ cx, cy, r: 120 * s, halo: o.halo ?? 0.4 })),
  Flare: wrap((cx, cy, s) => Flare({ cx, cy, s: 0.5 * s })),
  Brain: wrap((cx, cy, s, o) => Brain({ cx, cy, s: 0.42 * s, style: o.style ?? "pink", dur: o.dur ?? 1 })),
  Germ: wrap((cx, cy, s, o) => Germ({ cx, cy, r: 110 * s, seed: o.seed ?? 1 })),
  Pill: wrap((cx, cy, s, o) => Pill({ cx, cy, r: 100 * s, ring: o.ring ?? false })),
  Rod: wrap((cx, cy, s, o) => Rod({ cx, cy, len: 260 * s, w: 120 * s, col: o.col ?? G.red })),
  Spiky: wrap((cx, cy, s, o) => Spiky({ cx, cy, r: 120 * s, col: o.col ?? G.blue })),
  Stomach: wrap((cx, cy, s) => Stomach({ cx, cy: cy + 40 * s, s: 0.27 * s })),
  Liver: wrap((cx, cy, s) => Liver({ cx, cy, s: 0.36 * s })),
  Kidneys: wrap((cx, cy, s) => Kidneys({ cx, cy: cy - 108 * s, s: 0.38 * s })),
  Clock: wrap((cx, cy, s, o) => Clock({ cx, cy, r: 120 * s, dur: o.dur ?? 1, turns: o.turns ?? 0 })),
  // TV: no static unless staticAt is given (then dur is needed)
  TV: wrap((cx, cy, s, o) => { const n = TV({ x: cx - 130 * s, y: cy - 94 * s, w: 260 * s, dur: o.dur ?? 1, staticAt: o.staticAt ?? 0 }); return o.staticAt == null ? [0, 1, 2, 3, 4, 9].map((i) => n[i]) : n; }),
  Calendar: wrap((cx, cy, s, o) => Calendar({ x: cx, y: cy, s, top: o.top ?? "ม.ค.", big: o.big ?? "1", small: o.small })),
  Fireball: wrap((cx, cy, s, o) => Fireball({ cx, cy, r: 120 * s, seed: o.seed ?? 2 })),
  Mushroom: wrap((cx, cy, s, o) => Mushroom({ cx, by: cy + 160 * s, s: 0.5 * s, seed: o.seed ?? 4 })),
};

// [key, component, Thai name, note]
export const PROPS = [
  ["space.planet", SP.Planet, "ดาวเคราะห์มีวงแหวน", "col, ring, ringCol, bands"], ["space.sun", SP.Sun, "ดวงอาทิตย์", "rays turn with dur"],
  ["space.rocket", SP.Rocket, "จรวด", "col, flame; tilt with rot"], ["space.comet", SP.Comet, "ดาวหาง", "col, tail"], ["space.ufo", SP.UFO, "ยูเอฟโอ", "beam"],
  ["space.blackhole", SP.BlackHole, "หลุมดำ", "col"], ["space.twinkle", SP.Twinkle, "ดาวระยิบ", "idle pulse"],
  ["space.earth", X.Earth, "โลก", "dur, passes (spin)"], ["space.moon", X.Moon, "ดวงจันทร์", "halo"], ["space.satellite", X.Satellite, "ดาวเทียม", "dur"],
  ["space.asteroid", X.Asteroid, "อุกกาบาต/หินอวกาศ", "seed"], ["space.flare", X.Flare, "แสงแฉก", ""],
  ["nature.tree", NA.Tree, "ต้นไม้", "kind round | pine | palm, col"], ["nature.cloud", NA.Cloud, "เมฆ", "col"], ["nature.raincloud", NA.RainCloud, "เมฆฝน", "col, rain"],
  ["nature.bolt", NA.Bolt, "สายฟ้า", "col"], ["nature.mountain", NA.Mountain, "ภูเขา", "col, snow"], ["nature.flower", NA.Flower, "ดอกไม้", "col"],
  ["nature.rock", NA.Rock, "ก้อนหิน", "col, seed"], ["nature.cactus", NA.Cactus, "กระบองเพชร", "col"], ["nature.fish", NA.Fish, "ปลา", "col"],
  ["nature.bird", NA.Bird, "นก", "col"], ["nature.wave", NA.Wave, "คลื่น", "col"], ["nature.snowflake", NA.Snowflake, "เกล็ดหิมะ", "col"],
  ["city.building", CI.Building, "ตึก", "floors, w, col, lit, win, off"], ["city.house", CI.House, "บ้าน", "wall, roof, lit"], ["city.tower", CI.Tower, "ตึกสูง/หอคอย", "col"],
  ["city.car", CI.Car, "รถยนต์", "col; flip -1 faces left"], ["city.bus", CI.Bus, "รถเมล์", "col"], ["city.train", CI.Train, "รถไฟความเร็วสูง", "col, stripe"],
  ["city.plane", CI.Plane, "เครื่องบิน", "col, tail"], ["city.boat", CI.Boat, "เรือ", "col"], ["city.trafficlight", CI.TrafficLight, "ไฟจราจร", "on red | yellow | green"],
  ["city.roadsign", CI.RoadSign, "ป้ายบอกทาง", "text, col"],
  ["home.phone", HO.Phone, "มือถือ", "screen, text"], ["home.laptop", HO.Laptop, "แล็ปท็อป", "screen"], ["home.mug", HO.Mug, "แก้วกาแฟ", "col, drink, steam"],
  ["home.book", HO.Book, "หนังสือ", "col, title"], ["home.alarmclock", HO.AlarmClock, "นาฬิกาปลุก", "h, m"], ["home.bulb", HO.Bulb, "หลอดไฟ/ไอเดีย", "on"],
  ["home.battery", HO.Battery, "แบตเตอรี่", "v 0..1"], ["home.coins", HO.Coins, "เหรียญ/เงิน", "n, sym"], ["home.burger", HO.Burger, "เบอร์เกอร์", ""],
  ["home.bottle", HO.Bottle, "ขวดน้ำ", "level, col"], ["home.icecube", HO.IceCube, "น้ำแข็ง", ""], ["home.fan", HO.Fan, "พัดลม", "blades turn with dur"],
  ["home.clock", X.Clock, "นาฬิกาแขวน", "dur, turns"], ["home.tv", X.TV, "ทีวี", "staticAt + dur: the picture turns to static"], ["home.calendar", X.Calendar, "ปฏิทิน", "top, big, small"],
  ["body.heart", BO.Heart, "หัวใจ", "idle pulse"], ["body.lungs", BO.Lungs, "ปอด", "col"], ["body.bone", BO.Bone, "กระดูก", ""], ["body.tooth", BO.Tooth, "ฟัน", ""],
  ["body.eye", BO.Eye, "ดวงตา", "iris"], ["body.dna", BO.DNA, "ดีเอ็นเอ", "c1, c2"], ["body.syringe", BO.Syringe, "เข็มฉีดยา", "liquid; tilt with rot"],
  ["body.cell", BO.Cell, "เซลล์", "col, nucleus"], ["body.thermo", BO.Thermo, "ปรอทวัดไข้", "v 0..1"], ["body.virus", BO.Virus, "ไวรัส", "col, knob"],
  ["body.bandage", BO.Bandage, "พลาสเตอร์ยา", "rot"], ["body.brain", X.Brain, "สมอง", "style, dur"], ["body.germ", X.Germ, "เชื้อโรค", "seed"],
  ["body.pill", X.Pill, "เม็ดยา", "ring"], ["body.rod", X.Rod, "แบคทีเรียแท่ง", "col"], ["body.spiky", X.Spiky, "เชื้อโรคหนาม", "col"],
  ["body.stomach", X.Stomach, "กระเพาะ", ""], ["body.liver", X.Liver, "ตับ", ""], ["body.kidneys", X.Kidneys, "ไต", ""],
  ["science.atom", SC.Atom, "อะตอม", "idle spin"], ["science.flask", SC.Flask, "ขวดทดลอง", "liquid"], ["science.testtube", SC.TestTube, "หลอดทดลอง", "liquid"],
  ["science.magnet", SC.Magnet, "แม่เหล็ก", "col, field"], ["science.microscope", SC.Microscope, "กล้องจุลทรรศน์", "col"], ["science.magnifier", SC.Magnifier, "แว่นขยาย", ""],
  ["science.gear", SC.Gear, "เฟือง", "teeth; idle spin"], ["science.telescope", SC.Telescope, "กล้องโทรทรรศน์", "col"],
  ["disaster.flame", DI.Flame, "ไฟ/เปลวไฟ", "idle flicker"], ["disaster.tornado", DI.Tornado, "พายุทอร์นาโด", "col"], ["disaster.volcano", DI.Volcano, "ภูเขาไฟระเบิด", "col, lava"],
  ["disaster.crack", DI.Crack, "รอยแยกแผ่นดินไหว", "col"], ["disaster.meteor", DI.Meteor, "ดาวตก/อุกกาบาตพุ่ง", "deg, len"], ["disaster.iceberg", DI.Iceberg, "ภูเขาน้ำแข็ง", "water"],
  ["disaster.smoke", DI.Smoke, "ควัน/ฝุ่น", "col"], ["disaster.drop", DI.Drop, "หยดน้ำ", "col"], ["disaster.fireball", X.Fireball, "ลูกไฟ", "seed"], ["disaster.mushroom", X.Mushroom, "เมฆรูปเห็ด", "seed"],
  ["data.bars", DA.BarChart, "กราฟแท่ง", "values, cols, labels; bars rise at at"], ["data.pie", DA.PieChart, "กราฟวงกลม", "pct, col, rest, label"],
  ["data.line", DA.LineChart, "กราฟเส้น", "pts, col"], ["data.gauge", DA.Gauge, "มาตรวัด", "v; needle swings at at"], ["data.progress", DA.Progress, "แถบความคืบหน้า", "v, w, col, label"],
  ["data.arrow", DA.Arrow, "ลูกศร", "len, curve, col, w; rot"], ["data.check", DA.Check, "ถูก", "col"], ["data.cross", DA.Cross, "ผิด", "col"], ["data.warn", DA.Warn, "ป้ายเตือน", "col"],
  ["data.bubble", DA.Bubble, "กรอบคำพูด", "text, w, tail, col, ink"], ["data.qmark", DA.QMark, "เครื่องหมายคำถาม", "col"], ["data.pin", DA.Pin, "หมุดแผนที่", "col; enter drop"],
  ["data.hourglass", DA.Hourglass, "นาฬิกาทราย", "col, sand"],
  ["food.tomyum", FO.TomYum, "ต้มยำกุ้ง", ""], ["food.padthai", FO.PadThai, "ผัดไทย", ""], ["food.somtam", FO.SomTam, "ส้มตำ", ""],
  ["food.mangostickyrice", FO.MangoStickyRice, "ข้าวเหนียวมะม่วง", ""], ["food.thaitea", FO.ThaiTea, "ชาไทย", ""], ["food.noodle", FO.NoodleSoup, "ก๋วยเตี๋ยว", ""],
  ["food.kraphao", FO.KraphaoEgg, "ข้าวกะเพราไข่ดาว", ""], ["food.mooping", FO.MooPing, "หมูปิ้ง", ""], ["food.greencurry", FO.GreenCurry, "แกงเขียวหวาน", ""],
  ["food.coconut", FO.Coconut, "มะพร้าวน้ำหอม", ""], ["food.durian", FO.Durian, "ทุเรียน", ""], ["food.khaomangai", FO.KhaoManGai, "ข้าวมันไก่", ""],
  ["animal.elephant", AN.Elephant, "ช้าง", "col; faces left"], ["animal.cat", AN.Cat, "แมว", "col"], ["animal.dog", AN.Dog, "หมา", "col"],
  ["animal.chicken", AN.Chicken, "ไก่", "col; faces left"], ["animal.pig", AN.Pig, "หมู", "col; faces left"], ["animal.buffalo", AN.Buffalo, "ควาย", "col; faces left"],
  ["animal.monkey", AN.Monkey, "ลิง", "col"], ["animal.tiger", AN.Tiger, "เสือ (หัว)", "col"], ["animal.rabbit", AN.Rabbit, "กระต่าย", "col"],
  ["animal.frog", AN.Frog, "กบ", "col"], ["animal.turtle", AN.Turtle, "เต่า", "col, skin; faces left"], ["animal.crab", AN.Crab, "ปู", "col"],
  ["animal.mosquito", AN.Mosquito, "ยุง", "faces left"], ["animal.duck", AN.Duck, "เป็ด", "col; faces left"], ["animal.bee", AN.Bee, "ผึ้ง", "faces left"],
  ["thai.temple", TH.Temple, "โบสถ์/วัด", "roof, wall"], ["thai.chedi", TH.Chedi, "เจดีย์", "col"], ["thai.prang", TH.Prang, "พระปรางค์", "col"],
  ["thai.house", TH.ThaiHouse, "เรือนไทย", "col, roof"], ["thai.spirithouse", TH.SpiritHouse, "ศาลพระภูมิ", ""], ["thai.sala", TH.Sala, "ศาลาไทย", ""],
  ["thai.tuktuk", TH.TukTuk, "ตุ๊กตุ๊ก", "col, roof; faces left"], ["thai.longtail", TH.LongtailBoat, "เรือหางยาว", "col, canopy; faces left"],
  ["thai.songthaew", TH.Songthaew, "รถสองแถว", "col; faces left"], ["thai.skytrain", TH.Skytrain, "รถไฟฟ้า", "col (stripe)"], ["thai.flag", TH.ThaiFlag, "ธงชาติไทย", "wave"],
];
export const LIB = Object.fromEntries(PROPS.map(([k, C, th, note]) => [k, { C, th, note }]));
export const Use = ({ k, ...o }) => { const e = LIB[k]; if (!e) throw new Error(`library: no prop "${k}"`); return e.C(o); };

// [key, scene function, Thai name, styles it belongs to, note]. Scenes take ({dur, seed, time}).
export const SCENES = [
  ["sky.open", SN.OpenSky, "ท้องฟ้าโล่ง", "all", "time"], ["city.day", SN.CityDay, "ถนนในเมือง", "all", "time"], ["city.dusk", SN.DuskCity, "เมืองยามพลบริมน้ำ", "dusk", ""],
  ["city.night-street", () => Street({}), "ถนนกลางคืนกับรถเข็นก๋วยเตี๋ยว", "night", "Street({cart, uncle, moon})"],
  ["nature.ocean", SN.Ocean, "ทะเลเปิด", "all", "time"], ["nature.beach", SN.Beach, "ชายหาด", "all", "time"], ["nature.forest", SN.Forest, "ป่าสน", "all", "time"],
  ["nature.desert", SN.Desert, "ทะเลทราย", "all", "time"], ["nature.mountains", SN.Mountains, "เทือกเขา", "all", "time"], ["nature.polar", SN.Polar, "ขั้วโลก", "all", "time"],
  ["nature.underwater", SN.Underwater, "ใต้ทะเล", "all", "fish"],
  ["indoor.kitchen", SN.Kitchen, "ห้องครัว", "all", "time (window)"], ["indoor.lab", SN.Lab, "ห้องแล็บ", "all", ""], ["indoor.classroom", SN.Classroom, "ห้องเรียน (กระดานดำ)", "all", "board, size"],
  ["indoor.bedroom", (o) => Bedroom({ dur: o.dur ?? 10 }), "ห้องนอนกลางคืน", "violet", "clock, sleeper"], ["indoor.office", SN.OfficeFull, "ออฟฟิศ (โต๊ะ เก้าอี้ จอ)", "all", "chair, who (seated character), monitor, mx"],
  ["space.orbit", SN.Orbit, "โลกจากวงโคจร", "dusk, violet", ""], ["space.violet", (o) => VSpace({ dur: o.dur ?? 10, seed: o.seed ?? 4 }), "อวกาศสีม่วง", "violet", ""],
  ["space.night", (o) => Space({ seed: o.seed ?? 3 }), "อวกาศกลางคืน", "night", ""],
  ["abstract.studio", SN.Studio, "ฉากสตูดิโอ (ข้อมูล/กราฟ)", "all", "col"], ["abstract.violet", (o) => VioletBG({ dur: o.dur ?? 10 }), "พื้นม่วงโบเก้", "violet", ""],
  ["body.cells", (o) => MicroBG({ dur: o.dur ?? 10 }), "ในร่างกาย (เซลล์)", "violet", ""],
  ["body.grain", (o) => GrainBG({ col: o.col ?? G.blue, dur: o.dur ?? 10, seed: o.seed ?? 3 }), "พื้นเกรนสีหลัก", "grain", "col blue | yellow | red"],
  ["body.blood", (o) => [GrainBG({ col: G.blue, dur: o.dur ?? 10 }), BloodFlow({ dur: o.dur ?? 10, area: [-200, 600, W + 400, 800] })], "กระแสเลือด", "grain", ""],
  ["body.gut", (o) => [GrainBG({ col: G.red, dur: o.dur ?? 10 }), Villi({ y: 1100 })], "ผนังลำไส้", "grain", ""],
  ["thai.temple", TH.ThaiTemple, "ลานวัด", "all", "time"], ["thai.ricefield", TH.RiceField, "ทุ่งนา ต้นตาล", "all", "time, buffalo"],
  ["thai.floatingmarket", TH.FloatingMarket, "ตลาดน้ำ", "all", "time"], ["thai.river", TH.River, "แม่น้ำกับพระปรางค์ยามพลบ", "all", "time (default dusk)"],
  ["thai.andaman", TH.Andaman, "ทะเลอันดามัน เกาะหินปูน", "all", "time"],
];
export const SCN = Object.fromEntries(SCENES.map(([k, C, th, styles, note]) => [k, { C, th, styles, note }]));
export const Backdrop = ({ k, ...o }) => { const e = SCN[k]; if (!e) throw new Error(`library: no scene "${k}"`); return e.C(o); };
