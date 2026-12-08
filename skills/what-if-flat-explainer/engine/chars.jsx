import { pen, P, L, C } from "./lib.jsx";
import { TYL } from "./ui.jsx";

function Face(p, expr) {
  const n = [];
  // eyes
  if (expr === "sad") {
    n.push(P(p.e(-22, -330, 13, 9), C.white)); n.push(P(p.e(22, -330, 13, 9), C.white));
    n.push(P(p.e(-22, -328, 6), C.ink)); n.push(P(p.e(22, -328, 6), C.ink));
    n.push(P(p.raw(["M", -36, -340, "L", -8, -340, "L", -8, -334, "L", -36, -334, "Z"]), C.skin));
    n.push(P(p.raw(["M", 8, -340, "L", 36, -340, "L", 36, -334, "L", 8, -334, "Z"]), C.skin));
  } else if (expr === "happy") {
    n.push(L(p.raw(["M", -34, -332, "Q", -22, -346, -10, -332]), C.ink, 6 * p.s));
    n.push(L(p.raw(["M", 10, -332, "Q", 22, -346, 34, -332]), C.ink, 6 * p.s));
  } else {
    const big = expr === "shock" ? 15 : 13;
    n.push(P(p.e(-22, -332, big, big + 3), C.white));
    n.push(P(p.e(22, -332, big, big + 3), C.white));
    const px = expr === "curious" ? 5 : 0, pr = expr === "shock" ? 5 : 8;
    n.push(P(p.e(-22 + px, -330, pr), C.ink));
    n.push(P(p.e(22 + px, -330, pr), C.ink));
    n.push(P(p.e(-19 + px, -334, 2.5), C.white));
    n.push(P(p.e(25 + px, -334, 2.5), C.white));
  }
  // brows
  if (expr === "sad") {
    n.push(L(p.raw(["M", -36, -352, "L", -10, -360]), C.hair, 6 * p.s));
    n.push(L(p.raw(["M", 10, -360, "L", 36, -352]), C.hair, 6 * p.s));
  } else if (expr === "curious") {
    n.push(L(p.raw(["M", -36, -356, "L", -10, -354]), C.hair, 6 * p.s));
    n.push(L(p.raw(["M", 10, -362, "Q", 24, -372, 36, -364]), C.hair, 6 * p.s));
  } else if (expr === "shock") {
    n.push(L(p.raw(["M", -36, -364, "Q", -24, -372, -10, -366]), C.hair, 6 * p.s));
    n.push(L(p.raw(["M", 10, -366, "Q", 24, -372, 36, -364]), C.hair, 6 * p.s));
  } else {
    n.push(L(p.raw(["M", -34, -356, "Q", -22, -362, -10, -357]), C.hair, 6 * p.s));
    n.push(L(p.raw(["M", 10, -357, "Q", 22, -362, 34, -356]), C.hair, 6 * p.s));
  }
  // cheeks
  n.push(P(p.e(-40, -308, 10, 6), "#F59A8A", { blendMode: "multiply" }));
  n.push(P(p.e(40, -308, 10, 6), "#F59A8A", { blendMode: "multiply" }));
  // nose
  n.push(L(p.raw(["M", 0, -322, "Q", 4, -314, -1, -311]), C.skinShade, 4 * p.s));
  // mouth
  if (expr === "shock") n.push(P(p.e(0, -294, 9, 12), "#7A2333"));
  else if (expr === "sad") n.push(L(p.raw(["M", -12, -290, "Q", 0, -300, 12, -290]), "#7A2333", 5 * p.s));
  else if (expr === "curious") n.push(L(p.raw(["M", -10, -294, "Q", 2, -290, 12, -298]), "#7A2333", 5 * p.s));
  else n.push(P(p.raw(["M", -16, -300, "Q", 0, -298, 16, -300, "Q", 14, -282, 0, -282, "Q", -14, -282, -16, -300, "Z"]), "#7A2333"));
  return n;
}

