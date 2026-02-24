/*******************************
 * 제주 동호인 랭킹 WebApp (Sheet-ID Linked) - UI 연동형 FINAL (v2026-02-09)
 * - DB Spreadsheet by ID
 * - Public web app (read-only)
 *
 * ✅ 랭킹: Members 랭킹부서 기준 TOP10
 * ✅ 검색: 선수 검색/상세 + 대회 기록
 * ✅ 대회: 연도별 -> 대회 선택(필수) -> 부서 선택 -> 결과 조회
 * ✅ 신청확인: 설문지 응답 시트14 조회(개인정보 완전 비노출) + 대회/부서별 팀수 카드
 * ✅ 공지: Notices 시트 read-only
 *******************************/

// ✅ DB 스프레드시트 ID
const SPREADSHEET_ID = "18bBQpBco6GK5hpihGjfEh7krL0TOzHfdBxA9_xrCOrg".replace("18bBQpBco","18bBQpPco"); // 안전(오타 방지)
const APP = {
  TZ: "Asia/Seoul",
  SHEETS: {
    MEMBERS: "Members",
    TOUR: "Tournaments",
    NOTICES: "Notices",
    FORM14: "설문지 응답 시트14",
  }
};

// ✅ 개인정보 차단(헤더에 아래 단어가 포함되면 앱에 표시하지 않음)
const PII_BAN_KEYS = [
  "대표자연락처","대표자 연락처",
  "연락처","전화","휴대폰","핸드폰","폰",
  "mobile","phone","tel"
];

/* =========================
 * WebApp
 * ========================= */
function doGet(e) {
  if (typeof v1_isApiRequest_ === "function" && v1_isApiRequest_(e)) {
    return v1_handleHttpGet_(e);
  }

  const t = HtmlService.createTemplateFromFile("Index");
  t.appName = "🎾 제주 동호인 랭킹";
  return t.evaluate().setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}
function include_(name){ return HtmlService.createHtmlOutputFromFile(name).getContent(); }

/* =========================
 * API (api_*)
 * ========================= */
function api_ping() {
  return { ok:true, now: new Date().toISOString() };
}

/**
 * ✅ divisions = Members 랭킹부서 목록
 * - 삭제 상태 제외
 */
function api_divisions() {
  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.MEMBERS);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.MEMBERS}` };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, divisions: [] };

  const need = [
    ["회원ID","ID","MemberID"],
    ["랭킹부서","부서","Division"]
  ];
  const { headerRowIndex, h } = findHeaderRow_(v, need, 5);

  const cDiv = pickCol_(h, ["랭킹부서","부서","Division"]);
  if (cDiv == null) return { ok:false, message:"Members 헤더에 '랭킹부서' 컬럼이 필요합니다." };

  let cStatus = pickCol_(h, ["상태","Status"]);
  if (cStatus == null) cStatus = 8;

  const set = new Set();
  for (let r = headerRowIndex + 1; r < v.length; r++) {
    const rawStatus = (cStatus != null) ? v[r][cStatus] : "";
    if (isDeleted_(rawStatus)) continue;

    const d = String(v[r][cDiv] || "").trim();
    if (d) set.add(d);
  }
  const divisions = [...set].sort((a,b)=>a.localeCompare(b,"ko"));
  return { ok:true, divisions };
}

/**
 * ✅ 선수 검색 (개인정보 비노출: 전화/휴대폰 등은 내려주지 않음)
 * - 삭제 제외
 */
function api_searchPlayers(q) {
  const key = String(q || "").trim();
  if (!key) return { ok:true, players: [] };

  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.MEMBERS);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.MEMBERS}` };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, players: [] };

  const need = [
    ["회원ID","ID","MemberID"],
    ["이름","성명","Name"]
  ];
  const { headerRowIndex, h } = findHeaderRow_(v, need, 5);

  const cMid   = pickCol_(h, ["회원ID","ID","MemberID"]);
  const cName  = pickCol_(h, ["이름","성명","Name"]);
  const cClub  = pickCol_(h, ["소속클럽","클럽","소속","Club"]);
  const cDiv   = pickCol_(h, ["랭킹부서","부서","Division"]);
  const cGrade = pickCol_(h, ["등급","점수","Grade"]);

  let cStatus = pickCol_(h, ["상태","Status"]);
  if (cStatus == null) cStatus = 8;

  const qLower = key.toLowerCase();
  const out = [];

  for (let r = headerRowIndex + 1; r < v.length; r++) {
    const mid  = String(v[r][cMid]  || "").trim();
    const name = String(v[r][cName] || "").trim();
    if (!mid && !name) continue;

    const rawStatus = (cStatus != null) ? v[r][cStatus] : "";
    if (isDeleted_(rawStatus)) continue;

    const hit = mid.toLowerCase().includes(qLower) || name.toLowerCase().includes(qLower);
    if (!hit) continue;

    out.push({
      id: mid,
      mid,
      name,
      club:  cClub  != null ? String(v[r][cClub]  || "").trim() : "",
      division: cDiv != null ? String(v[r][cDiv]   || "").trim() : "",
      grade: cGrade != null ? String(v[r][cGrade] || "").trim() : "",
      status: normStatus_(rawStatus),
    });

    if (out.length >= 80) break;
  }

  out.sort((a,b)=> (a.name||"").localeCompare(b.name||"", "ko"));
  return { ok:true, players: out };
}

