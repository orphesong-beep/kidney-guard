import { useState, useEffect, useRef } from "react";
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, ReferenceLine } from "recharts";

// ═══════════════════════════════════════════════════════
// 한국 식품 영양 데이터베이스 (API 없이 내장)
// 출처: 농촌진흥청 국가표준식품성분표 / 식품의약품안전처
// 단위: 1회 제공량 기준, 칼로리(kcal), 단백질/인/칼륨/나트륨(mg)
// ═══════════════════════════════════════════════════════
const FOOD_DB = [
  // ── 밥류 ──
  { name:"흰쌀밥", keywords:["쌀밥","밥","흰밥","공깃밥"], s:210, sl:"1공기(210g)", cal:315, pro:5, ph:68, pot:69, sod:2 },
  { name:"잡곡밥", keywords:["잡곡","현미밥","오곡밥","현미"], s:210, sl:"1공기(210g)", cal:294, pro:6, ph:130, pot:128, sod:3 },
  { name:"죽(흰죽)", keywords:["죽","흰죽","쌀죽"], s:300, sl:"1그릇(300g)", cal:138, pro:3, ph:37, pot:55, sod:180 },

  // ── 달걀류 ──
  { name:"삶은달걀", keywords:["달걀","계란","삶은계란","삶은달걀","반숙"], s:50, sl:"1개(50g)", cal:78, pro:6, ph:86, pot:63, sod:62 },
  { name:"달걀프라이", keywords:["달걀프라이","계란프라이","후라이","프라이"], s:50, sl:"1개(50g)", cal:92, pro:6, ph:84, pot:61, sod:94 },
  { name:"달걀찜", keywords:["달걀찜","계란찜"], s:100, sl:"1인분(100g)", cal:75, pro:8, ph:110, pot:85, sod:280 },
  { name:"스크램블에그", keywords:["스크램블","스크램블에그"], s:80, sl:"1인분(80g)", cal:148, pro:9, ph:130, pot:95, sod:200 },

  // ── 육류 ──
  { name:"삼겹살(구이)", keywords:["삼겹살","삼겹","돼지삼겹"], s:200, sl:"1인분(200g)", cal:774, pro:36, ph:320, pot:540, sod:140 },
  { name:"불고기(소)", keywords:["불고기","소불고기"], s:150, sl:"1인분(150g)", cal:270, pro:28, ph:220, pot:380, sod:580 },
  { name:"닭가슴살", keywords:["닭가슴살","닭가슴","치킨가슴"], s:100, sl:"100g", cal:109, pro:23, ph:200, pot:350, sod:65 },
  { name:"닭다리(구이)", keywords:["닭다리","닭다리살","치킨다리"], s:120, sl:"1개(120g)", cal:194, pro:22, ph:170, pot:220, sod:90 },
  { name:"닭볶음탕", keywords:["닭볶음탕","닭도리탕"], s:300, sl:"1인분(300g)", cal:393, pro:38, ph:290, pot:520, sod:920 },
  { name:"돼지고기(수육)", keywords:["수육","삶은돼지","보쌈"], s:150, sl:"1인분(150g)", cal:312, pro:32, ph:255, pot:380, sod:95 },
  { name:"소고기(등심)", keywords:["등심","소등심","스테이크"], s:150, sl:"1인분(150g)", cal:378, pro:30, ph:210, pot:330, sod:75 },
  { name:"제육볶음", keywords:["제육볶음","제육","돼지볶음"], s:200, sl:"1인분(200g)", cal:398, pro:30, ph:270, pot:480, sod:820 },
  { name:"갈비탕", keywords:["갈비탕","소갈비탕"], s:500, sl:"1그릇(500g)", cal:415, pro:32, ph:260, pot:420, sod:1200 },
  { name:"설렁탕", keywords:["설렁탕"], s:500, sl:"1그릇(500g)", cal:280, pro:18, ph:180, pot:310, sod:900 },
  { name:"순대", keywords:["순대"], s:150, sl:"1인분(150g)", cal:270, pro:12, ph:145, pot:210, sod:520 },

  // ── 생선/해산물 ──
  { name:"연어(구이)", keywords:["연어","연어구이","연어스테이크"], s:100, sl:"100g", cal:182, pro:22, ph:230, pot:380, sod:58 },
  { name:"고등어(구이)", keywords:["고등어","고등어구이","고등어조림"], s:100, sl:"100g", cal:183, pro:20, ph:240, pot:310, sod:72 },
  { name:"참치통조림", keywords:["참치","참치캔","참치통조림"], s:100, sl:"1캔(100g)", cal:125, pro:28, ph:210, pot:220, sod:400 },
  { name:"갈치(구이)", keywords:["갈치","갈치구이","갈치조림"], s:100, sl:"100g", cal:132, pro:19, ph:195, pot:270, sod:88 },
  { name:"삼치(구이)", keywords:["삼치","삼치구이"], s:100, sl:"100g", cal:149, pro:22, ph:215, pot:340, sod:65 },
  { name:"꽁치(구이)", keywords:["꽁치","꽁치구이","꽁치통조림"], s:100, sl:"100g", cal:200, pro:19, ph:225, pot:240, sod:90 },
  { name:"명태(동태)", keywords:["명태","동태","동태찌개","북어"], s:100, sl:"100g", cal:82, pro:18, ph:180, pot:380, sod:110 },
  { name:"새우", keywords:["새우","새우구이","새우볶음"], s:100, sl:"100g", cal:95, pro:20, ph:185, pot:220, sod:180 },
  { name:"오징어", keywords:["오징어","오징어볶음","오징어채"], s:100, sl:"100g", cal:92, pro:18, ph:210, pot:280, sod:230 },

  // ── 두부/콩류 ──
  { name:"두부(부침)", keywords:["두부","두부부침","두부조림","순두부"], s:150, sl:"1/3모(150g)", cal:117, pro:10, ph:130, pot:135, sod:6 },
  { name:"순두부찌개", keywords:["순두부","순두부찌개"], s:450, sl:"1그릇(450g)", cal:175, pro:14, ph:145, pot:260, sod:1100 },
  { name:"콩(삶은)", keywords:["콩","삶은콩","완두콩","강낭콩"], s:50, sl:"50g", cal:90, pro:8, ph:105, pot:195, sod:2 },
  { name:"청국장", keywords:["청국장","청국장찌개"], s:450, sl:"1그릇(450g)", cal:175, pro:16, ph:165, pot:310, sod:1050 },
  { name:"된장찌개", keywords:["된장","된장찌개","된장국"], s:450, sl:"1그릇(450g)", cal:132, pro:10, ph:140, pot:290, sod:1200 },

  // ── 채소류 ──
  { name:"배추김치", keywords:["김치","배추김치"], s:50, sl:"1회(50g)", cal:15, pro:1, ph:12, pot:98, sod:480 },
  { name:"깍두기", keywords:["깍두기"], s:50, sl:"1회(50g)", cal:18, pro:1, ph:14, pot:105, sod:460 },
  { name:"브로콜리(데친)", keywords:["브로콜리"], s:100, sl:"100g", cal:28, pro:3, ph:55, pot:288, sod:33 },
  { name:"시금치나물", keywords:["시금치","시금치나물","시금치무침"], s:70, sl:"1접시(70g)", cal:22, pro:2, ph:30, pot:330, sod:280 },
  { name:"도라지나물", keywords:["도라지","도라지나물"], s:70, sl:"1접시(70g)", cal:38, pro:1, ph:35, pot:120, sod:310 },
  { name:"콩나물", keywords:["콩나물","콩나물국"], s:100, sl:"100g", cal:30, pro:3, ph:52, pot:180, sod:8 },
  { name:"무(생)", keywords:["무","무나물","무생채","깍두기"], s:100, sl:"100g", cal:20, pro:1, ph:25, pot:233, sod:21 },
  { name:"오이(생)", keywords:["오이","오이무침"], s:100, sl:"100g", cal:15, pro:1, ph:24, pot:149, sod:4 },
  { name:"상추", keywords:["상추","쌈"], s:50, sl:"50g", cal:8, pro:1, ph:14, pot:97, sod:7 },
  { name:"양상추", keywords:["양상추"], s:50, sl:"50g", cal:7, pro:1, ph:11, pot:74, sod:8 },
  { name:"토마토", keywords:["토마토"], s:200, sl:"중간크기 1개(200g)", cal:36, pro:2, ph:44, pot:468, sod:10 },
  { name:"당근(생)", keywords:["당근"], s:100, sl:"100g", cal:40, pro:1, ph:36, pot:320, sod:78 },
  { name:"감자(삶은)", keywords:["감자","감자조림","감자볶음"], s:130, sl:"중간크기 1개(130g)", cal:100, pro:2, ph:50, pot:532, sod:8 },
  { name:"고구마(삶은)", keywords:["고구마"], s:130, sl:"중간크기 1개(130g)", cal:121, pro:2, ph:43, pot:448, sod:36 },
  { name:"호박(애호박)", keywords:["호박","애호박","호박볶음"], s:100, sl:"100g", cal:18, pro:1, ph:28, pot:224, sod:3 },

  // ── 국/찌개류 ──
  { name:"김치찌개", keywords:["김치찌개"], s:450, sl:"1그릇(450g)", cal:190, pro:16, ph:175, pot:380, sod:1350 },
  { name:"부대찌개", keywords:["부대찌개","부대"], s:500, sl:"1그릇(500g)", cal:340, pro:20, ph:210, pot:410, sod:1650 },
  { name:"미역국", keywords:["미역국","미역"], s:400, sl:"1그릇(400g)", cal:60, pro:4, ph:48, pot:180, sod:850 },
  { name:"육개장", keywords:["육개장"], s:500, sl:"1그릇(500g)", cal:245, pro:22, ph:195, pot:380, sod:1250 },
  { name:"해장국", keywords:["해장국"], s:500, sl:"1그릇(500g)", cal:210, pro:18, ph:165, pot:340, sod:1150 },
  { name:"감자탕", keywords:["감자탕"], s:500, sl:"1그릇(500g)", cal:380, pro:28, ph:245, pot:590, sod:1180 },
  { name:"삼계탕", keywords:["삼계탕"], s:600, sl:"1그릇(600g)", cal:480, pro:48, ph:360, pot:540, sod:850 },
  { name:"사골국", keywords:["사골국","사골"], s:300, sl:"1그릇(300g)", cal:85, pro:6, ph:55, pot:105, sod:580 },

  // ── 면류 ──
  { name:"라면", keywords:["라면","신라면","봉지라면"], s:120, sl:"1봉지(120g)", cal:500, pro:10, ph:150, pot:160, sod:1900 },
  { name:"냉면(물냉면)", keywords:["냉면","물냉면"], s:500, sl:"1그릇(500g)", cal:420, pro:12, ph:115, pot:210, sod:1250 },
  { name:"칼국수", keywords:["칼국수"], s:500, sl:"1그릇(500g)", cal:380, pro:12, ph:130, pot:220, sod:1100 },
  { name:"짜장면", keywords:["짜장면","자장면"], s:550, sl:"1그릇(550g)", cal:660, pro:18, ph:180, pot:280, sod:1200 },
  { name:"짬뽕", keywords:["짬뽕"], s:550, sl:"1그릇(550g)", cal:520, pro:22, ph:210, pot:380, sod:2100 },
  { name:"파스타", keywords:["파스타","스파게티"], s:250, sl:"1인분(250g)", cal:370, pro:12, ph:145, pot:220, sod:580 },
  { name:"우동", keywords:["우동"], s:500, sl:"1그릇(500g)", cal:330, pro:10, ph:100, pot:185, sod:1300 },

  // ── 빵류 ──
  { name:"식빵", keywords:["식빵","토스트"], s:60, sl:"2쪽(60g)", cal:160, pro:5, ph:68, pot:78, sod:290 },
  { name:"쌀밥 대신 현미빵", keywords:["크로아상","크로와상"], s:60, sl:"1개(60g)", cal:234, pro:5, ph:68, pot:76, sod:380 },
  { name:"모닝빵", keywords:["모닝빵","번"], s:50, sl:"1개(50g)", cal:140, pro:4, ph:48, pot:55, sod:220 },

  // ── 분식 ──
  { name:"떡볶이", keywords:["떡볶이","떡"], s:250, sl:"1인분(250g)", cal:375, pro:8, ph:105, pot:220, sod:980 },
  { name:"김밥", keywords:["김밥"], s:240, sl:"1줄(240g)", cal:385, pro:12, ph:145, pot:235, sod:680 },
  { name:"비빔밥", keywords:["비빔밥"], s:450, sl:"1그릇(450g)", cal:540, pro:18, ph:210, pot:480, sod:780 },
  { name:"순두부찌개+밥", keywords:["순두부정식"], s:700, sl:"1세트", cal:490, pro:22, ph:210, pot:380, sod:1200 },

  // ── 유제품 ──
  { name:"우유", keywords:["우유","흰우유"], s:200, sl:"1컵(200mL)", cal:130, pro:7, ph:190, pot:306, sod:100 },
  { name:"요거트(무가당)", keywords:["요거트","요구르트","플레인요거트"], s:100, sl:"100g", cal:62, pro:4, ph:108, pot:155, sod:46 },
  { name:"치즈(슬라이스)", keywords:["치즈","슬라이스치즈"], s:20, sl:"1장(20g)", cal:66, pro:4, ph:95, pot:28, sod:190 },

  // ── 과일 ──
  { name:"사과", keywords:["사과"], s:200, sl:"중간크기 1개(200g)", cal:104, pro:1, ph:20, pot:194, sod:2 },
  { name:"바나나", keywords:["바나나"], s:120, sl:"중간크기 1개(120g)", cal:107, pro:1, ph:26, pot:422, sod:1 },
  { name:"귤", keywords:["귤","감귤"], s:80, sl:"중간크기 1개(80g)", cal:38, pro:1, ph:14, pot:124, sod:2 },
  { name:"오렌지", keywords:["오렌지"], s:130, sl:"중간크기 1개(130g)", cal:62, pro:1, ph:18, pot:237, sod:1 },
  { name:"딸기", keywords:["딸기"], s:100, sl:"100g", cal:33, pro:1, ph:24, pot:153, sod:1 },
  { name:"포도", keywords:["포도"], s:100, sl:"100g", cal:69, pro:1, ph:20, pot:191, sod:2 },
  { name:"수박", keywords:["수박"], s:200, sl:"1조각(200g)", cal:60, pro:1, ph:18, pot:172, sod:2 },
  { name:"복숭아", keywords:["복숭아"], s:150, sl:"중간크기 1개(150g)", cal:61, pro:1, ph:20, pot:244, sod:1 },
  { name:"참외", keywords:["참외"], s:200, sl:"중간크기 1개(200g)", cal:68, pro:2, ph:28, pot:250, sod:10 },

  // ── 가공/편의식품 ──
  { name:"햄(가공육)", keywords:["햄","스팸","통조림햄"], s:60, sl:"3-4쪽(60g)", cal:146, pro:7, ph:95, pot:132, sod:748 },
  { name:"소시지", keywords:["소시지","비엔나"], s:50, sl:"3개(50g)", cal:143, pro:7, ph:90, pot:120, sod:548 },
  { name:"어묵", keywords:["어묵","오뎅","어묵볶음"], s:100, sl:"100g", cal:95, pro:10, ph:110, pot:75, sod:820 },
  { name:"쌈장", keywords:["쌈장"], s:20, sl:"1큰술(20g)", cal:44, pro:2, ph:38, pot:65, sod:480 },
  { name:"된장", keywords:["된장"], s:15, sl:"1큰술(15g)", cal:30, pro:2, ph:32, pot:55, sod:560 },
  { name:"간장", keywords:["간장"], s:15, sl:"1큰술(15g)", cal:10, pro:1, ph:14, pot:42, sod:870 },
  { name:"고추장", keywords:["고추장"], s:15, sl:"1큰술(15g)", cal:40, pro:1, ph:18, pot:52, sod:380 },

  // ── 커피/음료 ──
  { name:"커피믹스(1포)", keywords:["커피믹스","믹스커피","맥심","프리마"], s:12, sl:"1포(12g)", cal:46, pro:0, ph:28, pot:42, sod:38 },
  { name:"블랙커피", keywords:["블랙커피","아메리카노","블랙"], s:200, sl:"1잔(200mL)", cal:8, pro:0, ph:5, pot:116, sod:10 },
  { name:"녹차", keywords:["녹차","녹차티"], s:200, sl:"1잔(200mL)", cal:2, pro:0, ph:4, pot:20, sod:2 },

  // ── 기타 ──
  { name:"과자(일반)", keywords:["과자","스낵","포테이토칩","칩"], s:30, sl:"1봉(30g)", cal:147, pro:2, ph:38, pot:68, sod:210 },
  { name:"아이스크림", keywords:["아이스크림","빙과"], s:100, sl:"1개(100g)", cal:207, pro:3, ph:98, pot:153, sod:80 },
  { name:"초콜릿", keywords:["초콜릿","초코"], s:30, sl:"30g", cal:162, pro:2, ph:52, pot:95, sod:18 },
  { name:"도넛", keywords:["도넛","도너츠"], s:60, sl:"1개(60g)", cal:240, pro:4, ph:58, pot:62, sod:250 },
];