// Hero "ภูมิ": mint hoodie, red headband, spiky hair. feet at (x,y)
export function Hero({ x, y, s = 1, expr = "happy", pose = "idle", flip = 1 }) {
  const p = pen(x, y, s, flip);
  const n = [];
  n.push(P(p.e(40 * flip, 2, 110, 14), "#0A0C2A55")); n.push(P(p.e(0, 0, 70, 11), "#0A0C2A66"));
  // legs + shoes
  n.push(P(p.rr(-40, -140, 32, 128, 12), C.jeans));
  n.push(P(p.rr(8, -140, 32, 128, 12), C.jeans));
  n.push(P(p.rr(26, -140, 14, 128, 7), "#0B1A4A55")); n.push(P(p.rr(-40, -140, 5, 120, 3), "#BFD0FF66"));
  n.push(P(p.e(-28, -10, 32, 15), C.shoe)); n.push(P(p.e(28, -10, 32, 15), C.shoe));
  n.push(P(p.rr(-58, -6, 60, 8, 4), C.white)); n.push(P(p.rr(-2, -6, 60, 8, 4), C.white));
  // arms (behind body for idle)
  const armL = pose === "shrug" ? ["M", -62, -238, "Q", -110, -200, -128, -230] : ["M", -62, -238, "Q", -86, -190, -78, -150];
  const armR = pose === "wave" ? ["M", 62, -238, "Q", 110, -280, 116, -340] : pose === "shrug" ? ["M", 62, -238, "Q", 110, -200, 128, -230] : ["M", 62, -238, "Q", 86, -190, 78, -150];
  n.push(L(p.raw(armL), C.hoodieDark, 34 * s)); n.push(L(p.raw(armR), C.hoodieDark, 34 * s));
  // body
  n.push(P(p.raw(["M", -66, -262, "Q", 0, -280, 66, -262, "Q", 80, -200, 66, -128, "Q", 0, -118, -66, -128, "Q", -80, -200, -66, -262, "Z"]), C.hoodie));
  n.push(P(p.rr(-66, -150, 132, 24, 10), C.hoodieDark));
  n.push(P(p.raw(["M", 30, -270, "Q", 72, -262, 66, -262, "Q", 80, -200, 66, -128, "Q", 40, -122, 28, -124, "Q", 50, -200, 30, -270, "Z"]), "#0F3D4A40"));
  n.push(L(p.raw(["M", -62, -258, "Q", -76, -200, -64, -134]), "#FFF4D6B0", 4 * s));
  n.push(P(p.rr(-38, -200, 76, 40, 14), C.hoodieDark));
  // star patch
  // drawstrings
  n.push(L(p.raw(["M", -14, -262, "L", -16, -250]), C.white, 4 * s)); n.push(L(p.raw(["M", 14, -262, "L", 16, -250]), C.white, 4 * s));
  // embroidered name patch "Mr.OodDog"
  n.push(L(p.raw(["M", -50, -246, "L", 50, -246]), "#FFF3C8AA", 2 * s, { dash: [6 * s, 5 * s] }));
  n.push(L(p.raw(["M", -50, -216, "L", 50, -216]), "#FFF3C8AA", 2 * s, { dash: [6 * s, 5 * s] }));
  n.push(<text x={p.X(-60)} y={p.Y(-244)} width={120 * s} align="center" typography={TYL(800)} fontWeight={800} fontSize={20 * s} letterSpacing={0.5 * s} color={C.yellow} strokeColor="#B8860B" strokeWidth={1.2 * s} shadow={{ x: 0, y: 1.5 * s, blur: 0, color: "#1E7F6E" }}>Mr.OodDog</text>);
  // hands
  const hL = pose === "shrug" ? [-130, -234] : [-78, -146];
  const hR = pose === "wave" ? [116, -346] : pose === "shrug" ? [130, -234] : [78, -146];
  n.push(P(p.e(hL[0], hL[1], 16), C.skin)); n.push(P(p.e(hR[0], hR[1], 16), C.skin));
  // neck + head
  n.push(P(p.rr(-14, -282, 28, 22, 8), C.skinShade));
  n.push(P(p.e(-62, -326, 11, 15), C.skin)); n.push(P(p.e(62, -326, 11, 15), C.skin));
  n.push(P(p.e(0, -330, 62, 64), C.skin));
  n.push(P(p.raw(["M", 22, -390, "Q", 66, -370, 62, -330, "Q", 62, -284, 14, -268, "Q", 48, -300, 46, -330, "Q", 46, -366, 22, -390, "Z"]), "#C9826040"));
  n.push(L(p.raw(["M", -40, -380, "Q", -64, -360, -61, -322]), "#FFF4D6C0", 4 * s));
  // hair: cap + spikes
  n.push(P(p.raw(["M", -66, -330, "Q", -70, -400, 0, -402, "Q", 70, -400, 66, -330, "L", 58, -350, "L", 44, -340, "L", 34, -360, "L", 16, -346, "L", 4, -366, "L", -14, -348, "L", -30, -364, "L", -42, -342, "L", -58, -352, "Z"]), C.hair));
  n.push(P(p.raw(["M", -40, -396, "L", -30, -422, "L", -14, -400, "L", 0, -428, "L", 14, -400, "L", 32, -420, "L", 40, -394, "Z"]), C.hair));
  // headband
  n.push(P(p.raw(["M", -64, -364, "Q", 0, -392, 64, -364, "L", 64, -350, "Q", 0, -378, -64, -350, "Z"]), C.band));
  n.push(P(p.raw(["M", 60, -362, "L", 86, -376, "L", 80, -352, "Z"]), C.band));
  n.push(...Face(p, expr));
  return n;
}