/**
 * ✅ 선수 상세: Members + 해당 선수 Tournaments 히스토리
 * - 삭제면 조회 불가
 */
function api_playerDetail(mid) {
  const memberId = String(mid || "").trim();
  if (!memberId) return { ok:false, message:"회원ID가 비었습니다." };

  const ss = openDB_();
  const shM = ss.getSheetByName(APP.SHEETS.MEMBERS);
  const shT = ss.getSheetByName(APP.SHEETS.TOUR);
  if (!shM) return { ok:false, message:`시트 없음: ${APP.SHEETS.MEMBERS}` };
  if (!shT) return { ok:false, message:`시트 없음: ${APP.SHEETS.TOUR}` };

  // --- member
  const M = shM.getDataRange().getValues();
  const needM = [
    ["회원ID","ID","MemberID"],
    ["이름","성명","Name"]
  ];
  const { headerRowIndex: mhRow, h: mh } = findHeaderRow_(M, needM, 5);

  const cMid   = pickCol_(mh, ["회원ID","ID","MemberID"]);
  const cName  = pickCol_(mh, ["이름","성명","Name"]);
  const cClub  = pickCol_(mh, ["소속클럽","클럽","소속","Club"]);
  const cDiv   = pickCol_(mh, ["랭킹부서","부서","Division"]);
  const cGrade = pickCol_(mh, ["등급","점수","Grade"]);

  let cStatus = pickCol_(mh, ["상태","Status"]);
  if (cStatus == null) cStatus = 8;

  let member = null;
  for (let r = mhRow + 1; r < M.length; r++) {
    const id = String(M[r][cMid] || "").trim();
    if (id !== memberId) continue;

    const rawStatus = (cStatus != null) ? M[r][cStatus] : "";
    if (isDeleted_(rawStatus)) return { ok:false, message:"삭제된 회원은 조회할 수 없습니다." };

    member = {
      id, mid: id,
      name: String(M[r][cName]||"").trim(),
      club: cClub!=null ? String(M[r][cClub]||"").trim() : "",
      division: cDiv!=null ? String(M[r][cDiv]||"").trim() : "",
      grade: cGrade!=null ? String(M[r][cGrade]||"").trim() : "",
      status: normStatus_(rawStatus),
    };
    break;
  }
  if (!member) return { ok:false, message:"Members에서 해당 회원ID를 찾지 못했습니다." };

  // --- tournaments history
  const T = shT.getDataRange().getValues();
  if (T.length < 2) return { ok:true, member, history: [] };

  const needT = [
    ["대회ID","TID"],
    ["회원ID","ID","MemberID"],
    ["순위","결과","Rank"]
  ];
  const { headerRowIndex: thRow, h: th } = findHeaderRow_(T, needT, 5);

  const tTid   = pickCol_(th, ["대회ID","TID"]);
  const tName  = pickCol_(th, ["대회명","대회이름","Tournament","TNAME"]);
  const tDate  = pickCol_(th, ["날짜","대회일","Date"]);
  const tDiv   = pickCol_(th, ["참가부서","부서","Division"]);
  const tMid   = pickCol_(th, ["회원ID","ID","MemberID"]);
  const tRank  = pickCol_(th, ["순위","결과","Rank"]);
  const tPoint = pickCol_(th, ["포인트","점수","Point"]);

  const history = [];
  for (let r = thRow + 1; r < T.length; r++) {
    const id = String(T[r][tMid]||"").trim();
    if (id !== memberId) continue;

    const dt = tDate!=null ? fmtDate_(T[r][tDate]) : "";
    history.push({
      tid: tTid!=null ? String(T[r][tTid]||"").trim() : "",
      tname: tName!=null ? String(T[r][tName]||"").trim() : "",
      date: dt,
      tdiv: tDiv!=null ? String(T[r][tDiv]||"").trim() : "",
      rank: tRank!=null ? String(T[r][tRank]||"").trim() : "",
      point: tPoint!=null ? String(T[r][tPoint]||"").trim() : "",
      _sort: (tDate!=null && parseDateAny_(T[r][tDate])) ? parseDateAny_(T[r][tDate]).getTime() : 0
    });
  }
  history.sort((a,b)=> (b._sort||0)-(a._sort||0));
  history.forEach(x=>delete x._sort);

  return { ok:true, member, history };
}