// ── 퍼지 검색 ──
function searchFood(query) {
  const q = query.trim().toLowerCase();
  if (!q) return [];
  const results = [];
  for (const food of FOOD_DB) {
    const nameMatch = food.name.toLowerCase().includes(q) || q.includes(food.name.toLowerCase());
    const kwMatch = food.keywords.some(k => k.includes(q) || q.includes(k));
    if (nameMatch || kwMatch) {
      const score = nameMatch ? 2 : 1;
      results.push({ ...food, score });
    }
  }
  results.sort((a, b) => b.score - a.score);
  return results.slice(0, 5);
}

// ── KDIGO 2024 CKD 병기 ──
function getGFRStage(egfr) {
  if (egfr == null) return null;
  if (egfr >= 90) return { g:"G1", label:"정상/고도", color:"#22c55e" };
  if (egfr >= 60) return { g:"G2", label:"경도 감소", color:"#86efac" };
  if (egfr >= 45) return { g:"G3a", label:"경등도 감소", color:"#fde68a" };
  if (egfr >= 30) return { g:"G3b", label:"중등도 감소", color:"#f59e0b" };
  if (egfr >= 15) return { g:"G4", label:"중증 감소", color:"#f97316" };
  return { g:"G5", label:"신부전", color:"#ef4444" };
}
function getAlbuminuriaStage(val) {
  if (val == null) return null;
  if (typeof val === "string") {
    const v = val.toLowerCase();
    if (v === "음성" || v === "negative" || v === "trace") return { a:"A1", label:"정상~경도", color:"#22c55e" };
    if (v.includes("1+")) return { a:"A2", label:"중등도", color:"#f59e0b" };
    if (v.includes("2+") || v.includes("3+") || v.includes("4+")) return { a:"A3", label:"고도", color:"#ef4444" };
  }
  if (typeof val === "number") {
    if (val < 30) return { a:"A1", label:"정상~경도", color:"#22c55e" };
    if (val < 300) return { a:"A2", label:"중등도", color:"#f59e0b" };
    return { a:"A3", label:"고도", color:"#ef4444" };
  }
  return null;
}
function getCKDRisk(gs, as_) {
  if (!gs) return { riskLabel:"병기 미확정", riskColor:"#334155" };
  const key = `${gs.g}_${as_?.a ?? "A1"}`;
  const map = {
    "G1_A1":{ riskLabel:"저위험", riskColor:"#22c55e" }, "G1_A2":{ riskLabel:"중등도위험", riskColor:"#f59e0b" }, "G1_A3":{ riskLabel:"고위험", riskColor:"#f97316" },
    "G2_A1":{ riskLabel:"저위험", riskColor:"#22c55e" }, "G2_A2":{ riskLabel:"중등도위험", riskColor:"#f59e0b" }, "G2_A3":{ riskLabel:"고위험", riskColor:"#f97316" },
    "G3a_A1":{ riskLabel:"중등도위험", riskColor:"#f59e0b" }, "G3a_A2":{ riskLabel:"고위험", riskColor:"#f97316" }, "G3a_A3":{ riskLabel:"매우고위험", riskColor:"#ef4444" },
    "G3b_A1":{ riskLabel:"고위험", riskColor:"#f97316" }, "G3b_A2":{ riskLabel:"매우고위험", riskColor:"#ef4444" }, "G3b_A3":{ riskLabel:"매우고위험", riskColor:"#ef4444" },
    "G4_A1":{ riskLabel:"매우고위험", riskColor:"#ef4444" }, "G4_A2":{ riskLabel:"매우고위험", riskColor:"#ef4444" }, "G4_A3":{ riskLabel:"매우고위험", riskColor:"#ef4444" },
    "G5_A1":{ riskLabel:"신부전", riskColor:"#7f1d1d" }, "G5_A2":{ riskLabel:"신부전", riskColor:"#7f1d1d" }, "G5_A3":{ riskLabel:"신부전", riskColor:"#7f1d1d" },
  };
  return map[key] ?? { riskLabel:"미확정", riskColor:"#334155" };
}
function getProteinGuidance(gs) {
  if (!gs) return { type:"provisional", ratio:0.8, label:"0.8g/kg (예방적 임시)", kdigo:"KDIGO 2024 Rec 3.3.1.1 참고 — 재검사 후 자동 갱신" };
  const g = gs.g;
  if (g === "G1" || g === "G2") return { type:"physician", ratio:null, label:"주치의 처방값 필요", kdigo:"KDIGO 2024 PP 3.3.1.1 — G1/G2 수치 없음" };
  return { type:"kdigo", ratio:0.8, label:"0.8g/kg (KDIGO 2024)", kdigo:"KDIGO 2024 Rec 3.3.1.1 (2C) — Kidney Int 2024;105(4S):S117" };
}
function getTargets(weight, ratio, physicianTarget) {
  return {
    protein: physicianTarget != null ? physicianTarget : (ratio != null ? Math.round(weight * ratio * 10) / 10 : null),
    phosphorus: 700,    // 한국영양학회 성인 남성 권장섭취량. 의사: 현재 제한 불필요.
    potassium: 3500,    // 한국영양학회 성인 남성 충분섭취량. 의사: 현재 제한 불필요.
    sodium: 2000,       // KDIGO 2024 Rec 3.3.2.1
    calories: Math.round(weight * 32),
  };
}

// ── API (공식 아티팩트 예시와 동일한 형태) ──
async function callApi(messages) {
  const response = await fetch("/api/chat", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ messages }),
  });
  const data = await response.json();
  if (data.error) throw new Error(data.error);
  const text = data.content[0].text;
  return JSON.parse(text.replace(/```json/g, "").replace(/```/g, "").trim());
}

// 음식 분석 (이름 or 이름+g수)
async function analyzeFood(query) {
  const prompt = "You are a Korean nutrition expert. Analyze the food: " + query + ". Return ONLY a JSON object (no markdown, no explanation) with these integer fields: name (Korean string), servingLabel (serving size string), calories (int), protein (int), phosphorus (int), potassium (int), sodium (int). Calculate for the exact quantity if specified.";
  return callApi([{ role: "user", content: prompt }]);
}

// 이미지 분석
async function analyzeImage(b64, mt, prompt) {
  return callApi([{
    role: "user",
    content: [
      { type: "image", source: { type: "base64", media_type: mt, data: b64 } },
      { type: "text", text: prompt }
    ]
  }]);
}

async function analyzeLabResult(b64, mt) {
  const p = "Extract kidney lab values from this medical document image. Return a JSON object with these keys (use null if not found): date, egfr, creatinine, bun, proteinuria, proteinuriaACR, serumPhosphorus, serumPotassium, serumSodium, hemoglobin, rawSummary. No markdown, JSON only.";
  return analyzeImage(b64, mt, p);
}
async function evaluateMed(name, dose, egfr) {
  const dStr = dose ? " " + dose : "";
  const eStr = egfr ? " (patient eGFR: " + egfr + ")" : "";
  const p = "You are a nephropharmacology expert. Evaluate kidney safety of " + name + dStr + eStr + " for a patient with a congenital solitary kidney and new-onset proteinuria. Base on KDIGO 2024. Return a JSON object with these string fields: drugName, drugClass, kidneyRisk (must be safe/caution/avoid/unknown), riskSummary (Korean, under 50 chars), riskDetail (Korean, under 150 chars), solitaryKidneyNote (Korean or null), eGFRNote (Korean or null), alternativeNote (Korean or null), guidelineRef, confidenceNote (Korean). No markdown, JSON only.";
  return callApi([{ role: "user", content: p }]);
}

function toBase64(file) { return new Promise((r,rj)=>{const rd=new FileReader();rd.onload=()=>r(rd.result.split(",")[1]);rd.onerror=rj;rd.readAsDataURL(file);}); }
function getTodayKey() { return new Date().toISOString().split("T")[0]; }
const STORAGE_KEY = "kidney-guard-v7";
const RISK_CFG = {
  safe:{ label:"신장 안전", color:"#22c55e", bg:"#052e16", border:"#166534", icon:"✅" },
  caution:{ label:"주의 필요", color:"#f59e0b", bg:"#1c1407", border:"#92400e", icon:"⚠️" },
  avoid:{ label:"복용 주의", color:"#ef4444", bg:"#1f0707", border:"#991b1b", icon:"🚫" },
  unknown:{ label:"평가 불가", color:"#64748b", bg:"#0f172a", border:"#334155", icon:"❓" },
};