// Head-only bust for expression sheet
export function HeroHead({ x, y, s = 1, expr = "happy" }) {
  const p = pen(x, y + 330 * s, s);
  const n = [];
  n.push(P(p.rr(-14, -282, 28, 22, 8), C.skinShade));
  n.push(P(p.raw(["M", -60, -262, "Q", 0, -280, 60, -262, "L", 70, -240, "L", -70, -240, "Z"]), C.hoodie));
  n.push(P(p.e(-62, -326, 11, 15), C.skin)); n.push(P(p.e(62, -326, 11, 15), C.skin));
  n.push(P(p.e(0, -330, 62, 64), C.skin));
  n.push(P(p.raw(["M", 22, -390, "Q", 66, -370, 62, -330, "Q", 62, -284, 14, -268, "Q", 48, -300, 46, -330, "Q", 46, -366, 22, -390, "Z"]), "#C9826040"));
  n.push(L(p.raw(["M", -40, -380, "Q", -64, -360, -61, -322]), "#FFF4D6C0", 4 * s));
  n.push(P(p.raw(["M", -66, -330, "Q", -70, -400, 0, -402, "Q", 70, -400, 66, -330, "L", 58, -350, "L", 44, -340, "L", 34, -360, "L", 16, -346, "L", 4, -366, "L", -14, -348, "L", -30, -364, "L", -42, -342, "L", -58, -352, "Z"]), C.hair));
  n.push(P(p.raw(["M", -40, -396, "L", -30, -422, "L", -14, -400, "L", 0, -428, "L", 14, -400, "L", 32, -420, "L", 40, -394, "Z"]), C.hair));
  n.push(P(p.raw(["M", -64, -364, "Q", 0, -392, 64, -364, "L", 64, -350, "Q", 0, -378, -64, -350, "Z"]), C.band));
  n.push(...Face(p, expr));
  return n;
}