/**
 * ✅ TOP10
 * - Members 랭킹부서 기준
 * - Tournaments 포인트 합산
 * - 삭제 회원 제외
 */
function api_top10(division) {
  const targetDiv = String(division||"").trim();
  if (!targetDiv) return { ok:false, message:"랭킹부서를 선택하세요." };

  const ss = openDB_();
  const shM = ss.getSheetByName(APP.SHEETS.MEMBERS);
  const shT = ss.getSheetByName(APP.SHEETS.TOUR);
  if (!shM) return { ok:false, message:`시트 없음: ${APP.SHEETS.MEMBERS}` };
  if (!shT) return { ok:false, message:`시트 없음: ${APP.SHEETS.TOUR}` };

  const M = shM.getDataRange().getValues();
  const needM = [
    ["회원ID","ID","MemberID"],
    ["이름","성명","Name"],
    ["랭킹부서","부서","Division"]
  ];
  const { headerRowIndex: mhRow, h: mh } = findHeaderRow_(M, needM, 5);

  const cMid  = pickCol_(mh, ["회원ID","ID","MemberID"]);
  const cName = pickCol_(mh, ["이름","성명","Name"]);
  const cDiv  = pickCol_(mh, ["랭킹부서","부서","Division"]);

  let cStatus = pickCol_(mh, ["상태","Status"]);
  if (cStatus == null) cStatus = 8;

  const mem = {};
  for (let r = mhRow + 1; r < M.length; r++) {
    const mid = String(M[r][cMid]||"").trim();
    if (!mid) continue;

    const rawStatus = (cStatus != null) ? M[r][cStatus] : "";
    if (isDeleted_(rawStatus)) continue;

    mem[mid] = {
      name: String(M[r][cName]||"").trim(),
      div:  String(M[r][cDiv]||"").trim()
    };
  }

  const T = shT.getDataRange().getValues();
  const needT = [
    ["대회ID","TID"],
    ["회원ID","ID","MemberID"],
    ["포인트","점수","Point"]
  ];
  const { headerRowIndex: thRow, h: th } = findHeaderRow_(T, needT, 5);

  const tMid   = pickCol_(th, ["회원ID","ID","MemberID"]);
  const tPoint = pickCol_(th, ["포인트","점수","Point"]);
  const tDate  = pickCol_(th, ["날짜","대회일","Date"]);

  if (tMid == null || tPoint == null) {
    return { ok:false, message:"Tournaments 헤더에서 '회원ID/포인트'를 찾지 못했습니다." };
  }

  const acc = {};
  for (let r = thRow + 1; r < T.length; r++) {
    const mid = String(T[r][tMid]||"").trim();
    if (!mid) continue;

    const m = mem[mid];
    if (!m) continue;
    if (m.div !== targetDiv) continue;

    const pt = Number(T[r][tPoint] || 0) || 0;
    if (!acc[mid]) acc[mid] = { total:0, count:0, lastDate:"" };
    acc[mid].total += pt;
    acc[mid].count += 1;

    if (tDate != null) {
      const d = fmtDate_(T[r][tDate]);
      if (d && d > (acc[mid].lastDate||"")) acc[mid].lastDate = d;
    }
  }

  const rows = Object.keys(acc).map(mid => ({
    mid,
    name: mem[mid]?.name || "",
    total: acc[mid].total,
    count: acc[mid].count,
    lastDate: acc[mid].lastDate || ""
  }));

  rows.sort((a,b)=>{
    if (b.total !== a.total) return b.total - a.total;
    if (b.count !== a.count) return b.count - a.count;
    return (b.lastDate||"").localeCompare(a.lastDate||"");
  });

  const top10 = rows.slice(0,10).map((x,i)=>({
    rank: i+1,
    mid: x.mid,
    name: x.name,
    total: x.total,
    count: x.count,
    lastDate: x.lastDate
  }));

  return { ok:true, top10 };
}