// ── 라벨 입력 컴포넌트 (자체 상태 관리 — 부모 리렌더 없음) ──
// ── 양 조절 컴포넌트 (자체 state — 부모 리렌더 없이 입력 유지) ──
function MultiplierInput({ mult, setMult, pro }) {
  const [raw, setRaw] = useState(String(mult));

  function handlePreset(m) {
    setMult(m);
    setRaw(String(m));
  }

  function handleChange(v) {
    setRaw(v);
    const n = parseFloat(v);
    if (!isNaN(n) && n > 0) setMult(Math.round(n * 100) / 100);
  }

  return (
    <div style={{ marginBottom: 9 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 5, marginBottom: 6 }}>
        <span style={{ fontSize: 10, color: "#64748b" }}>양 조절</span>
        {[0.5, 1, 1.5, 2].map(m => (
          <button key={m} onClick={() => handlePreset(m)}
            style={{ border: "none", borderRadius: 6, padding: "5px 10px", fontSize: 10, fontWeight: 600, cursor: "pointer", background: mult === m ? "#3b82f6" : "#1e293b", color: mult === m ? "#fff" : "#64748b" }}>
            {m}배
          </button>
        ))}
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
        <span style={{ fontSize: 10, color: "#64748b", flexShrink: 0 }}>직접</span>
        <input
          type="text" inputMode="decimal"
          value={raw}
          onChange={e => handleChange(e.target.value)}
          style={{ width: 60, background: "#0a0f1e", border: "1px solid #1e3a5f", borderRadius: 7, color: "#f1f5f9", fontSize: 14, fontWeight: 700, padding: "6px 10px", outline: "none", textAlign: "center" }}
        />
        <span style={{ fontSize: 10, color: "#64748b" }}>배 → 단백질 <strong style={{ color: "#3b82f6" }}>{(pro * mult).toFixed(1)}g</strong></span>
      </div>
    </div>
  );
}


function LabelInput({ onConfirm, myFoods = [] }) {
  const [name, setName] = useState("");
  const [serving, setServing] = useState("");
  const [calories, setCalories] = useState("");
  const [protein, setProtein] = useState("");
  const [sodium, setSodium] = useState("");
  const [phosphorus, setPhosphorus] = useState("");
  const [potassium, setPotassium] = useState("");
  const [suggestions, setSuggestions] = useState([]);

  function handleName(val) {
    setName(val);
    const m = val.length > 0
      ? myFoods.filter(f => f.name.includes(val) || val.includes(f.name.slice(0,4))).slice(0,5)
      : [];
    setSuggestions(m);
  }

  function fillFrom(food) {
    setName(food.name);
    setServing(food.sl || "");
    setCalories(String(food.cal || 0));
    setProtein(String(food.pro || 0));
    setSodium(String(food.sod || 0));
    setPhosphorus(String(food.ph || 0));
    setPotassium(String(food.pot || 0));
    setSuggestions([]);
  }

  function fillExample(ex) {
    setName(ex.name); setServing(ex.sl);
    setCalories(ex.cal); setProtein(ex.pro);
    setSodium(ex.sod); setPhosphorus(ex.ph); setPotassium(ex.pot);
  }

  function handleConfirm() {
    onConfirm({
      name, servingLabel: serving,
      calories, protein, sodium, phosphorus, potassium,
    });
    setName(""); setServing(""); setCalories(""); setProtein("");
    setSodium(""); setPhosphorus(""); setPotassium("");
  }

  const ready = name.trim() && serving.trim();
  const inp = {
    background: "#0a0f1e",
    border: "1px solid #1e3a5f",
    borderRadius: 9,
    color: "#f1f5f9",
    fontSize: 16,
    padding: "13px 14px",
    outline: "none",
    width: "100%",
    boxSizing: "border-box",
  };
  const lbl = { fontSize: 11, color: "#64748b", fontWeight: 600, marginBottom: 5, display: "block" };

  return (
    <div>
      {/* 제품명 */}
      <div style={{ marginBottom: 10 }}>
        <span style={lbl}>제품명 *</span>
        <input style={inp} type="text" value={name}
          onChange={e => handleName(e.target.value)}
          placeholder="예: 할리스 스테비아 커피믹스" />
        {suggestions.length > 0 && (
          <div style={{ background:"#111827", borderRadius:8, border:"1px solid #1e3a5f", marginTop:4, overflow:"hidden" }}>
            {suggestions.map(f => (
              <button key={f.name} onClick={() => fillFrom(f)}
                style={{ width:"100%", background:"none", border:"none", borderBottom:"1px solid #1e293b", padding:"10px 13px", cursor:"pointer", textAlign:"left", display:"flex", justifyContent:"space-between" }}>
                <span style={{ fontSize:13, color:"#3b82f6", fontWeight:700 }}>✓ {f.name}</span>
                <span style={{ fontSize:10, color:"#475569" }}>내 DB · 탭해서 자동입력</span>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* 1회 제공량 */}
      <div style={{ marginBottom: 10 }}>
        <span style={lbl}>1회 제공량 *</span>
        <input style={inp} type="text" value={serving}
          onChange={e => setServing(e.target.value)}
          placeholder="예: 1포(9.5g)" />
      </div>

      {/* 숫자 필드 2열 */}
      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:8, marginBottom:12 }}>
        <div>
          <span style={lbl}>열량 (kcal)</span>
          <input style={inp} type="text" inputMode="decimal" value={calories}
            onChange={e => setCalories(e.target.value)} placeholder="예: 24" />
        </div>
        <div>
          <span style={lbl}>단백질 (g)</span>
          <input style={inp} type="text" inputMode="decimal" value={protein}
            onChange={e => setProtein(e.target.value)} placeholder="예: 0" />
        </div>
        <div>
          <span style={lbl}>나트륨 (mg)</span>
          <input style={inp} type="text" inputMode="decimal" value={sodium}
            onChange={e => setSodium(e.target.value)} placeholder="예: 15" />
        </div>
        <div>
          <span style={lbl}>인 P (mg)</span>
          <input style={inp} type="text" inputMode="decimal" value={phosphorus}
            onChange={e => setPhosphorus(e.target.value)} placeholder="예: 40" />
        </div>
        <div>
          <span style={lbl}>칼륨 K (mg)</span>
          <input style={inp} type="text" inputMode="decimal" value={potassium}
            onChange={e => setPotassium(e.target.value)} placeholder="예: 60" />
        </div>
      </div>

      {/* 예시 */}
      <div style={{ display:"flex", gap:5, marginBottom:12, flexWrap:"wrap" }}>
        <span style={{ fontSize:10, color:"#475569", alignSelf:"center" }}>예시:</span>
        {[
          { name:"커피믹스(1포)", sl:"1포(12g)", cal:"46", pro:"0", sod:"38", ph:"28", pot:"42" },
          { name:"삶은달걀",     sl:"1개(50g)", cal:"78", pro:"6", sod:"62", ph:"86", pot:"63" },
          { name:"흰쌀밥",       sl:"1공기(210g)", cal:"315", pro:"5", sod:"2", ph:"68", pot:"69" },
        ].map(ex => (
          <button key={ex.name} onClick={() => fillExample(ex)}
            style={{ background:"#1e293b", border:"1px solid #334155", borderRadius:6, padding:"5px 10px", fontSize:11, color:"#94a3b8", cursor:"pointer" }}>
            {ex.name.split("(")[0]}
          </button>
        ))}
      </div>

      <button onClick={handleConfirm} disabled={!ready}
        style={{ width:"100%", background:ready?"#3b82f6":"#1e293b", color:ready?"#fff":"#475569", border:"none", borderRadius:10, padding:"14px 0", fontSize:15, fontWeight:700, cursor:ready?"pointer":"not-allowed" }}>
        {ready ? "+ 오늘 식단에 추가" : "제품명과 1회 제공량을 먼저 입력하세요"}
      </button>
    </div>
  );
}


function MedDetailModal({med, onClose}) {
  const ev = med.eval;
  const rc = ev ? ({"safe":{label:"신장 안전",color:"#22c55e",bg:"#052e16",border:"#166534",icon:"✅"},"caution":{label:"주의 필요",color:"#f59e0b",bg:"#1c1407",border:"#92400e",icon:"⚠️"},"avoid":{label:"복용 주의",color:"#ef4444",bg:"#1f0707",border:"#991b1b",icon:"🚫"},"unknown":{label:"평가 불가",color:"#64748b",bg:"#0f172a",border:"#334155",icon:"❓"}})[ev.kidneyRisk ?? "unknown"] : null;
  return (
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:110}}>
      <div style={{background:"#111827",borderRadius:"18px 18px 0 0",padding:"20px 22px 36px",width:"100%",maxWidth:480,maxHeight:"85vh",overflowY:"auto"}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:13}}>
          <span style={{fontSize:14,fontWeight:800}}>{med.name}</span>
          <button onClick={onClose} style={{background:"#1e293b",border:"none",color:"#64748b",borderRadius:6,width:27,height:27,cursor:"pointer",fontSize:12}}>✕</button>
        </div>
        {rc&&ev&&(
          <div style={{background:rc.bg,border:`1px solid ${rc.border}`,borderRadius:10,padding:"12px 13px"}}>
            <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:8}}>
              <span style={{fontSize:20}}>{rc.icon}</span>
              <div>
                <div style={{fontSize:12,fontWeight:800,color:rc.color}}>{rc.label}</div>
                <div style={{fontSize:9,color:"#94a3b8"}}>{ev.drugClass}</div>
              </div>
            </div>
            <div style={{fontSize:11,fontWeight:600,color:"#f1f5f9",marginBottom:6}}>{ev.riskSummary}</div>
            <div style={{fontSize:10,color:"#94a3b8",lineHeight:1.8,marginBottom:7}}>{ev.riskDetail}</div>
            {ev.solitaryKidneyNote&&<div style={{background:"#1f0707",border:"1px solid #7f1d1d",borderRadius:7,padding:"7px 9px",fontSize:10,color:"#fca5a5",marginBottom:7,lineHeight:1.7}}>🫘 단신 주의: {ev.solitaryKidneyNote}</div>}
            {ev.alternativeNote&&<div style={{background:"#052e16",border:"1px solid #166534",borderRadius:7,padding:"7px 9px",fontSize:10,color:"#86efac",marginBottom:7,lineHeight:1.7}}>✅ 대안: {ev.alternativeNote}</div>}
            <div style={{fontSize:9,color:"#475569",marginBottom:3}}>📚 {ev.guidelineRef}</div>
            <div style={{fontSize:9,color:"#334155"}}>⚠️ {ev.confidenceNote}</div>
          </div>
        )}
      </div>
    </div>
  );
}