// Cat "ส้มโอ" sitting, bottom at (x,y)
export function Cat({ x, y, s = 1, flip = 1, expr = "happy" }) {
  const p = pen(x, y, s, flip);
  const n = [];
  n.push(P(p.e(34 * flip, 2, 86, 10), "#0A0C2A55")); n.push(P(p.e(0, 0, 54, 8), "#0A0C2A66"));
  n.push(L(p.raw(["M", 40, -14, "Q", 100, -20, 92, -80, "Q", 88, -110, 70, -104]), C.catDark, 16 * s));
  n.push(P(p.raw(["M", -46, 0, "Q", -56, -80, -20, -100, "L", 20, -100, "Q", 56, -80, 46, 0, "Z"]), C.cat));
  n.push(P(p.raw(["M", 22, -100, "Q", 56, -80, 46, 0, "L", 26, 0, "Q", 36, -60, 22, -100, "Z"]), "#8A3D1040"));
  n.push(L(p.raw(["M", -24, -98, "Q", -54, -76, -46, -6]), "#FFF4D6A0", 3 * s));
  n.push(P(p.raw(["M", -22, 0, "Q", -26, -60, 0, -76, "Q", 26, -60, 22, 0, "Z"]), C.catBelly));
  n.push(P(p.e(-24, -4, 16, 9), C.catBelly)); n.push(P(p.e(24, -4, 16, 9), C.catBelly));
  // head
  n.push(P(p.poly([[-50, -150], [-44, -196], [-14, -170]]), C.cat)); n.push(P(p.poly([[50, -150], [44, -196], [14, -170]]), C.cat));
  n.push(P(p.poly([[-42, -160], [-40, -184], [-22, -168]]), "#F7B9A8")); n.push(P(p.poly([[42, -160], [40, -184], [22, -168]]), "#F7B9A8"));
  n.push(P(p.e(0, -134, 56, 46), C.cat));
  n.push(P(p.raw(["M", 20, -178, "Q", 58, -166, 56, -134, "Q", 54, -96, 10, -88, "Q", 40, -110, 40, -134, "Q", 40, -160, 20, -178, "Z"]), "#8A3D1040"));
  n.push(L(p.raw(["M", -30, -172, "Q", -56, -156, -55, -128]), "#FFF4D6B0", 3 * s));
  n.push(P(p.raw(["M", -8, -178, "L", -4, -156, "M", 8, -178, "L", 4, -156]), C.catDark, { stroke: { width: 5 * s, color: C.catDark, cap: "round" } }));
  n.push(P(p.e(0, -118, 26, 16), C.catBelly));
  if (expr === "shock") { n.push(P(p.e(-20, -140, 11, 13), C.white)); n.push(P(p.e(20, -140, 11, 13), C.white)); n.push(P(p.e(-20, -140, 4), C.ink)); n.push(P(p.e(20, -140, 4), C.ink)); }
  else { n.push(P(p.e(-20, -140, 7, 10), C.ink)); n.push(P(p.e(20, -140, 7, 10), C.ink)); n.push(P(p.e(-18, -144, 2.5), C.white)); n.push(P(p.e(22, -144, 2.5), C.white)); }
  n.push(P(p.poly([[-6, -126], [6, -126], [0, -119]]), "#E8708A"));
  n.push(L(p.raw(["M", 0, -119, "Q", -8, -110, -14, -114, "M", 0, -119, "Q", 8, -110, 14, -114]), C.ink, 3 * s));
  n.push(L(p.raw(["M", -30, -122, "L", -60, -128, "M", -30, -116, "L", -60, -112, "M", 30, -122, "L", 60, -128, "M", 30, -116, "L", 60, -112]), "#FFFFFFAA", 2.5 * s));
  // collar + bell
  n.push(P(p.rr(-30, -96, 60, 10, 5), C.hoodie));
  n.push(P(p.e(0, -82, 8), C.yellow));
  return n;
}