/**
 * ✅ 공지사항 조회 (읽기 전용)
 */
function api_notices() {
  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.NOTICES);
  if (!sh) return { ok:true, notices: [] };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, notices: [] };

  const need = [
    ["제목","Title"],
    ["내용","본문","Body"]
  ];
  const { headerRowIndex, h } = findHeaderRow_(v, need, 5);

  const cDate  = pickCol_(h, ["날짜","등록일","Date"]);
  const cTitle = pickCol_(h, ["제목","Title"]);
  const cBody  = pickCol_(h, ["내용","본문","Body"]);
  const cLink  = pickCol_(h, ["링크","URL","Link"]);
  const cPin   = pickCol_(h, ["고정","PIN","pinned"]);

  if (cTitle == null || cBody == null) {
    return { ok:false, message:"Notices 헤더에 '제목'과 '내용'이 필요합니다." };
  }

  const out = [];
  for (let r = headerRowIndex + 1; r < v.length; r++) {
    const title = String(v[r][cTitle]||"").trim();
    const body  = String(v[r][cBody]||"").trim();
    if (!title && !body) continue;

    out.push({
      ts: cDate!=null ? fmtDate_(v[r][cDate]) : "",
      title,
      body,
      link: cLink!=null ? String(v[r][cLink]||"").trim() : "",
      pinned: cPin!=null ? String(v[r][cPin]||"").trim().toUpperCase()==="Y" : false
    });
  }

  out.sort((a,b)=>{
    if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
    return (b.ts||"").localeCompare(a.ts||"");
  });

  return { ok:true, notices: out.slice(0,200) };
}

/* =========================================================
 * ✅ 대회: 연도별 목록 + 대회 선택 후 결과 조회
 * ========================================================= */