export default function App() {
  const [profile, setProfile] = useState({ weight:57, setupDone:false, physicianTarget:68, retestDate:null, manualStageG:"G3a", manualStageA:"A2" });
  const [setupDone, setSetupDone] = useState(false);
  const [wInput, setWInput] = useState("57");
  const [logs, setLogs] = useState({});
  const [labResults, setLabResults] = useState([{
    date: "2026-05-04",
    egfr: 53,
    creatinine: 1.57,
    bun: 24.3,
    proteinuria: "Trace",
    proteinuriaACR: 74,
    serumPhosphorus: 3.7,
    serumPotassium: 4.7,
    serumSodium: 137,
    hemoglobin: 14.8,
    rawSummary: "eGFR 53, Cr 1.57, BUN 24.3, ACR 74, 전해질 정상, 헤모글로빈 정상"
  }]);
  const [meds, setMeds] = useState({ prescription:[], temporary:[] });
  const [tab, setTab] = useState("today");
  const [query, setQuery] = useState("");
  const [searchResults, setSearchResults] = useState([]);
  const [picked, setPicked] = useState(null);
  const [mult, setMult] = useState(1);
  const [labScan, setLabScan] = useState(null);
  const [isLabScanning, setIsLabScanning] = useState(false);
  const [medTab, setMedTab] = useState("prescription");
  const [showAddMed, setShowAddMed] = useState(false);
  const [medForm, setMedForm] = useState({ name:"",dose:"",frequency:"",startDate:getTodayKey(),note:"" });
  const [isEval, setIsEval] = useState(false);
  const [medEval, setMedEval] = useState(null);
  const [showMedDetail, setShowMedDetail] = useState(null);
  const [showWEdit, setShowWEdit] = useState(false);
  const [wEdit, setWEdit] = useState("");
  const [showProEdit, setShowProEdit] = useState(false);
  const [proInput, setProInput] = useState("");
  const [retestInput, setRetestInput] = useState("");
  const [toast, setToast] = useState(null);
  const [inputMode, setInputMode] = useState("search"); // search | label
  const [isSearching, setIsSearching] = useState(false);
  const [manualForm, setManualForm] = useState({name:"",calories:"",protein:"",phosphorus:"",potassium:"",sodium:"",servingLabel:""});
  const [myFoods, setMyFoods] = useState([]); // 라벨 입력해서 저장한 내 식품 DB
  const labRef = useRef();

  useEffect(() => {
    const FIXED_LAB = {
      date:"2026-05-04", egfr:53, creatinine:1.57, bun:24.3,
      proteinuria:"Trace", proteinuriaACR:74,
      serumPhosphorus:3.7, serumPotassium:4.7, serumSodium:137, hemoglobin:14.8,
      rawSummary:"eGFR 53, Cr 1.57, BUN 24.3, ACR 74, 전해질 정상"
    };
    try {
      const d = JSON.parse(localStorage.getItem(STORAGE_KEY)||"{}");
      if (d.profile?.setupDone) {
        setProfile({ ...d.profile, physicianTarget:68, manualStageG:"G3a", manualStageA:"A2" });
        setSetupDone(true);
      }
      if (d.logs) setLogs(d.logs);
      const saved = (d.labResults||[]).filter(r => r.date !== FIXED_LAB.date);
      setLabResults([FIXED_LAB, ...saved].sort((a,b)=>a.date.localeCompare(b.date)));
      if (d.meds) setMeds(d.meds);
    } catch {
      setLabResults([FIXED_LAB]);
    }
    try {
      const mf = JSON.parse(localStorage.getItem("kidney-my-foods")||"[]");
      setMyFoods(mf);
    } catch {}
  }, []);

  function save(p,l,lr,m) {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify({profile:p??profile,logs:l??logs,labResults:lr??labResults,meds:m??meds})); } catch {}
  }
  function toast_(msg,type="info") { setToast({msg,type}); setTimeout(()=>setToast(null),3000); }

  const todayKey = getTodayKey();
  const todayLogs = logs[todayKey]||[];
  const latestLab = labResults.length>0 ? [...labResults].sort((a,b)=>(b.date||"").localeCompare(a.date||""))[0] : null;
  // 병기: 검사 결과 우선 → 수동 설정 순
  const STAGE_MAP = {
    "G1":{ g:"G1", label:"정상/고도", color:"#22c55e" },
    "G2":{ g:"G2", label:"경도 감소", color:"#86efac" },
    "G3a":{ g:"G3a", label:"경등도 감소", color:"#fde68a" },
    "G3b":{ g:"G3b", label:"중등도 감소", color:"#f59e0b" },
    "G4":{ g:"G4", label:"중증 감소", color:"#f97316" },
    "G5":{ g:"G5", label:"신부전", color:"#ef4444" },
  };
  const ASTAGE_MAP = {
    "A1":{ a:"A1", label:"정상~경도", color:"#22c55e" },
    "A2":{ a:"A2", label:"중등도", color:"#f59e0b" },
    "A3":{ a:"A3", label:"고도", color:"#ef4444" },
  };
  const gStage = latestLab ? getGFRStage(latestLab.egfr) : (profile.manualStageG ? STAGE_MAP[profile.manualStageG] : null);
  const aStage = latestLab ? getAlbuminuriaStage(latestLab.proteinuriaACR??latestLab.proteinuria) : (profile.manualStageA ? ASTAGE_MAP[profile.manualStageA] : null);
  const risk = getCKDRisk(gStage, aStage);
  const pg = getProteinGuidance(gStage);
  const targets = getTargets(profile.weight, pg.ratio, profile.physicianTarget);
  const consumed = {
    protein: Math.round(todayLogs.reduce((s,l)=>s+l.protein,0)*10)/10,
    phosphorus: todayLogs.reduce((s,l)=>s+l.phosphorus,0),
    potassium: todayLogs.reduce((s,l)=>s+l.potassium,0),
    sodium: todayLogs.reduce((s,l)=>s+l.sodium,0),
    calories: todayLogs.reduce((s,l)=>s+l.calories,0),
  };
  const pPct = targets.protein ? Math.min((consumed.protein/targets.protein)*100,100) : 0;
  const ringColor = !targets.protein?"#334155":pPct>=100?"#ef4444":pPct>=80?"#f59e0b":"#3b82f6";
  const daysToRetest = profile.retestDate ? Math.max(0,Math.ceil((new Date(profile.retestDate)-new Date())/86400000)) : null;
  const avoidMeds = [...meds.prescription,...meds.temporary].filter(m=>m.eval?.kidneyRisk==="avoid").length;

  async function handleSearch() {
    if (!query.trim()) return;
    setIsSearching(true); setPicked(null); setSearchResults([]);
    const q = query.trim();
    // 1순위: 내 식품 DB (라벨 입력 저장)
    const myMatches = myFoods.filter(f =>
      f.name.includes(q) || q.includes(f.name) ||
      f.name.toLowerCase().includes(q.toLowerCase())
    );
    // 2순위: 내장 DB
    const dbResults = searchFood(q);
    const combined = [
      ...myMatches.map(f=>({...f,myFood:true})),
      ...dbResults.filter(d => !myMatches.some(m=>m.name===d.name))
    ];
    if (combined.length > 0) {
      setSearchResults(combined);
      setIsSearching(false);
      return;
    }
    // 3순위: AI 분석
    try {
      const r = await analyzeFood(q);
      const food = { name:r.name, sl:r.servingLabel, cal:r.calories, pro:r.protein, ph:r.phosphorus, pot:r.potassium, sod:r.sodium, aiResult:true };
      setPicked(food); setMult(1);
    } catch(err) {
      toast_("AI 분석 실패 — 라벨 입력 탭을 이용해주세요", "warn");
      setInputMode("label");
    }
    setIsSearching(false);
  }

  function pickFood(food) {
    setPicked(food); setMult(1); setSearchResults([]); setQuery(food.name);
  }
  function addLog() {
    if (!picked) return;
    const m = mult;
    const warn = picked.ph*m > (targets.phosphorus||570)*0.25 || picked.sod*m > 800;
    const entry = { id:Date.now(), name:picked.name, sl:picked.sl, multiplier:m,
      calories:Math.round(picked.cal*m), protein:Math.round(picked.pro*m*10)/10,
      phosphorus:Math.round(picked.ph*m), potassium:Math.round(picked.pot*m), sodium:Math.round(picked.sod*m),
      kidneyWarning:warn, time:new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}) };
    const nl = {...logs,[todayKey]:[...todayLogs,entry]};
    setLogs(nl); save(profile,nl,labResults);
    setQuery(""); setPicked(null); setSearchResults([]);
    if (warn) toast_(`⚠️ 인 또는 나트륨 주의`,"warn"); else toast_(`${entry.name} 추가됨`,"success");
  }
  function removeLog(id) { const nl={...logs,[todayKey]:todayLogs.filter(l=>l.id!==id)}; setLogs(nl); save(profile,nl,labResults); }

  function addManual(formData) {
    const food = {
      name: formData.name.trim(),
      sl: formData.servingLabel,
      cal: parseInt(formData.calories)||0,
      pro: parseFloat(formData.protein)||0,
      ph: parseInt(formData.phosphorus)||0,
      pot: parseInt(formData.potassium)||0,
      sod: parseInt(formData.sodium)||0,
    };
    // 내 식품 DB 저장
    const updated = [food, ...myFoods.filter(f => f.name !== food.name)];
    setMyFoods(updated);
    try { localStorage.setItem("kidney-my-foods", JSON.stringify(updated)); } catch {}
    // 오늘 식단에 바로 추가
    const warn = food.ph > (targets.phosphorus||570)*0.25 || food.sod > 800;
    const entry = {
      id: Date.now(), name: food.name, servingLabel: food.sl, source:"라벨입력",
      multiplier: 1, calories: food.cal, protein: food.pro,
      phosphorus: food.ph, potassium: food.pot, sodium: food.sod,
      kidneyWarning: warn,
      warningReason: warn ? [food.ph>(targets.phosphorus||570)*0.25?"인 높음":null, food.sod>800?"나트륨 높음":null].filter(Boolean).join(", ") : null,
      time: new Date().toLocaleTimeString("ko-KR",{hour:"2-digit",minute:"2-digit"}),
    };
    const nl = {...logs, [todayKey]: [...todayLogs, entry]};
    setLogs(nl); save(profile, nl, labResults);
    setInputMode("search");
    if (warn) toast_(`⚠️ ${entry.warningReason} — ${food.name} 추가됨`, "warn");
    else toast_(`✅ ${food.name} 식단에 추가됨`, "success");
  }

  async function handleLabImage(e) {
    const file=e.target.files?.[0]; if(!file)return;
    setIsLabScanning(true); setLabScan(null);
    try { setLabScan(await analyzeLabResult(await toBase64(file),file.type||"image/jpeg")); }
    catch(err) { toast_("검사 결과 추출 실패: "+err.message.slice(0,60),"error"); }
    setIsLabScanning(false); e.target.value="";
  }
  function applyLab() {
    if(!labScan)return;
    const date=labScan.date||getTodayKey();
    const nr=[...labResults.filter(r=>r.date!==date),{...labScan,date}].sort((a,b)=>(a.date||"").localeCompare(b.date||""));
    setLabResults(nr); save(profile,logs,nr);
    toast_("📋 검사 결과 저장됨","success"); setLabScan(null);
  }

  async function runMedEval() {
    if(!medForm.name.trim()){toast_("약물명 입력 필요","error");return;}
    setIsEval(true); setMedEval(null);
    try { setMedEval(await evaluateMed(medForm.name,medForm.dose,latestLab?.egfr)); }
    catch(err) { toast_("평가 실패: "+err.message.slice(0,60),"error"); }
    setIsEval(false);
  }
  function saveMed() {
    if(!medForm.name.trim()){toast_("약물명 필요","error");return;}
    const entry={id:Date.now(),...medForm,addedAt:getTodayKey(),eval:medEval||null};
    const nm={...meds,[medTab]:[...meds[medTab],entry]};
    setMeds(nm); save(profile,logs,labResults,nm);
    setShowAddMed(false); setMedForm({name:"",dose:"",frequency:"",startDate:getTodayKey(),note:""}); setMedEval(null);
    toast_(`${entry.name} 추가됨`,"success");
  }
  function removeMed(cat,id) { const nm={...meds,[cat]:meds[cat].filter(m=>m.id!==id)}; setMeds(nm); save(profile,logs,labResults,nm); }

  function finishSetup() {
    const w=parseFloat(wInput); if(!w||w<30||w>200){toast_("30~200kg 사이로 입력해주세요","error");return;}
    const p={weight:w,setupDone:true,physicianTarget:null,retestDate:null};
    setProfile(p); setSetupDone(true); save(p,logs,labResults);
  }
  function applyWEdit() {
    const w=parseFloat(wEdit); if(!w||w<30||w>200){toast_("30~200kg 사이로 입력해주세요","error");return;}
    const p={...profile,weight:w}; setProfile(p); save(p,logs,labResults); setShowWEdit(false); toast_(`✅ ${w}kg 반영됨`,"success");
  }
  function applyProEdit() {
    const v=parseFloat(proInput); if(!v||v<10||v>200){toast_("유효한 값을 입력해주세요","error");return;}
    const p={...profile,physicianTarget:v}; setProfile(p); save(p,logs,labResults); setShowProEdit(false); toast_(`✅ ${v}g/일 설정됨`,"success");
  }
  function applyRetest() {
    if(!retestInput){toast_("날짜 선택해주세요","error");return;}
    const p={...profile,retestDate:retestInput}; setProfile(p); save(p,logs,labResults); toast_(`재검사일 ${retestInput} 저장됨`,"success"); setRetestInput("");
  }

  const egfrChart = labResults.filter(r=>r.egfr!=null).map(r=>({date:r.date?.slice(5),egfr:r.egfr}));
  const bunChart = labResults.filter(r=>r.bun!=null).map(r=>({date:r.date?.slice(5),bun:r.bun}));

  if (!setupDone) return (
    <div style={{background:"linear-gradient(160deg,#0a0f1e,#0f1f3d)",minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",fontFamily:"sans-serif"}}>
      <div style={{background:"#111827",borderRadius:20,padding:32,width:"90%",maxWidth:360,textAlign:"center",color:"#f1f5f9"}}>
        <div style={{fontSize:52,marginBottom:10}}>🫘</div>
        <h1 style={{fontSize:26,fontWeight:900,letterSpacing:3,marginBottom:6}}>KIDNEY<br/><span style={{color:"#3b82f6"}}>GUARD</span></h1>
        <p style={{color:"#64748b",fontSize:11,marginBottom:22,lineHeight:1.7}}>KDIGO 2024 · 단신 맞춤 · For Men<br/>한국 식품 영양 DB 내장</p>
        <div style={{display:"flex",alignItems:"center",justifyContent:"center",gap:12,marginBottom:18}}>
          <input style={S.big} type="number" value={wInput} onChange={e=>setWInput(e.target.value)} onKeyDown={e=>e.key==="Enter"&&finishSetup()} placeholder="57"/>
          <span style={{fontSize:18,color:"#64748b",fontWeight:600}}>kg</span>
        </div>
        <button style={{...S.btn,width:"100%"}} onClick={finishSetup}>시작하기 →</button>
      </div>
      {toast&&<Toast t={toast}/>}
    </div>
  );

  return (
    <div style={{background:"#0a0f1e",minHeight:"100vh",fontFamily:"'Apple SD Gothic Neo','Noto Sans KR',sans-serif",color:"#f1f5f9",maxWidth:480,margin:"0 auto"}}>
      {/* Header */}
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"16px 20px 0"}}>
        <div>
          <div style={{fontSize:17,fontWeight:900,letterSpacing:3,color:"#3b82f6"}}>KIDNEY GUARD</div>
          <div style={{display:"flex",alignItems:"center",gap:5,marginTop:3,flexWrap:"wrap"}}>
            <span style={{fontSize:9,color:"#64748b"}}>{new Date().toLocaleDateString("ko-KR",{month:"long",day:"numeric",weekday:"short"})}</span>
            {gStage&&<span style={{background:gStage.color+"22",border:`1px solid ${gStage.color}`,borderRadius:4,padding:"1px 5px",fontSize:8,fontWeight:700,color:gStage.color}}>{gStage.g}</span>}
            {aStage&&<span style={{background:aStage.color+"22",border:`1px solid ${aStage.color}`,borderRadius:4,padding:"1px 5px",fontSize:8,fontWeight:700,color:aStage.color}}>{aStage.a}</span>}
            {avoidMeds>0&&<span style={{background:"#3f1515",border:"1px solid #991b1b",borderRadius:4,padding:"1px 5px",fontSize:8,fontWeight:700,color:"#ef4444"}}>🚫 주의약 {avoidMeds}</span>}
          </div>
        </div>
        <button onClick={()=>{setWEdit(String(profile.weight));setShowWEdit(true);}} style={{background:"#111827",border:"1px solid #1e3a5f",borderRadius:9,padding:"6px 12px",cursor:"pointer",textAlign:"right"}}>
          <div style={{fontSize:9,color:"#64748b"}}>체중</div>
          <div style={{fontSize:16,fontWeight:800,color:"#3b82f6"}}>{profile.weight}kg</div>
        </button>
      </div>

      {/* Tabs */}
      <div style={{display:"flex",margin:"12px 20px 0",background:"#111827",borderRadius:11,padding:3}}>
        {[["today","오늘"],["med","💊약물"],["lab","검사"],["history","기록"],["info","가이드"]].map(([k,l])=>(
          <button key={k} onClick={()=>setTab(k)} style={{flex:1,padding:"7px 0",background:tab===k?"#1e3a5f":"none",border:"none",color:tab===k?"#3b82f6":"#64748b",fontSize:10,fontWeight:600,cursor:"pointer",borderRadius:7}}>{l}</button>
        ))}
      </div>

      <div style={{padding:"13px 20px 40px"}}>
        {/* ── 오늘 탭 ── */}
        {tab==="today"&&(<>
          {daysToRetest!=null&&(
            <div style={{background:daysToRetest<=3?"#1f0707":"#0f1f3d",border:`1px solid ${daysToRetest<=3?"#991b1b":"#1e3a5f"}`,borderRadius:10,padding:"9px 12px",marginBottom:11,display:"flex",alignItems:"center",justifyContent:"space-between"}}>
              <div>
                <div style={{fontSize:10,fontWeight:700,color:daysToRetest<=3?"#ef4444":"#3b82f6"}}>🗓 재검사 {profile.retestDate}</div>
                <div style={{fontSize:9,color:"#64748b",marginTop:2}}>{daysToRetest===0?"오늘 검사일입니다":daysToRetest===1?"내일 검사입니다":`D-${daysToRetest}`} · 결과 나오면 검사 탭에 업로드</div>
              </div>
            </div>
          )}
          {pg.type==="provisional"&&(
            <div style={{background:"#0f1f3d",border:"1px solid #1e3a5f",borderRadius:10,padding:"10px 12px",marginBottom:11}}>
              <div style={{fontSize:10,fontWeight:700,color:"#3b82f6",marginBottom:3}}>⏳ 예방적 임시 적용 중 — 재검사 결과 대기</div>
              <div style={{fontSize:10,color:"#64748b",lineHeight:1.7,marginBottom:6}}>
                단백뇨 첫 발생으로 <strong style={{color:"#94a3b8"}}>0.8g/kg 예방적 임시 적용</strong> 중입니다.<br/>
                ⚠️ G3-G5 권고값 참고치이며 G1/G2 공식 적용값이 아닙니다. 재검사 후 자동 변경됩니다.
              </div>
              <button onClick={()=>setTab("lab")} style={{background:"#1e3a5f",color:"#3b82f6",border:"none",borderRadius:6,padding:"5px 12px",fontSize:10,fontWeight:700,cursor:"pointer"}}>검사 결과 업로드 →</button>
            </div>
          )}

          {/* 단백질 링 */}
          <div style={{background:"#111827",borderRadius:14,padding:16,display:"flex",alignItems:"center",gap:12,marginBottom:11}}>
            <svg width="108" height="108" viewBox="0 0 130 130">
              <circle cx="65" cy="65" r="54" fill="none" stroke="#1e293b" strokeWidth="12"/>
              {targets.protein&&<circle cx="65" cy="65" r="54" fill="none" stroke={ringColor} strokeWidth="12" strokeDasharray={`${2*Math.PI*54}`} strokeDashoffset={`${2*Math.PI*54*(1-pPct/100)}`} strokeLinecap="round" transform="rotate(-90 65 65)" style={{transition:"stroke-dashoffset 0.6s"}}/>}
              <text x="65" y="52" textAnchor="middle" fill="#f1f5f9" fontSize="18" fontWeight="800">{consumed.protein.toFixed(1)}</text>
              <text x="65" y="67" textAnchor="middle" fill="#64748b" fontSize="9">{targets.protein?`/ ${targets.protein}g`:"목표 미설정"}</text>
              <text x="65" y="82" textAnchor="middle" fill={ringColor} fontSize="8" fontWeight="700">단백질</text>
            </svg>
            <div style={{flex:1}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:6}}>
                {(targets.protein
                  ? [{l:"목표",v:`${targets.protein}g`,c:"#3b82f6"},{l:"섭취",v:`${consumed.protein.toFixed(1)}g`,c:ringColor},{l:"남은양",v:`${Math.max(0,targets.protein-consumed.protein).toFixed(1)}g`,c:"#64748b"},{l:"달성률",v:`${Math.round(pPct)}%`,c:ringColor}]
                  : [{l:"섭취",v:`${consumed.protein.toFixed(1)}g`,c:"#94a3b8"},{l:"상한",v:`${Math.round(profile.weight*1.3*10)/10}g`,c:"#f59e0b"}]
                ).map(s=>(
                  <div key={s.l} style={{background:"#0a0f1e",borderRadius:7,padding:"6px 8px",textAlign:"center"}}>
                    <div style={{fontSize:13,fontWeight:800,color:s.c}}>{s.v}</div>
                    <div style={{fontSize:8,color:"#64748b",marginTop:1}}>{s.l}</div>
                  </div>
                ))}
              </div>
              <div style={{background:"#0a0f1e",borderRadius:6,padding:"4px 7px",fontSize:8,color:"#475569",lineHeight:1.5}}>
                {pg.type==="kdigo"?`📚 ${pg.kdigo}`:pg.type==="physician"?"📋 주치의 처방 기반":"⏳ 예방적 임시값 · 재검사 후 자동 갱신"}
              </div>
            </div>
          </div>

          {/* 영양소 게이지 */}
          <div style={{background:"#111827",borderRadius:12,padding:"11px 13px",marginBottom:12}}>
            <div style={{fontSize:9,fontWeight:700,color:"#64748b",letterSpacing:1,marginBottom:9}}>영양소 현황 · {profile.weight}kg 기준</div>
            {[{label:"인(P)",c:consumed.phosphorus,t:targets.phosphorus,unit:"mg",color:"#a78bfa",note:"제한없음"},{label:"칼륨(K)",c:consumed.potassium,t:targets.potassium,unit:"mg",color:"#f59e0b",note:"제한없음"},{label:"나트륨",c:consumed.sodium,t:targets.sodium,unit:"mg",color:"#f87171",note:"KDIGO"},{label:"칼로리",c:consumed.calories,t:targets.calories,unit:"kcal",color:"#34d399",note:"참고값"}].map(n=>{
              const pct=Math.min((n.c/n.t)*100,100);const over=n.c>n.t;
              return(<div key={n.label} style={{marginBottom:7}}>
                <div style={{display:"flex",justifyContent:"space-between",marginBottom:2}}>
                  <span style={{fontSize:10,color:"#94a3b8",fontWeight:600}}>{n.label} <span style={{fontSize:8,color:"#334155"}}>({n.note})</span></span>
                  <span style={{fontSize:10,fontWeight:700,color:over?"#ef4444":n.color}}>{n.c.toLocaleString()} <span style={{color:"#475569",fontWeight:400}}>/ {n.t.toLocaleString()}{n.unit}</span></span>
                </div>
                <div style={{height:4,background:"#1e293b",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:over?"#ef4444":n.color,borderRadius:2,transition:"width 0.5s"}}/></div>
                {over&&<div style={{fontSize:9,color:"#ef4444",marginTop:1}}>⚠️ 목표 초과</div>}
              </div>);
            })}
          </div>

          {/* 입력 모드 탭 */}
          <div style={{marginBottom:12}}>
            <div style={{display:"flex",gap:6,marginBottom:10}}>
              {[["search","🔍 음식 검색"],["label","📋 라벨 입력"]].map(([m,l])=>(
                <button key={m} onClick={()=>{setInputMode(m);setPicked(null);setQuery("");setSearchResults([]);}}
                  style={{flex:1,background:inputMode===m?"#1e3a5f":"#111827",border:`1px solid ${inputMode===m?"#3b82f6":"#1e3a5f"}`,borderRadius:9,padding:"10px 0",fontSize:12,fontWeight:700,color:inputMode===m?"#3b82f6":"#64748b",cursor:"pointer"}}>{l}</button>
              ))}
            </div>

            {/* AI 검색 (내장 DB 우선, 없으면 AI 분석) */}
            {inputMode==="search"&&(
              <div>
                <div style={{display:"flex",gap:7,marginBottom:7}}>
                  <input style={{flex:1,background:"#111827",border:"1px solid #1e3a5f",borderRadius:9,color:"#f1f5f9",fontSize:13,padding:"11px 13px",outline:"none"}}
                    value={query} onChange={e=>{setQuery(e.target.value);if(!e.target.value.trim()){setSearchResults([]);setPicked(null);}else{const r=searchFood(e.target.value);setSearchResults(r);}}}
                    onKeyDown={e=>e.key==="Enter"&&handleSearch()}
                    placeholder="음식명 입력 후 엔터 (예: 삼겹살 200g)"/>
                  <button onClick={handleSearch} disabled={isSearching||!query.trim()}
                    style={{background:isSearching?"#1e293b":"#3b82f6",color:isSearching?"#64748b":"#fff",border:"none",borderRadius:9,padding:"0 16px",fontSize:12,fontWeight:700,cursor:"pointer",minWidth:56}}>
                    {isSearching?"⏳":"분석"}
                  </button>
                </div>
                <div style={{fontSize:9,color:"#475569",marginBottom:8}}>
                  💡 내장 DB에 있으면 즉시 결과 · 없으면 AI가 분석 · 엔터 또는 분석 버튼 누르세요
                </div>
                {isSearching&&(
                  <div style={{textAlign:"center",padding:16,color:"#64748b",fontSize:12}}>🔬 AI 분석 중...</div>
                )}
                {searchResults.length>0&&!picked&&(
                  <div style={{background:"#111827",borderRadius:10,border:"1px solid #1e3a5f",marginBottom:8,overflow:"hidden"}}>
                    {searchResults.map(food=>(
                      <button key={food.name} onClick={()=>pickFood(food)}
                        style={{width:"100%",background:"none",border:"none",borderBottom:"1px solid #1e293b",padding:"10px 14px",cursor:"pointer",textAlign:"left",display:"flex",justifyContent:"space-between",alignItems:"center"}}>
                        <div>
                          <span style={{fontSize:13,fontWeight:600,color:"#f1f5f9"}}>{food.name}</span>
                          {food.myFood&&<span style={{fontSize:8,background:"#1e3a5f",color:"#3b82f6",borderRadius:4,padding:"1px 5px",marginLeft:5,fontWeight:700}}>내 DB</span>}
                          <span style={{display:"block",fontSize:10,color:"#475569",marginTop:1}}>{food.sl}</span>
                        </div>
                        <span style={{fontSize:11,color:"#3b82f6",fontWeight:700}}>단백 {food.pro}g</span>
                      </button>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* 라벨 보면서 입력 */}
            {inputMode==="label"&&(
              <LabelInput onConfirm={addManual} myFoods={myFoods}/>
            )}
            {/* 선택된 음식 카드 */}
            {picked&&(
              <div style={{background:"#111827",borderRadius:12,padding:13,border:"1px solid #1e3a5f",marginBottom:11}}>
                {(picked.ph*mult>(targets.phosphorus||570)*0.25||picked.sod*mult>800)&&
                  <div style={{background:"#3f1515",color:"#ef4444",borderRadius:6,padding:"6px 9px",fontSize:10,fontWeight:600,marginBottom:8}}>⚠️ {[picked.ph*mult>(targets.phosphorus||570)*0.25?"인 높음":null,picked.sod*mult>800?"나트륨 높음":null].filter(Boolean).join(", ")}</div>}
                <div style={{fontSize:15,fontWeight:800,marginBottom:1}}>{picked.name}</div>
                <div style={{color:"#64748b",fontSize:10,marginBottom:9}}>{picked.sl} {picked.aiResult?"· AI 분석값":picked.scanned?"· 라벨 스캔":"· 내장 DB (농촌진흥청)"}</div>
                <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:4,marginBottom:10}}>
                  {[{l:"단백질",v:(picked.pro*mult).toFixed(1),u:"g",c:"#3b82f6"},{l:"칼로리",v:Math.round(picked.cal*mult),u:"kcal",c:"#34d399"},{l:"인",v:Math.round(picked.ph*mult),u:"mg",c:"#a78bfa"},{l:"칼륨",v:Math.round(picked.pot*mult),u:"mg",c:"#f59e0b"},{l:"나트륨",v:Math.round(picked.sod*mult),u:"mg",c:"#f87171"}].map(n=>(
                    <div key={n.l} style={{background:"#0a0f1e",borderRadius:6,padding:"6px 2px",textAlign:"center"}}>
                      <span style={{display:"block",fontSize:7,color:"#475569",marginBottom:2}}>{n.l}</span>
                      <span style={{fontSize:10,fontWeight:700,color:n.c}}>{n.v}{n.u}</span>
                    </div>
                  ))}
                </div>
                {/* 양 조절 — 자체 state로 포커스 유지 */}
                <MultiplierInput mult={mult} setMult={setMult} pro={picked.pro}/>
                <button onClick={addLog} style={{width:"100%",background:"#1e3a5f",color:"#3b82f6",border:"none",borderRadius:8,padding:"10px 0",fontSize:13,fontWeight:700,cursor:"pointer"}}>+ 식단에 추가</button>
              </div>
            )}
          </div>

          {todayLogs.length>0&&(
            <div>
              <div style={{fontSize:9,fontWeight:700,color:"#64748b",letterSpacing:1,marginBottom:7,textTransform:"uppercase"}}>오늘 먹은 것</div>
              {[...todayLogs].reverse().map(log=>(
                <div key={log.id} style={{background:"#111827",borderRadius:10,padding:"10px 12px",marginBottom:6,borderLeft:`3px solid ${log.kidneyWarning?"#ef4444":"#1e3a5f"}`}}>
                  <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                    <div><span style={{fontWeight:700,fontSize:12}}>{log.name}</span>{log.kidneyWarning&&<span style={{fontSize:9}}> ⚠️</span>}<div style={{fontSize:9,color:"#475569",marginTop:1}}>{log.time} · {log.multiplier}배</div></div>
                    <div style={{display:"flex",alignItems:"center",gap:6}}><span style={{color:"#3b82f6",fontWeight:800,fontSize:15}}>{log.protein}g</span><button onClick={()=>removeLog(log.id)} style={{background:"#1e293b",border:"none",color:"#ef4444",borderRadius:4,width:20,height:20,cursor:"pointer",fontSize:9}}>✕</button></div>
                  </div>
                  <div style={{display:"flex",gap:8,marginTop:4,flexWrap:"wrap"}}>{[["인",log.phosphorus,"mg"],["칼륨",log.potassium,"mg"],["나트륨",log.sodium,"mg"],["열량",log.calories,"kcal"]].map(([l,v,u])=><span key={l} style={{fontSize:9,color:"#475569"}}>{l} {v}{u}</span>)}</div>
                </div>
              ))}
            </div>
          )}
        </>)}

        {/* ── 약물 탭 ── */}
        {tab==="med"&&(
          <div>
            <div style={{background:"#1c1a0f",border:"1px solid #78350f",borderRadius:10,padding:"10px 12px",marginBottom:13}}>
              <div style={{fontSize:10,fontWeight:700,color:"#f59e0b",marginBottom:4}}>⚕️ 약물 평가 한계</div>
              <div style={{fontSize:10,color:"#a16207",lineHeight:1.8}}>KDIGO 2024 기반 참고 정보입니다. <strong style={{color:"#fbbf24"}}>처방 변경은 반드시 주치의와 상의하세요.</strong></div>
            </div>
            <div style={{display:"flex",gap:7,marginBottom:13}}>
              {[["prescription","💊 상시 처방약"],["temporary","🩹 일시 복용약"]].map(([k,l])=>(
                <button key={k} onClick={()=>setMedTab(k)} style={{flex:1,background:medTab===k?"#1e3a5f":"#111827",border:`1px solid ${medTab===k?"#3b82f6":"#1e3a5f"}`,borderRadius:9,padding:"9px 0",fontSize:11,fontWeight:700,color:medTab===k?"#3b82f6":"#64748b",cursor:"pointer"}}>{l}</button>
              ))}
            </div>
            <div style={{background:"#111827",borderRadius:9,padding:"8px 11px",marginBottom:11,fontSize:10,color:"#64748b",lineHeight:1.7}}>
              {medTab==="prescription"?"📋 신장 등 이유로 의사가 장기 처방한 약. 임의 중단 금지.":"🩹 진통제·감기약 등 단기 복용. 단신 환자 NSAIDs 계열 특히 주의."}
            </div>
            {meds[medTab].length===0&&<div style={{textAlign:"center",color:"#334155",padding:"20px 0",fontSize:11}}>등록된 약물이 없습니다</div>}
            {meds[medTab].map(med=>{
              const rc=med.eval?.kidneyRisk?RISK_CFG[med.eval.kidneyRisk]:null;
              return(<div key={med.id} style={{background:"#111827",borderRadius:11,padding:"11px 13px",marginBottom:7,borderLeft:`3px solid ${rc?.color??"#334155"}`}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div style={{flex:1}}>
                    <div style={{display:"flex",alignItems:"center",gap:6,marginBottom:2}}>
                      <span style={{fontWeight:700,fontSize:13}}>{med.name}</span>
                      {rc&&<span style={{background:rc.bg,border:`1px solid ${rc.border}`,borderRadius:4,padding:"1px 5px",fontSize:8,fontWeight:700,color:rc.color}}>{rc.icon} {rc.label}</span>}
                    </div>
                    <div style={{fontSize:9,color:"#64748b"}}>{med.dose&&<span>{med.dose}</span>}{med.frequency&&<span> · {med.frequency}</span>}</div>
                    {med.eval?.riskSummary&&<div style={{fontSize:9,color:"#94a3b8",marginTop:3}}>{med.eval.riskSummary}</div>}
                  </div>
                  <div style={{display:"flex",gap:4,marginLeft:7}}>
                    {med.eval&&<button onClick={()=>setShowMedDetail(med)} style={{background:"#1e293b",border:"none",color:"#3b82f6",borderRadius:4,padding:"3px 7px",fontSize:8,cursor:"pointer"}}>상세</button>}
                    <button onClick={()=>removeMed(medTab,med.id)} style={{background:"#1e293b",border:"none",color:"#ef4444",borderRadius:4,width:20,height:20,cursor:"pointer",fontSize:8}}>✕</button>
                  </div>
                </div>
              </div>);
            })}
            <button onClick={()=>{setShowAddMed(true);setMedEval(null);setMedForm({name:"",dose:"",frequency:"",startDate:getTodayKey(),note:""});}} style={{width:"100%",background:"#111827",border:"2px dashed #1e3a5f",borderRadius:10,padding:"13px 0",fontSize:12,fontWeight:700,color:"#3b82f6",cursor:"pointer",marginTop:5}}>
              + {medTab==="prescription"?"처방약 추가":"일시 복용약 추가"}
            </button>
            {medTab==="temporary"&&(
              <div style={{background:"#1f0707",border:"1px solid #991b1b",borderRadius:10,padding:"10px 12px",marginTop:11}}>
                <div style={{fontSize:10,fontWeight:700,color:"#ef4444",marginBottom:3}}>🚫 단신 환자 (KDIGO 2024 §3.8)</div>
                <div style={{fontSize:10,color:"#dc2626",lineHeight:1.8}}>이부프로펜·나프록센·디클로페낙 등 NSAIDs → 급성 신손상 위험 높음.<br/><strong style={{color:"#fca5a5"}}>통증 시 아세트아미노펜(타이레놀) 1차 선택.</strong></div>
              </div>
            )}
          </div>
        )}

        {/* ── 검사 탭 ── */}
        {tab==="lab"&&(
          <div>
            <div style={{background:"#1c1a0f",border:"1px solid #78350f",borderRadius:10,padding:"10px 12px",marginBottom:13}}>
              <div style={{fontSize:10,fontWeight:700,color:"#f59e0b",marginBottom:4}}>⚕️ 한계 안내</div>
              <div style={{fontSize:10,color:"#a16207",lineHeight:1.8}}>기준: KDIGO 2024 CKD. 단신 + 단백뇨는 eGFR 정상이어도 개별 임상 판단 필수. <strong style={{color:"#fbbf24"}}>주치의 확인 필수.</strong></div>
            </div>
            {/* 재검사일 */}
            <div style={{background:"#111827",borderRadius:10,padding:"11px 13px",marginBottom:13}}>
              <div style={{fontSize:11,fontWeight:700,marginBottom:8}}>🗓 재검사일 설정</div>
              <div style={{display:"flex",gap:7,alignItems:"center"}}>
                <input type="date" value={retestInput} onChange={e=>setRetestInput(e.target.value)} style={{flex:1,background:"#0a0f1e",border:"1px solid #1e3a5f",borderRadius:8,color:"#f1f5f9",fontSize:12,padding:"8px 10px",outline:"none"}}/>
                <button onClick={applyRetest} style={{background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"8px 14px",fontSize:12,fontWeight:700,cursor:"pointer"}}>저장</button>
              </div>
              {profile.retestDate&&<div style={{fontSize:10,color:"#64748b",marginTop:6}}>현재: {profile.retestDate} {daysToRetest!=null?`(D-${daysToRetest})`:""}</div>}
            </div>
            {/* 검사 업로드 */}
            <input ref={labRef} type="file" accept="image/*" style={{display:"none"}} onChange={handleLabImage}/>
            <button onClick={()=>labRef.current?.click()} disabled={isLabScanning} style={{width:"100%",background:"#111827",border:"2px dashed #1e3a5f",borderRadius:12,padding:"20px 14px",display:"flex",flexDirection:"column",alignItems:"center",gap:7,cursor:"pointer",marginBottom:13}}>
              {isLabScanning?<><span style={{fontSize:26}}>⏳</span><span style={{fontSize:12,color:"#94a3b8",fontWeight:700}}>분석 중...</span></>:<><span style={{fontSize:30}}>🧪</span><span style={{fontSize:14,fontWeight:700}}>신장 검사 결과 업로드</span><span style={{fontSize:10,color:"#64748b",textAlign:"center",lineHeight:1.6}}>혈액·소변 결과지 → eGFR, 단백뇨, BUN 자동 추출</span></>}
            </button>
            {labScan&&(
              <div style={{background:"#111827",borderRadius:12,padding:14,marginBottom:13,border:"1px solid #1e3a5f"}}>
                <div style={{fontSize:12,fontWeight:700,marginBottom:7}}>📋 추출 결과</div>
                <div style={{fontSize:9,color:"#64748b",background:"#0a0f1e",borderRadius:7,padding:"6px 9px",marginBottom:9,lineHeight:1.6}}>⚠️ OCR 오류 가능 — 실제 검사지와 대조 후 저장.</div>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:6,marginBottom:11}}>
                  {[{l:"eGFR",v:labScan.egfr,u:"mL/min"},{l:"크레아티닌",v:labScan.creatinine,u:"mg/dL"},{l:"BUN",v:labScan.bun,u:"mg/dL"},{l:"단백뇨",v:labScan.proteinuria,u:""},{l:"혈청 인",v:labScan.serumPhosphorus,u:"mg/dL"},{l:"혈청 칼륨",v:labScan.serumPotassium,u:"mEq/L"}].map(n=>(
                    <div key={n.l} style={{background:"#0a0f1e",borderRadius:7,padding:"7px 9px"}}>
                      <div style={{fontSize:8,color:"#475569",marginBottom:2}}>{n.l}</div>
                      <div style={{fontSize:12,fontWeight:700,color:n.v!=null?"#f1f5f9":"#334155"}}>{n.v!=null?`${n.v}${n.u}`:"—"}</div>
                    </div>
                  ))}
                </div>
                {(()=>{const gs=getGFRStage(labScan.egfr);const as_=getAlbuminuriaStage(labScan.proteinuriaACR??labScan.proteinuria);const r=getCKDRisk(gs,as_);const p=getProteinGuidance(gs);return(
                  <div style={{background:r.riskColor+"18",border:`1px solid ${r.riskColor}`,borderRadius:9,padding:"9px 11px",marginBottom:11}}>
                    <div style={{fontSize:11,fontWeight:700,color:r.riskColor,marginBottom:4}}>KDIGO 2024 → {gs?`${gs.g}`:"eGFR 없음"} {as_?`/ ${as_.a}`:""} = {r.riskLabel}</div>
                    <div style={{fontSize:10,color:"#94a3b8",marginBottom:4}}>단백질: <strong>{p.label}</strong>{p.ratio?` → ${profile.weight}kg = ${Math.round(profile.weight*p.ratio*10)/10}g/일`:""}</div>
                    <div style={{fontSize:9,color:"#64748b",lineHeight:1.6}}>⚠️ 단신 + 단백뇨 → 24시간 소변 단백 또는 ACR 정량 권장. 주치의 확인 필수.</div>
                  </div>
                );})()}
                <button onClick={applyLab} style={{width:"100%",background:"#3b82f6",color:"#fff",border:"none",borderRadius:8,padding:"11px 0",fontSize:13,fontWeight:700,cursor:"pointer"}}>✅ 저장 & 목표 업데이트</button>
                <button onClick={()=>setLabScan(null)} style={{width:"100%",background:"none",color:"#64748b",border:"none",padding:"8px 0",fontSize:11,cursor:"pointer"}}>취소</button>
              </div>
            )}
            {egfrChart.length>0&&(
              <div style={{background:"#111827",borderRadius:12,padding:"12px 13px",marginBottom:11}}>
                <div style={{fontSize:10,fontWeight:700,color:"#94a3b8",marginBottom:9}}>📈 eGFR 추이</div>
                <ResponsiveContainer width="100%" height={130}>
                  <LineChart data={egfrChart}>
                    <XAxis dataKey="date" tick={{fontSize:8,fill:"#475569"}} axisLine={false} tickLine={false}/>
                    <YAxis domain={[0,120]} tick={{fontSize:8,fill:"#475569"}} axisLine={false} tickLine={false} width={26}/>
                    <Tooltip contentStyle={{background:"#1e293b",border:"none",borderRadius:7,fontSize:10}}/>
                    <ReferenceLine y={60} stroke="#f59e0b" strokeDasharray="3 3"/>
                    <ReferenceLine y={30} stroke="#ef4444" strokeDasharray="3 3"/>
                    <Line type="monotone" dataKey="egfr" stroke="#3b82f6" strokeWidth={2} dot={{fill:"#3b82f6",r:3}} name="eGFR"/>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            {bunChart.length>0&&(
              <div style={{background:"#111827",borderRadius:12,padding:"12px 13px",marginBottom:11}}>
                <div style={{fontSize:10,fontWeight:700,color:"#94a3b8",marginBottom:9}}>📈 BUN 추이</div>
                <ResponsiveContainer width="100%" height={110}>
                  <LineChart data={bunChart}>
                    <XAxis dataKey="date" tick={{fontSize:8,fill:"#475569"}} axisLine={false} tickLine={false}/>
                    <YAxis tick={{fontSize:8,fill:"#475569"}} axisLine={false} tickLine={false} width={26}/>
                    <Tooltip contentStyle={{background:"#1e293b",border:"none",borderRadius:7,fontSize:10}}/>
                    <ReferenceLine y={20} stroke="#f59e0b" strokeDasharray="3 3"/>
                    <Line type="monotone" dataKey="bun" stroke="#a78bfa" strokeWidth={2} dot={{fill:"#a78bfa",r:3}} name="BUN"/>
                  </LineChart>
                </ResponsiveContainer>
              </div>
            )}
            {labResults.length>0&&(
              <div>
                <div style={{fontSize:9,fontWeight:700,color:"#64748b",letterSpacing:1,marginBottom:7,textTransform:"uppercase"}}>검사 기록</div>
                {[...labResults].sort((a,b)=>(b.date||"").localeCompare(a.date||"")).map(r=>{
                  const gs=getGFRStage(r.egfr);const as_=getAlbuminuriaStage(r.proteinuriaACR??r.proteinuria);const rk=getCKDRisk(gs,as_);
                  return(<div key={r.date} style={{background:"#111827",borderRadius:10,padding:"10px 12px",marginBottom:6,borderLeft:`3px solid ${rk.riskColor}`}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:4}}>
                      <span style={{fontSize:11,fontWeight:700}}>{r.date}</span>
                      <div style={{display:"flex",gap:4,alignItems:"center"}}>
                        {gs&&<span style={{fontSize:8,fontWeight:700,color:gs.color,background:gs.color+"22",borderRadius:3,padding:"1px 5px"}}>{gs.g}</span>}
                        {as_&&<span style={{fontSize:8,fontWeight:700,color:as_.color,background:as_.color+"22",borderRadius:3,padding:"1px 5px"}}>{as_.a}</span>}
                        <button onClick={()=>{const nl=labResults.filter(x=>x.date!==r.date);setLabResults(nl);save(profile,logs,nl);}} style={{background:"#1e293b",border:"none",color:"#ef4444",borderRadius:3,width:18,height:18,cursor:"pointer",fontSize:8}}>✕</button>
                      </div>
                    </div>
                    <div style={{display:"flex",gap:9,flexWrap:"wrap"}}>
                      {r.egfr!=null&&<span style={{fontSize:9,color:"#64748b"}}>eGFR <strong style={{color:"#3b82f6"}}>{r.egfr}</strong></span>}
                      {r.creatinine!=null&&<span style={{fontSize:9,color:"#64748b"}}>Cr <strong style={{color:"#94a3b8"}}>{r.creatinine}</strong></span>}
                      {r.bun!=null&&<span style={{fontSize:9,color:"#64748b"}}>BUN <strong style={{color:"#a78bfa"}}>{r.bun}</strong></span>}
                      {r.proteinuria&&<span style={{fontSize:9,color:"#64748b"}}>단백뇨 <strong style={{color:"#f59e0b"}}>{r.proteinuria}</strong></span>}
                    </div>
                  </div>);
                })}
              </div>
            )}
            {labResults.length===0&&!labScan&&<div style={{textAlign:"center",color:"#334155",padding:26,fontSize:11}}>검사 기록 없음</div>}
          </div>
        )}

        {/* ── 기록 탭 ── */}
        {tab==="history"&&(
          <div>
            <div style={{fontSize:9,fontWeight:700,color:"#64748b",letterSpacing:1,marginBottom:7,textTransform:"uppercase"}}>식단 기록</div>
            {Object.entries(logs).sort((a,b)=>b[0].localeCompare(a[0])).map(([date,entries])=>{
              const total=entries.reduce((s,l)=>s+l.protein,0);const pct=targets.protein?Math.min((total/targets.protein)*100,100):0;
              return(<div key={date} style={{background:"#111827",borderRadius:10,padding:"11px 13px",marginBottom:6}}>
                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:6}}>
                  <span style={{fontSize:10,fontWeight:700,color:"#94a3b8",minWidth:68}}>{new Date(date).toLocaleDateString("ko-KR",{month:"short",day:"numeric",weekday:"short"})}</span>
                  <div style={{flex:1,height:4,background:"#1e293b",borderRadius:2,overflow:"hidden"}}><div style={{height:"100%",width:`${pct}%`,background:pct>=100?"#ef4444":pct>=80?"#f59e0b":"#3b82f6",borderRadius:2}}/></div>
                  <span style={{color:"#94a3b8",fontSize:10,fontWeight:700,minWidth:42,textAlign:"right"}}>{total.toFixed(1)}g</span>
                </div>
                <div style={{display:"flex",flexWrap:"wrap",gap:3}}>{entries.map(e=><span key={e.id} style={{background:"#1e293b",borderRadius:4,padding:"2px 6px",fontSize:9,color:"#64748b"}}>{e.name} {e.protein}g{e.kidneyWarning?" ⚠️":""}</span>)}</div>
              </div>);
            })}
            {Object.keys(logs).length===0&&<div style={{textAlign:"center",color:"#334155",padding:30,fontSize:11}}>아직 기록이 없습니다</div>}
          </div>
        )}

        {/* ── 가이드 탭 ── */}
        {tab==="info"&&(
          <div>
            <div style={{background:"#111827",borderRadius:12,padding:"12px 14px",marginBottom:13,border:"1px solid #1e3a5f"}}>
              <div style={{fontSize:10,fontWeight:700,color:"#3b82f6",marginBottom:7}}>📊 현재 목표 · {profile.weight}kg</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:7,marginBottom:9}}>
                <div style={{background:"#0a0f1e",borderRadius:8,padding:"9px 10px"}}>
                  <div style={{fontSize:9,color:"#475569",marginBottom:2}}>단백질/일</div>
                  <div style={{fontSize:14,fontWeight:800,color:"#3b82f6"}}>{targets.protein?`${targets.protein}g`:"미설정"}</div>
                  <div style={{fontSize:8,color:"#334155",marginTop:3}}>{pg.kdigo.slice(0,40)}</div>
                </div>
                <div style={{background:"#0a0f1e",borderRadius:8,padding:"9px 10px"}}>
                  <div style={{fontSize:9,color:"#475569",marginBottom:2}}>단백질 1.3g/kg 상한</div>
                  <div style={{fontSize:14,fontWeight:800,color:"#f87171"}}>{Math.round(profile.weight*1.3*10)/10}g</div>
                  <div style={{fontSize:8,color:"#334155",marginTop:3}}>KDIGO 2024 PP 3.3.1.1</div>
                </div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:6,marginBottom:9}}>
                {[["나트륨",`${targets.sodium}mg`,"#f87171","KDIGO 2024 Rec 3.3.2.1"],["인(P)",`${targets.phosphorus}mg`,"#a78bfa","참고값(10mg/kg)"],["칼로리",`${targets.calories}kcal`,"#34d399","참고값(32kcal/kg)"]].map(([l,v,c,src])=>(
                  <div key={l} style={{background:"#0a0f1e",borderRadius:7,padding:"8px 5px",textAlign:"center"}}>
                    <div style={{fontSize:8,color:"#475569",marginBottom:2}}>{l}/일</div>
                    <div style={{fontSize:11,fontWeight:700,color:c}}>{v}</div>
                    <div style={{fontSize:7,color:"#334155",marginTop:2}}>{src}</div>
                  </div>
                ))}
              </div>
              <button onClick={()=>{setProInput(profile.physicianTarget?String(profile.physicianTarget):"");setShowProEdit(true);}} style={{width:"100%",background:"#1e3a5f",color:"#3b82f6",border:"none",borderRadius:7,padding:"9px 0",fontSize:11,fontWeight:700,cursor:"pointer"}}>
                ✏️ 주치의 처방 목표 {profile.physicianTarget?`(${profile.physicianTarget}g) 수정`:"입력"}
              </button>

              {/* 병기 직접 설정 */}
              <div style={{marginTop:10}}>
                <div style={{fontSize:10,color:"#64748b",marginBottom:7,fontWeight:600}}>
                  CKD 병기 직접 설정 {!latestLab&&"(검사 결과 없을 때)"}
                  {latestLab&&<span style={{color:"#475569",fontWeight:400}}> · 검사 결과 우선 적용 중</span>}
                </div>
                <div style={{display:"flex",gap:5,marginBottom:6,flexWrap:"wrap"}}>
                  {["G1","G2","G3a","G3b","G4","G5"].map(g=>(
                    <button key={g} onClick={()=>{const p={...profile,manualStageG:g};setProfile(p);save(p,logs,labResults);toast_(`CKD ${g} 설정됨`,"success");}}
                      style={{background:profile.manualStageG===g&&!latestLab?"#1e3a5f":"#1e293b",border:`1px solid ${profile.manualStageG===g&&!latestLab?"#3b82f6":"#334155"}`,borderRadius:7,padding:"6px 12px",fontSize:11,fontWeight:700,color:profile.manualStageG===g&&!latestLab?"#3b82f6":"#64748b",cursor:"pointer"}}>
                      {g}
                    </button>
                  ))}
                </div>
                <div style={{display:"flex",gap:5,flexWrap:"wrap"}}>
                  {["A1","A2","A3"].map(a=>(
                    <button key={a} onClick={()=>{const p={...profile,manualStageA:a};setProfile(p);save(p,logs,labResults);toast_(`단백뇨 ${a} 설정됨`,"success");}}
                      style={{background:profile.manualStageA===a&&!latestLab?"#1e3a5f":"#1e293b",border:`1px solid ${profile.manualStageA===a&&!latestLab?"#3b82f6":"#334155"}`,borderRadius:7,padding:"6px 12px",fontSize:11,fontWeight:700,color:profile.manualStageA===a&&!latestLab?"#3b82f6":"#64748b",cursor:"pointer"}}>
                      {a}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div style={{background:"#1c1a0f",border:"1px solid #78350f",borderRadius:10,padding:"10px 12px",marginBottom:13}}>
              <div style={{fontSize:10,fontWeight:700,color:"#f59e0b",marginBottom:4}}>⚕️ 앱 한계 및 근거</div>
              <div style={{fontSize:10,color:"#a16207",lineHeight:1.8}}>
                • 단백질(G3-G5): KDIGO 2024 Rec 3.3.1.1 (2C) — 약한 권고<br/>
                • 단백질(G1/G2): KDIGO에 수치 없음. 1.3g/kg 초과 금지만 존재<br/>
                • 식품 DB: 농촌진흥청 국가표준식품성분표 기준<br/>
                • <strong style={{color:"#fbbf24"}}>치료·목표 결정은 신장내과 주치의와 확인 필수</strong>
              </div>
            </div>
            {[{icon:"🥩",title:"단백질",body:`${targets.protein?targets.protein+"g/일":"-"} (KDIGO 2024 Rec 3.3.1.1). G3-G5: 0.8g/kg 권고. 1.3g/kg 초과 금지.`},{icon:"🧂",title:"나트륨",body:"2,000mg/일 이하 (KDIGO 2024 Rec 3.3.2.1). 국물·라면·가공식품 주의."},{icon:"⚡",title:"인(P)",body:`${targets.phosphorus}mg/일 참고. 유제품·가공식품 인산염 흡수율 높음.`},{icon:"🍌",title:"칼륨(K)",body:"KDIGO 2024: 과일·채소 자체는 제한 말 것. 가공식품 고흡수성 칼륨 우선 제한."},{icon:"🚫",title:"NSAIDs 금지",body:"이부프로펜·나프록센 등. 단신 급성 신손상 위험 높음. (KDIGO 2024 §3.8)"},{icon:"🔬",title:"단백뇨 모니터링",body:"BUN 정상이어도 단백뇨 지속 → ACR 또는 24시간 소변 단백 정량 권장."}].map(c=>(
              <div key={c.title} style={{background:"#111827",borderRadius:10,padding:"11px 13px",marginBottom:6,display:"flex",gap:11,alignItems:"flex-start"}}>
                <div style={{fontSize:18,flexShrink:0}}>{c.icon}</div>
                <div><div style={{fontWeight:700,fontSize:11,color:"#f1f5f9",marginBottom:2}}>{c.title}</div><div style={{color:"#64748b",fontSize:10,lineHeight:1.7}}>{c.body}</div></div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* 약물 추가 모달 */}
      {showAddMed&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.8)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:100}}>
          <div style={{background:"#111827",borderRadius:"18px 18px 0 0",padding:"20px 22px 36px",width:"100%",maxWidth:480,maxHeight:"90vh",overflowY:"auto"}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:16}}>
              <span style={{fontSize:14,fontWeight:800}}>{medTab==="prescription"?"💊 처방약 추가":"🩹 일시 복용약 추가"}</span>
              <button onClick={()=>{setShowAddMed(false);setMedEval(null);}} style={{background:"#1e293b",border:"none",color:"#64748b",borderRadius:6,width:27,height:27,cursor:"pointer",fontSize:12}}>✕</button>
            </div>
            {[{label:"약물명 *",key:"name",ph:"예: 이부프로펜, 타이레놀, 암로디핀"},{label:"용량",key:"dose",ph:"예: 500mg, 1정"},{label:medTab==="prescription"?"복용 빈도":"복용 날짜",key:medTab==="prescription"?"frequency":"startDate",ph:medTab==="prescription"?"예: 하루 2회":getTodayKey()},{label:"메모",key:"note",ph:"복용 이유 등"}].map(f=>(
              <div key={f.key} style={{marginBottom:10}}>
                <div style={{fontSize:9,color:"#64748b",marginBottom:3,fontWeight:600}}>{f.label}</div>
                <input style={{width:"100%",background:"#0a0f1e",border:"1px solid #1e3a5f",borderRadius:7,color:"#f1f5f9",fontSize:12,padding:"8px 11px",outline:"none",boxSizing:"border-box"}} value={medForm[f.key]} onChange={e=>setMedForm(p=>({...p,[f.key]:e.target.value}))} placeholder={f.ph}/>
              </div>
            ))}
            <button onClick={runMedEval} disabled={isEval||!medForm.name.trim()} style={{width:"100%",background:isEval?"#1e293b":"#1e3a5f",color:isEval?"#64748b":"#3b82f6",border:"1px solid #1e3a5f",borderRadius:8,padding:"10px 0",fontSize:12,fontWeight:700,cursor:"pointer",marginBottom:11}}>
              {isEval?"⏳ 신장 영향 평가 중...":"🔬 신장 영향 평가 (KDIGO 2024 기반)"}
            </button>
            {medEval&&(()=>{const rc=RISK_CFG[medEval.kidneyRisk??"unknown"];return(
              <div style={{background:rc.bg,border:`1px solid ${rc.border}`,borderRadius:10,padding:"11px 13px",marginBottom:12}}>
                <div style={{display:"flex",alignItems:"center",gap:7,marginBottom:7}}><span style={{fontSize:18}}>{rc.icon}</span><div><div style={{fontSize:11,fontWeight:800,color:rc.color}}>{rc.label}</div><div style={{fontSize:9,color:"#94a3b8"}}>{medEval.drugClass}</div></div></div>
                <div style={{fontSize:10,color:"#f1f5f9",fontWeight:600,marginBottom:5}}>{medEval.riskSummary}</div>
                <div style={{fontSize:9,color:"#94a3b8",lineHeight:1.7,marginBottom:5}}>{medEval.riskDetail}</div>
                {medEval.solitaryKidneyNote&&<div style={{background:"#1f0707",border:"1px solid #7f1d1d",borderRadius:6,padding:"6px 8px",fontSize:9,color:"#fca5a5",marginBottom:5,lineHeight:1.6}}>🫘 단신: {medEval.solitaryKidneyNote}</div>}
                {medEval.alternativeNote&&<div style={{background:"#052e16",border:"1px solid #166534",borderRadius:6,padding:"6px 8px",fontSize:9,color:"#86efac",marginBottom:5,lineHeight:1.6}}>✅ 대안: {medEval.alternativeNote}</div>}
                <div style={{fontSize:8,color:"#475569"}}>📚 {medEval.guidelineRef}</div>
                <div style={{fontSize:8,color:"#334155",marginTop:3}}>⚠️ {medEval.confidenceNote}</div>
              </div>
            );})()}
            <button onClick={saveMed} style={{width:"100%",background:"#3b82f6",color:"#fff",border:"none",borderRadius:9,padding:"12px 0",fontSize:13,fontWeight:700,cursor:"pointer"}}>저장</button>
          </div>
        </div>
      )}

      {showMedDetail&&(
        <MedDetailModal med={showMedDetail} onClose={()=>setShowMedDetail(null)}/>
      )}

      {/* 체중 수정 */}
      {showWEdit&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:100}}>
          <div style={{background:"#111827",borderRadius:"18px 18px 0 0",padding:"20px 22px 34px",width:"100%",maxWidth:480}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:15}}><span style={{fontSize:14,fontWeight:800}}>체중 수정</span><button onClick={()=>setShowWEdit(false)} style={{background:"#1e293b",border:"none",color:"#64748b",borderRadius:6,width:27,height:27,cursor:"pointer",fontSize:12}}>✕</button></div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}><input style={S.big} type="number" value={wEdit} onChange={e=>setWEdit(e.target.value)} placeholder={profile.weight}/><span style={{fontSize:17,color:"#64748b",fontWeight:600}}>kg</span></div>
            <button onClick={applyWEdit} style={{width:"100%",background:"#3b82f6",color:"#fff",border:"none",borderRadius:10,padding:"12px 0",fontSize:14,fontWeight:700,cursor:"pointer"}}>✅ 저장</button>
          </div>
        </div>
      )}

      {/* 주치의 목표 입력 */}
      {showProEdit&&(
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.75)",display:"flex",alignItems:"flex-end",justifyContent:"center",zIndex:100}}>
          <div style={{background:"#111827",borderRadius:"18px 18px 0 0",padding:"20px 22px 36px",width:"100%",maxWidth:480}}>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14}}><span style={{fontSize:14,fontWeight:800}}>주치의 처방 단백질 목표</span><button onClick={()=>setShowProEdit(false)} style={{background:"#1e293b",border:"none",color:"#64748b",borderRadius:6,width:27,height:27,cursor:"pointer",fontSize:12}}>✕</button></div>
            <div style={{background:"#1c1407",border:"1px solid #92400e",borderRadius:9,padding:"9px 11px",marginBottom:14,fontSize:10,color:"#92400e",lineHeight:1.7}}>⚕️ KDIGO 2024는 G1/G2에 수치 없음. <strong style={{color:"#fbbf24"}}>주치의 처방 목표값을 그대로 입력하세요.</strong></div>
            <div style={{fontSize:10,color:"#64748b",marginBottom:8,fontWeight:600}}>하루 단백질 목표 (g)</div>
            <div style={{display:"flex",alignItems:"center",gap:12,marginBottom:16}}><input style={S.big} type="number" value={proInput} onChange={e=>setProInput(e.target.value)} placeholder="예: 40"/><span style={{fontSize:16,color:"#64748b",fontWeight:600}}>g/일</span></div>
            {proInput&&parseFloat(proInput)>0&&<div style={{background:"#0a0f1e",borderRadius:8,padding:"8px 11px",marginBottom:14,fontSize:10,color:"#94a3b8"}}>입력값 {proInput}g = {profile.weight}kg 기준 {(parseFloat(proInput)/profile.weight).toFixed(2)}g/kg/일{parseFloat(proInput)/profile.weight>1.3&&<span style={{color:"#ef4444"}}> ⚠️ 1.3g/kg 초과</span>}</div>}
            <button onClick={applyProEdit} style={{width:"100%",background:"#3b82f6",color:"#fff",border:"none",borderRadius:10,padding:"12px 0",fontSize:14,fontWeight:700,cursor:"pointer"}}>✅ 저장</button>
            {profile.physicianTarget&&<button onClick={()=>{const p={...profile,physicianTarget:null};setProfile(p);save(p,logs,labResults);setShowProEdit(false);toast_("주치의 목표 삭제됨","info");}} style={{width:"100%",background:"none",color:"#ef4444",border:"none",padding:"9px 0",fontSize:11,cursor:"pointer"}}>삭제</button>}
          </div>
        </div>
      )}

      {toast&&<Toast t={toast}/>}
    </div>
  );
}

function Toast({t}){
  const c={success:"#22c55e",warn:"#f59e0b",error:"#ef4444",info:"#3b82f6"};
  return <div style={{position:"fixed",bottom:20,left:"50%",transform:"translateX(-50%)",background:"#1e293b",color:"#f1f5f9",padding:"10px 16px",borderRadius:10,fontSize:11,fontWeight:600,boxShadow:"0 8px 24px rgba(0,0,0,0.4)",zIndex:200,maxWidth:340,lineHeight:1.5,borderLeft:`4px solid ${c[t.type]||c.info}`}}>{t.msg}</div>;
}

const S = {
  btn:{background:"#3b82f6",color:"#fff",border:"none",borderRadius:10,padding:"12px 32px",fontSize:14,fontWeight:700,cursor:"pointer"},
  big:{background:"#1e293b",border:"2px solid #334155",borderRadius:10,color:"#f1f5f9",fontSize:30,fontWeight:800,width:108,padding:"10px 0",textAlign:"center",outline:"none"},
};