// Uncle "ลุงเปี๊ยก" noodle vendor, feet at (x,y)
export function Uncle({ x, y, s = 1, flip = 1 }) {
  const p = pen(x, y, s, flip);
  const n = [];
  n.push(P(p.e(50 * flip, 2, 110, 13), "#0A0C2A55")); n.push(P(p.e(0, 0, 74, 11), "#0A0C2A66"));
  n.push(P(p.rr(-40, -120, 34, 112, 10), "#5B5F73")); n.push(P(p.rr(6, -120, 34, 112, 10), "#5B5F73"));
  n.push(P(p.e(-24, -8, 28, 12), "#3B2A22")); n.push(P(p.e(24, -8, 28, 12), "#3B2A22"));
  n.push(L(p.raw(["M", -70, -240, "Q", -96, -190, -84, -150]), C.uncleSkin, 26 * s));
  n.push(L(p.raw(["M", 70, -240, "Q", 96, -190, 84, -150]), C.uncleSkin, 26 * s));
  n.push(P(p.raw(["M", -72, -250, "Q", 0, -270, 72, -250, "Q", 96, -180, 72, -110, "Q", 0, -100, -72, -110, "Q", -96, -180, -72, -250, "Z"]), C.uncleShirt));
  n.push(P(p.raw(["M", -40, -262, "Q", -72, -250, -72, -250, "Q", -96, -180, -72, -110, "Q", -50, -106, -40, -106, "Q", -60, -180, -40, -262, "Z"]), "#3B3F7A40"));
  n.push(L(p.raw(["M", 72, -246, "Q", 92, -180, 72, -114]), "#FFE39AD0", 5 * s));
  n.push(P(p.raw(["M", -50, -200, "L", 50, -200, "Q", 60, -150, 54, -108, "Q", 0, -100, -54, -108, "Q", -60, -150, -50, -200, "Z"]), C.apron));
  n.push(P(p.rr(-24, -170, 48, 26, 8), "#2C58B5"));
  n.push(P(p.e(-84, -146, 14), C.uncleSkin)); n.push(P(p.e(84, -146, 14), C.uncleSkin));
  n.push(P(p.e(0, -310, 58, 60), C.uncleSkin));
  n.push(P(p.raw(["M", -20, -366, "Q", -60, -350, -58, -310, "Q", -58, -266, -12, -252, "Q", -42, -280, -42, -310, "Q", -42, -346, -20, -366, "Z"]), "#7A3E2040"));
  n.push(L(p.raw(["M", 30, -362, "Q", 58, -344, 57, -300]), "#FFE39AD0", 5 * s));
  n.push(P(p.e(-58, -306, 10, 14), C.uncleSkin)); n.push(P(p.e(58, -306, 10, 14), C.uncleSkin));
  // bald top w/ side hair
  n.push(P(p.raw(["M", -60, -300, "Q", -64, -340, -44, -352, "L", -40, -320, "Z"]), "#8C8C99"));
  n.push(P(p.raw(["M", 60, -300, "Q", 64, -340, 44, -352, "L", 40, -320, "Z"]), "#8C8C99"));
  // towel on head band
  n.push(P(p.raw(["M", -58, -330, "Q", 0, -356, 58, -330, "L", 56, -318, "Q", 0, -342, -56, -318, "Z"]), C.white));
  n.push(P(p.e(-20, -308, 6, 8), C.ink)); n.push(P(p.e(20, -308, 6, 8), C.ink));
  n.push(L(p.raw(["M", -30, -324, "L", -10, -322, "M", 10, -322, "L", 30, -324]), "#6B6B78", 6 * s));
  n.push(P(p.raw(["M", -30, -282, "Q", -14, -296, 0, -286, "Q", 14, -296, 30, -282, "Q", 14, -278, 0, -282, "Q", -14, -278, -30, -282, "Z"]), "#4A4A55"));
  n.push(L(p.raw(["M", -12, -270, "Q", 0, -262, 12, -270]), "#7A2333", 5 * s));
  n.push(P(p.e(-38, -290, 9, 6), "#E58A7A", { blendMode: "multiply" })); n.push(P(p.e(38, -290, 9, 6), "#E58A7A", { blendMode: "multiply" }));
  return n;
}