function api_tournamentsMeta() {
  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.TOUR);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.TOUR}` };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, years: [], tnamesByYear: {}, divsByYearTname: {} };

  const need = [
    ["대회명"], ["날짜"], ["참가부서"]
  ];
  const { headerRowIndex, h } = findHeaderRow_(v, need, 5);

  const cTnm  = pickCol_(h, ["대회명"]);
  const cDate = pickCol_(h, ["날짜"]);
  const cDiv  = pickCol_(h, ["참가부서"]);

  if (cTnm == null || cDate == null) {
    return { ok:false, message:"Tournaments 헤더에서 '대회명/날짜'를 찾지 못했습니다." };
  }

  const yearSet = new Set();
  const tnamesByYear = {};        // year -> Set(tname)
  const divsByYearTname = {};     // `${year}||${tname}` -> Set(div)

  for (let r = headerRowIndex + 1; r < v.length; r++) {
    const tname = String(v[r][cTnm] || "").trim();
    if (!tname) continue;

    const dt = fmtDate_(v[r][cDate]);
    const year = (dt && dt.length >= 4) ? dt.slice(0,4) : "";
    if (!year) continue;

    const div = (cDiv != null) ? String(v[r][cDiv] || "").trim() : "";

    yearSet.add(year);

    if (!tnamesByYear[year]) tnamesByYear[year] = new Set();
    tnamesByYear[year].add(tname);

    const key = `${year}||${tname}`;
    if (!divsByYearTname[key]) divsByYearTname[key] = new Set();
    if (div) divsByYearTname[key].add(div);
  }

  const years = Array.from(yearSet).sort((a,b)=>b.localeCompare(a));

  // Set -> Array 변환
  const tnamesByYearOut = {};
  Object.keys(tnamesByYear).forEach(y=>{
    tnamesByYearOut[y] = Array.from(tnamesByYear[y]).sort((a,b)=>a.localeCompare(b,"ko"));
  });

  const divsByYearTnameOut = {};
  Object.keys(divsByYearTname).forEach(k=>{
    divsByYearTnameOut[k] = Array.from(divsByYearTname[k]).sort((a,b)=>a.localeCompare(b,"ko"));
  });

  return { ok:true, years, tnamesByYear: tnamesByYearOut, divsByYearTname: divsByYearTnameOut };
}

function api_tournamentResults(year, tname, div, rankFilter) {
  const y = String(year||"").trim();
  const tn = String(tname||"").trim();
  if (!y) return { ok:false, message:"연도를 선택하세요." };
  if (!tn) return { ok:false, message:"대회를 선택하세요." };

  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.TOUR);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.TOUR}` };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, meta:null, results: [] };

  const need = [
    ["대회명"],["날짜"],["참가부서"],["회원ID"],["이름"],["순위"],["포인트"],["비고"]
  ];
  const { headerRowIndex, h } = findHeaderRow_(v, need, 5);

  const cTnm  = pickCol_(h, ["대회명"]);
  const cDate = pickCol_(h, ["날짜"]);
  const cDiv  = pickCol_(h, ["참가부서"]);
  const cMid  = pickCol_(h, ["회원ID"]);
  const cNam  = pickCol_(h, ["이름"]);
  const cRnk  = pickCol_(h, ["순위"]);
  const cPts  = pickCol_(h, ["포인트"]);
  const cMemo = pickCol_(h, ["비고"]);

  const divF = String(div||"").trim();
  const rankF = String(rankFilter||"").trim();

  let meta = null;
  const out = [];

  for (let r = headerRowIndex + 1; r < v.length; r++) {
    const rowTn = String(v[r][cTnm]||"").trim();
    if (rowTn !== tn) continue;

    const dt = fmtDate_(v[r][cDate]);
    const rowY = (dt && dt.length>=4) ? dt.slice(0,4) : "";
    if (rowY !== y) continue;

    const rowDiv = String(v[r][cDiv]||"").trim();
    const rowRank= String(v[r][cRnk]||"").trim();

    if (divF && rowDiv !== divF) continue;
    if (rankF && rowRank.indexOf(rankF) === -1) continue;

    if (!meta) meta = { year: y, tname: tn };

    out.push({
      division: rowDiv,
      rank: rowRank,
      points: String(v[r][cPts]||"").trim(),
      name: String(v[r][cNam]||"").trim(),
      mid: String(v[r][cMid]||"").trim(),
      memo: String(v[r][cMemo]||"").trim(),
      date: dt
    });
  }

  out.sort((a,b)=>{
    const d = (a.division||"").localeCompare(b.division||"","ko");
    if (d!==0) return d;
    const r = (a.rank||"").localeCompare(b.rank||"","ko");
    if (r!==0) return r;
    const pa = Number(a.points||0)||0;
    const pb = Number(b.points||0)||0;
    return pb-pa;
  });

  return { ok:true, meta, results: out };
}

/* =========================================================
 * ✅ 참가신청(설문): "설문지 응답 시트14" 조회
 * - 개인정보(연락처/전화/휴대폰 등) 앱에서 완전 숨김
 * ========================================================= */

function api_formMeta14() {
  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.FORM14);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.FORM14}` };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, tours:[], divs:[] };

  const headers = (v[0]||[]).map(x=>String(x||"").trim());

  const idxTour = headers.indexOf("대회명");
  const idxDiv  = headers.indexOf("참가부서");
  if (idxTour < 0 || idxDiv < 0) return { ok:false, message:"설문 헤더에 '대회명/참가부서'가 필요합니다." };

  const tourSet = new Set();
  const divSet  = new Set();

  for (let r=1; r<v.length; r++){
    const tour = String(v[r][idxTour]||"").trim();
    const div  = String(v[r][idxDiv]||"").trim();
    if (tour) tourSet.add(tour);
    if (div) divSet.add(div);
  }

  const tours = Array.from(tourSet).sort((a,b)=>a.localeCompare(b,"ko"));
  const divs  = Array.from(divSet).sort((a,b)=>a.localeCompare(b,"ko"));
  return { ok:true, tours, divs };
}

function api_formEntries14(tour, div, q) {
  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.FORM14);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.FORM14}` };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, items: [] };

  const headers = (v[0]||[]).map(x=>String(x||"").trim());

  const idxTour = headers.indexOf("대회명");
  const idxDiv  = headers.indexOf("참가부서");
  const idxName = headers.indexOf("성함");
  const idxPName= headers.indexOf("파트너 성함");

  // 개인등급 2개(동일 헤더 2번)
  const gradeIdxs = [];
  headers.forEach((h,i)=>{ if (h === "개인등급") gradeIdxs.push(i); });
  const idxMyGrade = gradeIdxs.length>=1 ? gradeIdxs[0] : -1;
  const idxPGrade  = gradeIdxs.length>=2 ? gradeIdxs[1] : -1;

  const miss = [];
  if (idxTour<0) miss.push("대회명");
  if (idxDiv<0) miss.push("참가부서");
  if (idxName<0) miss.push("성함");
  if (idxMyGrade<0) miss.push("개인등급(본인)");
  if (idxPName<0) miss.push("파트너 성함");
  if (idxPGrade<0) miss.push("개인등급(파트너)");
  if (miss.length) return { ok:false, message:"설문 헤더 누락/불일치: " + miss.join(", ") };

  const tF = String(tour||"").trim();
  const dF = String(div||"").trim();
  const qF = String(q||"").trim().toLowerCase();

  // ✅ 개인정보 컬럼은 검색에서도 제외
  const allowedCols = headers.map((h, i)=>{
    const hl = String(h||"").toLowerCase().replace(/\s+/g,"");
    const isPrivate = PII_BAN_KEYS.some(k => hl.indexOf(String(k).toLowerCase().replace(/\s+/g,"")) !== -1);
    return isPrivate ? -1 : i;
  }).filter(i=>i>=0);

  const out = [];
  for (let r=1; r<v.length; r++){
    const row = v[r];

    const t = String(row[idxTour]||"").trim();
    const d = String(row[idxDiv]||"").trim();
    const n = String(row[idxName]||"").trim();
    const g = String(row[idxMyGrade]||"").trim();
    const pn= String(row[idxPName]||"").trim();
    const pg= String(row[idxPGrade]||"").trim();

    if (!t && !n && !pn) continue;
    if (tF && t !== tF) continue;
    if (dF && d !== dF) continue;

    if (qF) {
      const hay = allowedCols.map(i=>String(row[i]||"")).join(" ").toLowerCase();
      if (hay.indexOf(qF) === -1) continue;
    }

    out.push({
      id: r+1, // 실제 행번호
      tour: t,
      div: d,
      name: n,
      myGrade: g,
      partnerName: pn,
      partnerGrade: pg
    });

    if (out.length >= 300) break;
  }

  return { ok:true, items: out };
}

function api_formEntry14(id) {
  const rowId = Number(id||0);
  if (!rowId || rowId < 2) return { ok:false, message:"id(행번호)가 필요합니다(2 이상)." };

  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.FORM14);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.FORM14}` };

  const lastCol = sh.getLastColumn();
  const headers = sh.getRange(1,1,1,lastCol).getDisplayValues()[0].map(x=>String(x||"").trim());
  const row = sh.getRange(rowId,1,1,lastCol).getDisplayValues()[0];

  const items = [];
  for (let i=0; i<headers.length; i++){
    const q = headers[i] || ("컬럼"+(i+1));
    const a = String(row[i]||"").trim();

    const qLower = q.toLowerCase().replace(/\s+/g,"");
    const isPrivate = PII_BAN_KEYS.some(k => qLower.indexOf(String(k).toLowerCase().replace(/\s+/g,"")) !== -1);
    if (isPrivate) continue;

    if (q || a) items.push({ q, a });
  }
  return { ok:true, id: rowId, items };
}

/**
 * ✅ 신청 카운트(대회/부서별)
 */
function api_formCounts14() {
  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.FORM14);
  if (!sh) return { ok:false, message:`시트 없음: ${APP.SHEETS.FORM14}` };

  const v = sh.getDataRange().getValues();
  if (v.length < 2) return { ok:true, tourCounts: [], divCounts: [], matrix: {} };

  const headers = (v[0]||[]).map(x=>String(x||"").trim());
  const idxTour = headers.indexOf("대회명");
  const idxDiv  = headers.indexOf("참가부서");
  if (idxTour < 0 || idxDiv < 0) return { ok:false, message:"설문 헤더에 '대회명/참가부서'가 필요합니다." };

  const tourCounts = {};  // tour -> count
  const divCounts = {};   // div -> count
  const matrix = {};      // tour -> {div -> count}

  for (let r=1; r<v.length; r++){
    const tour = String(v[r][idxTour]||"").trim();
    const div  = String(v[r][idxDiv]||"").trim();
    if (!tour && !div) continue;

    if (tour) tourCounts[tour] = (tourCounts[tour]||0) + 1;
    if (div)  divCounts[div]   = (divCounts[div]||0) + 1;

    if (tour) {
      if (!matrix[tour]) matrix[tour] = {};
      const dKey = div || "(부서없음)";
      matrix[tour][dKey] = (matrix[tour][dKey]||0) + 1;
    }
  }

  const toArr = (obj) => Object.keys(obj).map(k=>({ key:k, count: obj[k] }))
    .sort((a,b)=> (b.count-a.count) || a.key.localeCompare(b.key,"ko"));

  return {
    ok:true,
    tourCounts: toArr(tourCounts),
    divCounts: toArr(divCounts),
    matrix
  };
}

/**
 * ✅ (수동) 공지 내용 비우기: 헤더(1행) 유지, 2행~삭제
 * Apps Script 편집기에서 함수 실행하면 됨
 */
function ADMIN_clearNotices_keepHeader() {
  const ss = openDB_();
  const sh = ss.getSheetByName(APP.SHEETS.NOTICES);
  if (!sh) throw new Error("Notices 시트가 없습니다.");

  const lastRow = sh.getLastRow();
  if (lastRow <= 1) return "Already empty";

  sh.deleteRows(2, lastRow - 1);
  return "Cleared";
}

/* =========================
 * ✅ wa_* 래퍼 (Index.html 연동용)
 * ========================= */
function wa_getDivisions(){ return api_divisions(); }

function wa_getTop10(div){
  const r = api_top10(div);
  if (!r || r.ok === false) return r;
  const top = (r.top10 || []).map(x => ({
    name: x.name,
    points: x.total,
    mid: x.mid,
    rank: x.rank,
    count: x.count,
    lastDate: x.lastDate
  }));
  return { ok:true, top };
}

function wa_searchPlayers(q){ return api_searchPlayers(q); }

function wa_getPlayerDetail(id){
  const r = api_playerDetail(id);
  if (!r || r.ok === false) return r;

  const p = r.member || {};
  const tours = (r.history || []).map(x => ({
    tournament: x.tname,
    ym: x.date,
    type: "",
    division: x.tdiv,
    result: x.rank,
    points: Number(x.point||0) || 0,
  }));

  return {
    ok:true,
    player: {
      id: p.mid || p.id || id,
      name: p.name || "",
      club: p.club || "",
      division: p.division || "",
      status: p.status || "",
      grade: p.grade || "",
    },
    tours
  };
}

function wa_getNotices(){ return api_notices(); }

// ✅ 대회 탭
function wa_getTournamentsMeta(){ return api_tournamentsMeta(); }
function wa_getTournamentResults(year, tname, div, rankFilter){ 
  return api_tournamentResults(year, tname, div, rankFilter); 
}

// ✅ 신청확인 탭
function wa_getFormMeta14(){ return api_formMeta14(); }
function wa_getFormEntries14(tour, div, q){ return api_formEntries14(tour, div, q); }
function wa_getFormEntry14(id){ return api_formEntry14(id); }
function wa_getFormCounts14(){ return api_formCounts14(); }

/* =========================
 * Helpers
 * ========================= */
function openDB_() {
  return SpreadsheetApp.openById(SPREADSHEET_ID);
}

function headerIndex_(row) {
  const m = {};
  (row||[]).forEach((v,i)=>{
    const k = String(v||"").trim();
    if (k) m[k] = i;
  });
  return m;
}

function pickCol_(h, candidates) {
  for (const k of candidates) {
    if (h[k] != null) return h[k];
  }
  return null;
}

function findHeaderRow_(values, requiredHeaders, scanRows = 5) {
  const max = Math.min(values.length, scanRows);
  for (let r = 0; r < max; r++) {
    const h = headerIndex_(values[r] || []);
    const ok = requiredHeaders.every(keys => keys.some(k => h[k] != null));
    if (ok) return { headerRowIndex: r, h };
  }
  return { headerRowIndex: 0, h: headerIndex_(values[0] || []) };
}

function fmtDate_(v) {
  const d = parseDateAny_(v);
  if (!d) return String(v||"").trim();
  return Utilities.formatDate(d, APP.TZ, "yyyy-MM-dd");
}

function parseDateAny_(v) {
  if (v instanceof Date) return v;
  const s = String(v||"").trim();
  if (!s) return null;
  const m = s.match(/^(\d{4})[\/\-.](\d{1,2})[\/\-.](\d{1,2})/);
  if (m) return new Date(Number(m[1]), Number(m[2])-1, Number(m[3]));
  const d = new Date(s);
  return isNaN(d.getTime()) ? null : d;
}

function normStatus_(v) {
  const s = String(v || "").trim();
  if (!s) return "";
  const x = s.replace(/\s+/g,"");
  if (x === "활성") return "정회원";
  if (x === "휴면") return "비회원";
  if (x === "삭제") return "삭제";
  return s;
}

function isDeleted_(v) {
  const x = String(v || "").trim().replace(/\s+/g,"");
  return x === "삭제" || x.toLowerCase() === "delete";
}


