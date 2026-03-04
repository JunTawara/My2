import { useState, useRef, useEffect } from "react";

// ── データ定義 ──────────────────────────────────────
const CLIENT_OPTIONS = ["カケハシ","Umee","WANDY","ナラティブ","ぐるなび","Hacobu","アセンド","メダップ","クアンド","フリー","社内","新規","面接","銀行","その他"];
const STAFF_OPTIONS  = ["大関","田口","石川","清田","上藤","有田","金山","中村","大槻","安藤","荒井","垣見","コウ","石井","藤沢","伊藤","千鶴","工藤さん","丹野さん","工藤さん"];
const CATEGORY_OPTIONS = ["営業MTG","CS定例","SD定例","IS定例","ボード会","ミッション定例","月次","社労士","財務","その他"];

const CAT_COLORS = {
  "営業MTG":     {dot:"#3B82F6",bg:"rgba(59,130,246,0.18)"},
  "CS定例":      {dot:"#10B981",bg:"rgba(16,185,129,0.18)"},
  "SD定例":      {dot:"#8B5CF6",bg:"rgba(139,92,246,0.18)"},
  "IS定例":      {dot:"#F59E0B",bg:"rgba(245,158,11,0.18)"},
  "ボード会":    {dot:"#EF4444",bg:"rgba(239,68,68,0.18)"},
  "ミッション定例":{dot:"#EC4899",bg:"rgba(236,72,153,0.18)"},
  "月次":        {dot:"#06B6D4",bg:"rgba(6,182,212,0.18)"},
  "社労士":      {dot:"#84CC16",bg:"rgba(132,204,22,0.18)"},
  "財務":        {dot:"#F97316",bg:"rgba(249,115,22,0.18)"},
  "その他":      {dot:"#6B7280",bg:"rgba(107,114,128,0.18)"},
};
const cc = cat => CAT_COLORS[cat] || CAT_COLORS["その他"];

const QUICK_TIMES = [];
for (let h=9;h<19;h++) for (let m=0;m<60;m+=30) {
  const s=`${String(h).padStart(2,"0")}:${String(m).padStart(2,"0")}`;
  const et=h*60+m+60, e=`${String(Math.floor(et/60)).padStart(2,"0")}:${String(et%60).padStart(2,"0")}`;
  if (parseInt(e)<=19) QUICK_TIMES.push({label:s,start:s,end:e});
}

const WEEK_JA = ["日","月","火","水","木","金","土"];
const MONTH_JA = ["1月","2月","3月","4月","5月","6月","7月","8月","9月","10月","11月","12月"];

function fmt(d){return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;}
function todayStr(){return fmt(new Date());}
function emptyForm(date){return {title:"",client:"カケハシ",clientOther:"",date:date||todayStr(),startTime:"09:00",endTime:"10:00",category:"営業MTG",categoryOther:"",staff:[]};}

// ── スタイル ─────────────────────────────────────────
const S = `
@import url('https://fonts.googleapis.com/css2?family=Noto+Sans+JP:wght@400;500;700;900&display=swap');
*{box-sizing:border-box;margin:0;padding:0;}
:root{
  --bg:#0B0D13;--s1:#12151C;--s2:#181C26;--s3:#1F2433;
  --bd:rgba(255,255,255,0.06);--bd2:rgba(255,255,255,0.11);
  --t:#EEF0F8;--t2:#7E8599;--t3:#4A5066;
  --ac:#4F7FFF;--ac2:#2D5AE8;--gr:#10B981;
}
html,body,#root{height:100%;background:var(--bg);}
body{font-family:'Noto Sans JP',sans-serif;-webkit-tap-highlight-color:transparent;user-select:none;}

/* phone shell */
.shell{
  width:390px; height:844px; margin:0 auto;
  background:var(--bg); position:relative; overflow:hidden;
  border-radius:48px;
  box-shadow:0 0 0 10px #1a1d26, 0 40px 80px rgba(0,0,0,0.7);
}
@media(max-height:880px){
  .shell{border-radius:0;width:100%;height:100vh;box-shadow:none;}
}

/* status bar */
.status-bar{
  height:44px;display:flex;align-items:center;justify-content:space-between;
  padding:0 24px;flex-shrink:0;
}
.status-time{font-size:15px;font-weight:700;color:var(--t);}
.status-icons{display:flex;gap:6px;align-items:center;}
.status-icon{font-size:13px;color:var(--t);}

/* screen wrapper */
.screen{
  position:absolute;inset:0;display:flex;flex-direction:column;
  background:var(--bg);
  transition:transform 0.32s cubic-bezier(.4,0,.2,1), opacity 0.32s ease;
}
.screen.hidden-left{transform:translateX(-100%);opacity:0;pointer-events:none;}
.screen.hidden-right{transform:translateX(100%);opacity:0;pointer-events:none;}
.screen.visible{transform:translateX(0);opacity:1;}

/* nav bar top */
.nav-top{
  height:56px;display:flex;align-items:center;justify-content:space-between;
  padding:0 20px;flex-shrink:0;border-bottom:1px solid var(--bd);
}
.nav-title{font-size:17px;font-weight:700;color:var(--t);letter-spacing:-0.3px;}
.nav-btn-icon{
  width:36px;height:36px;border-radius:12px;border:none;
  background:var(--s2);color:var(--t2);font-size:18px;
  display:flex;align-items:center;justify-content:center;cursor:pointer;
}
.nav-btn-text{
  background:none;border:none;color:var(--ac);font-size:14px;
  font-weight:700;cursor:pointer;font-family:'Noto Sans JP',sans-serif;padding:6px 2px;
}

/* ── SCREEN 1: Calendar ── */
.cal-header{
  padding:16px 20px 12px;flex-shrink:0;
  display:flex;align-items:center;justify-content:space-between;
}
.cal-month-nav{display:flex;align-items:center;gap:12px;}
.cal-month-label{font-size:22px;font-weight:900;color:var(--t);letter-spacing:-0.5px;}
.cal-nav-arrow{
  background:none;border:none;color:var(--t2);font-size:20px;cursor:pointer;
  padding:4px 8px;border-radius:8px;
}
.cal-nav-arrow:active{background:var(--s2);}
.today-pill{
  padding:6px 14px;border-radius:20px;border:1px solid var(--bd2);
  background:var(--s2);color:var(--t2);font-size:12px;font-weight:700;
  cursor:pointer;font-family:'Noto Sans JP',sans-serif;
}

.week-row{display:grid;grid-template-columns:repeat(7,1fr);padding:0 8px;}
.week-head{text-align:center;font-size:10px;font-weight:700;color:var(--t3);padding:6px 0;letter-spacing:1px;}
.week-head.s{color:#F87171;} .week-head.sa{color:#60A5FA;}

.cal-grid{flex:1;overflow-y:auto;padding:0 8px 8px;}
.cal-grid::-webkit-scrollbar{display:none;}
.month-row{display:grid;grid-template-columns:repeat(7,1fr);margin-bottom:2px;}

.day-cell{
  aspect-ratio:1/1.15;border-radius:12px;padding:5px 4px 3px;
  cursor:pointer;transition:background 0.15s;display:flex;flex-direction:column;align-items:center;
  position:relative;
}
.day-cell:active{background:var(--s2);}
.day-cell.other{opacity:0.25;}
.day-cell.sel{background:var(--s2);outline:1.5px solid rgba(79,127,255,0.35);}

.day-num{
  width:28px;height:28px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:13px;font-weight:700;color:var(--t2);margin-bottom:3px;
}
.day-num.today{background:var(--ac);color:#fff;}
.day-num.sun{color:#F87171;} .day-num.sat{color:#60A5FA;}

.day-dots{display:flex;gap:2px;justify-content:center;flex-wrap:wrap;max-width:28px;}
.day-dot{width:5px;height:5px;border-radius:50%;flex-shrink:0;}
.todo-indicator{font-size:7px;color:var(--gr);font-weight:700;margin-top:1px;}

/* fab */
.fab{
  position:absolute;right:20px;bottom:28px;
  width:58px;height:58px;border-radius:50%;border:none;
  background:var(--ac);color:#fff;font-size:26px;
  display:flex;align-items:center;justify-content:center;
  cursor:pointer;box-shadow:0 4px 20px rgba(79,127,255,0.45);
  transition:transform 0.15s, background 0.15s;z-index:10;
}
.fab:active{transform:scale(0.92);background:var(--ac2);}

/* ── SCREEN 2: Day Detail ── */
.day-screen-date{
  padding:12px 20px 16px;flex-shrink:0;border-bottom:1px solid var(--bd);
}
.day-screen-main{font-size:26px;font-weight:900;color:var(--t);letter-spacing:-0.5px;}
.day-screen-sub{font-size:12px;color:var(--t2);font-weight:600;margin-top:2px;letter-spacing:1px;}

.day-body{flex:1;overflow-y:auto;padding:0 16px 100px;}
.day-body::-webkit-scrollbar{display:none;}

.section-header{
  display:flex;align-items:center;justify-content:space-between;
  padding:16px 0 10px;
}
.section-title{font-size:11px;font-weight:700;color:var(--t3);letter-spacing:2px;}
.section-add{
  background:none;border:none;color:var(--ac);font-size:12px;
  font-weight:700;cursor:pointer;font-family:'Noto Sans JP',sans-serif;
  padding:4px 8px;border-radius:8px;
}
.section-add:active{background:rgba(79,127,255,0.12);}

/* Event card */
.event-card{
  display:flex;gap:10px;padding:12px 14px;border-radius:14px;
  margin-bottom:8px;background:var(--s1);border:1px solid var(--bd);
  cursor:pointer;transition:background 0.15s;
}
.event-card:active{background:var(--s2);}
.event-bar{width:3px;border-radius:2px;flex-shrink:0;align-self:stretch;min-height:32px;}
.event-info{flex:1;min-width:0;}
.event-card-title{font-size:14px;font-weight:700;color:var(--t);margin-bottom:3px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;}
.event-card-meta{font-size:11px;color:var(--t2);margin-bottom:1px;}
.event-card-cat{font-size:10px;font-weight:700;padding:2px 7px;border-radius:20px;display:inline-block;margin-top:3px;}
.event-card-edit{padding:6px;border-radius:8px;border:none;background:var(--s3);color:var(--t2);font-size:12px;cursor:pointer;align-self:flex-start;}

.no-item{text-align:center;padding:20px 0;font-size:13px;color:var(--t3);}

/* TODO items */
.todo-input-wrap{display:flex;gap:8px;margin-bottom:10px;}
.todo-input{
  flex:1;padding:11px 14px;border-radius:12px;
  border:1px solid var(--bd2);background:var(--s2);
  color:var(--t);font-size:14px;font-family:'Noto Sans JP',sans-serif;
  outline:none;-webkit-appearance:none;
}
.todo-input:focus{border-color:var(--gr);}
.todo-input::placeholder{color:var(--t3);}
.todo-add{
  padding:11px 14px;border-radius:12px;border:none;
  background:var(--gr);color:#fff;font-size:13px;font-weight:700;
  cursor:pointer;font-family:'Noto Sans JP',sans-serif;flex-shrink:0;
}
.todo-add:active{opacity:0.85;}

.todo-row{
  display:flex;align-items:center;gap:10px;
  padding:11px 14px;border-radius:12px;margin-bottom:6px;
  background:var(--s1);border:1px solid var(--bd);
}
.todo-check{
  width:22px;height:22px;border-radius:7px;
  border:1.5px solid var(--bd2);background:transparent;
  display:flex;align-items:center;justify-content:center;
  cursor:pointer;flex-shrink:0;transition:all 0.15s;
}
.todo-check.done{background:var(--gr);border-color:var(--gr);}
.todo-check-mark{color:#fff;font-size:12px;font-weight:900;}
.todo-label{flex:1;font-size:13px;color:var(--t);transition:all 0.15s;}
.todo-label.done{color:var(--t3);text-decoration:line-through;}
.todo-del{background:none;border:none;color:var(--t3);font-size:16px;cursor:pointer;padding:2px 4px;}
.todo-del:active{color:#F87171;}

/* bottom tab bar */
.tab-bar{
  position:absolute;bottom:0;left:0;right:0;height:80px;
  background:var(--s1);border-top:1px solid var(--bd);
  display:flex;align-items:flex-start;justify-content:space-around;
  padding-top:12px;flex-shrink:0;
}
.tab-item{display:flex;flex-direction:column;align-items:center;gap:3px;cursor:pointer;padding:0 16px;}
.tab-icon{font-size:22px;line-height:1;}
.tab-label{font-size:10px;font-weight:700;color:var(--t3);}
.tab-item.active .tab-label{color:var(--ac);}

/* ── SCREEN 3: Add/Edit form ── */
.form-scroll{flex:1;overflow-y:auto;padding:0 20px 40px;}
.form-scroll::-webkit-scrollbar{display:none;}

.f-label{font-size:10px;font-weight:700;color:var(--t3);letter-spacing:1.5px;display:block;margin-bottom:6px;margin-top:18px;}
.f-input{
  width:100%;padding:13px 14px;border-radius:12px;
  border:1px solid var(--bd2);background:var(--s2);
  color:var(--t);font-size:15px;font-family:'Noto Sans JP',sans-serif;
  outline:none;-webkit-appearance:none;margin:0;
}
.f-input:focus{border-color:var(--ac);}
.f-input::placeholder{color:var(--t3);}

.f-select{
  width:100%;padding:13px 14px;border-radius:12px;
  border:1px solid var(--bd2);background:var(--s2);
  color:var(--t);font-size:14px;font-family:'Noto Sans JP',sans-serif;
  outline:none;appearance:none;cursor:pointer;
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 24 24' fill='none' stroke='%237E8599' stroke-width='2.5'%3E%3Cpath d='M6 9l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:right 14px center;
}
.f-select option{background:#181C26;}

.qt-scroll{overflow-x:auto;padding-bottom:4px;margin-top:8px;}
.qt-scroll::-webkit-scrollbar{height:2px;}
.qt-scroll::-webkit-scrollbar-thumb{background:var(--ac);border-radius:1px;}
.qt-inner{display:flex;gap:6px;width:max-content;}
.qt-pill{
  padding:7px 12px;border-radius:20px;border:1px solid var(--bd2);
  background:var(--s2);color:var(--t2);font-size:12px;font-weight:700;
  cursor:pointer;font-family:'Noto Sans JP',sans-serif;white-space:nowrap;
  transition:all 0.15s;
}
.qt-pill.sel{background:rgba(79,127,255,0.2);border-color:var(--ac);color:var(--ac);}

.time-row{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:8px;}

.cat-grid{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px;}
.cat-pill{
  padding:7px 12px;border-radius:20px;border:1px solid var(--bd2);
  background:var(--s2);color:var(--t2);font-size:12px;font-weight:700;
  cursor:pointer;font-family:'Noto Sans JP',sans-serif;white-space:nowrap;
}

.staff-grid{display:grid;grid-template-columns:repeat(4,1fr);gap:6px;margin-top:8px;}
.staff-pill{
  padding:9px 4px;border-radius:10px;border:1px solid var(--bd2);
  background:var(--s2);color:var(--t2);font-size:11px;font-weight:700;
  cursor:pointer;text-align:center;font-family:'Noto Sans JP',sans-serif;
  transition:all 0.15s;
}
.staff-pill.sel{background:rgba(79,127,255,0.2);border-color:var(--ac);color:var(--ac);}

.save-btn{
  margin:24px 20px 0;padding:16px;border-radius:16px;border:none;
  background:var(--ac);color:#fff;font-size:16px;font-weight:700;
  cursor:pointer;width:calc(100% - 40px);font-family:'Noto Sans JP',sans-serif;
  transition:background 0.15s;flex-shrink:0;
}
.save-btn:active{background:var(--ac2);}

/* Event detail sheet */
.sheet-overlay{
  position:absolute;inset:0;background:rgba(0,0,0,0.6);
  z-index:50;display:flex;align-items:flex-end;
  animation:fadeIn 0.2s ease;
}
@keyframes fadeIn{from{opacity:0}to{opacity:1}}
.sheet{
  background:var(--s1);border-radius:24px 24px 0 0;
  padding:20px 20px 40px;width:100%;
  animation:slideUp 0.25s cubic-bezier(.4,0,.2,1);
  border-top:1px solid var(--bd2);
}
@keyframes slideUp{from{transform:translateY(100%)}to{transform:translateY(0)}}
.sheet-handle{width:36px;height:4px;border-radius:2px;background:var(--bd2);margin:0 auto 18px;}
.sheet-title{font-size:18px;font-weight:900;color:var(--t);margin-bottom:6px;}
.sheet-meta{font-size:13px;color:var(--t2);margin-bottom:4px;}
.sheet-actions{display:flex;gap:10px;margin-top:20px;}
.sheet-btn{flex:1;padding:13px;border-radius:13px;font-size:14px;font-weight:700;cursor:pointer;font-family:'Noto Sans JP',sans-serif;border:none;}
.sheet-edit{background:var(--s3);color:var(--t);}
.sheet-del{background:rgba(239,68,68,0.15);color:#F87171;}
`;

// ── メイン ────────────────────────────────────────────
export default function App() {
  const today = todayStr();
  const [screen, setScreen] = useState("cal");
  const [current, setCurrent] = useState(new Date());
  const [selectedDate, setSelectedDate] = useState(today);

  // ── localStorage 永続化 ──
  const [events, setEventsRaw] = useState(() => {
    try { const s = localStorage.getItem("wcal_events"); return s ? JSON.parse(s) : []; }
    catch { return []; }
  });
  const [todos, setTodosRaw] = useState(() => {
    try { const s = localStorage.getItem("wcal_todos"); return s ? JSON.parse(s) : {}; }
    catch { return {}; }
  });
  const nextId     = useRef(parseInt(localStorage.getItem("wcal_nextId") || "300"));
  const todoNextId = useRef(parseInt(localStorage.getItem("wcal_todoNextId") || "1000"));

  function setEvents(val) {
    setEventsRaw(prev => {
      const next = typeof val === "function" ? val(prev) : val;
      try { localStorage.setItem("wcal_events", JSON.stringify(next)); } catch {}
      return next;
    });
  }
  function setTodos(val) {
    setTodosRaw(prev => {
      const next = typeof val === "function" ? val(prev) : val;
      try { localStorage.setItem("wcal_todos", JSON.stringify(next)); } catch {}
      return next;
    });
  }

  const [todoInput, setTodoInput] = useState("");
  const [form, setForm] = useState(emptyForm());
  const [editEv, setEditEv] = useState(null);
  const [selQt, setSelQt] = useState(null);
  const [sheet, setSheet] = useState(null);

  const year = current.getFullYear(), month = current.getMonth();
  const firstDow = new Date(year,month,1).getDay();
  const daysInMonth = new Date(year,month+1,0).getDate();
  const cells = [];
  for(let i=0;i<firstDow;i++){const d=new Date(year,month,1-firstDow+i);cells.push({date:d,cur:false});}
  for(let d=1;d<=daysInMonth;d++) cells.push({date:new Date(year,month,d),cur:true});
  while(cells.length%7!==0){const last=cells[cells.length-1].date;const n=new Date(last);n.setDate(last.getDate()+1);cells.push({date:n,cur:false});}

  function getEvs(ds){return events.filter(e=>e.date===ds).sort((a,b)=>a.startTime.localeCompare(b.startTime));}
  function openDay(ds){setSelectedDate(ds);setTodoInput("");setScreen("day");}
  function openForm(date,ev=null){
    setEditEv(ev);
    setForm(ev?{...ev}:emptyForm(date||selectedDate));
    setSelQt(null);
    setScreen("form");
  }
  function saveEvent(){
    const newId = editEv ? editEv.id : nextId.current++;
    if (!editEv) { try { localStorage.setItem("wcal_nextId", String(nextId.current)); } catch {} }
    const ev={...form,
      client:form.client==="その他"?(form.clientOther||"その他"):form.client,
      category:form.category==="その他"?(form.categoryOther||"その他"):form.category,
      id:newId
    };
    if(editEv) setEvents(prev=>prev.map(e=>e.id===editEv.id?ev:e));
    else setEvents(prev=>[...prev,ev]);
    setScreen("day");
  }
  function delEvent(id){setEvents(events.filter(e=>e.id!==id));setSheet(null);}
  function toggleStaff(s){setForm(f=>({...f,staff:f.staff.includes(s)?f.staff.filter(x=>x!==s):[...f.staff,s]}));}

  function addTodo(){
    const text=todoInput.trim(); if(!text) return;
    const tid=todoNextId.current++;
    try{localStorage.setItem("wcal_todoNextId",String(todoNextId.current));}catch{}
    setTodos(p=>({...p,[selectedDate]:[...(p[selectedDate]||[]),{id:tid,text,done:false}]}));
    setTodoInput("");
  }
  function toggleTodo(id){setTodos(p=>({...p,[selectedDate]:(p[selectedDate]||[]).map(t=>t.id===id?{...t,done:!t.done}:t)}));}
  function delTodo(id){setTodos(p=>({...p,[selectedDate]:(p[selectedDate]||[]).filter(t=>t.id!==id)}));}

  const selDateObj = selectedDate ? new Date(selectedDate.replace(/-/g,"/")) : new Date();
  const selDow = WEEK_JA[selDateObj.getDay()];

  // real clock
  const [nowTime, setNowTime] = useState(() => new Date().toTimeString().slice(0,5));
  useEffect(()=>{ const id=setInterval(()=>setNowTime(new Date().toTimeString().slice(0,5)),10000); return()=>clearInterval(id); },[]);

  function screenClass(name){ return `screen ${screen===name?"visible":screen==="cal"&&name==="day"?"hidden-right":screen==="form"&&name==="cal"?"hidden-left":screen==="form"&&name==="day"?"hidden-left":"hidden-right"}`; }

  return (
    <>
      <style>{S}</style>
      <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"#060709"}}>
        <div className="shell">

          {/* ═══ SCREEN 1: Calendar ═══ */}
          <div className={screenClass("cal")}>
            <div className="status-bar">
              <span className="status-time">{nowTime}</span>
              <div className="status-icons">
                <span className="status-icon">▲</span>
                <span className="status-icon">WiFi</span>
                <span className="status-icon">🔋</span>
              </div>
            </div>

            <div className="cal-header">
              <div className="cal-month-nav">
                <button className="cal-nav-arrow" onClick={()=>setCurrent(new Date(year,month-1,1))}>‹</button>
                <div className="cal-month-label">{year}年 {MONTH_JA[month]}</div>
                <button className="cal-nav-arrow" onClick={()=>setCurrent(new Date(year,month+1,1))}>›</button>
              </div>
              <button className="today-pill" onClick={()=>{const t=new Date();setCurrent(t);openDay(fmt(t));}}>今日</button>
            </div>

            <div className="week-row">
              {WEEK_JA.map((d,i)=><div key={i} className={`week-head${i===0?" s":i===6?" sa":""}`}>{d}</div>)}
            </div>

            <div className="cal-grid">
              {Array.from({length:Math.ceil(cells.length/7)},(_,wi)=>(
                <div key={wi} className="month-row">
                  {cells.slice(wi*7,wi*7+7).map(({date,cur},di)=>{
                    const ds=fmt(date), dow=date.getDay();
                    const dayEvs=getEvs(ds);
                    const dayTodos=todos[ds]||[];
                    const isT=ds===today, isSel=ds===selectedDate;
                    return (
                      <div key={di} className={`day-cell${!cur?" other":""}${isSel?" sel":""}`}
                        onClick={()=>openDay(ds)}>
                        <div className={`day-num${isT?" today":dow===0?" sun":dow===6?" sat":""}`}>{date.getDate()}</div>
                        <div className="day-dots">
                          {dayEvs.slice(0,3).map(ev=>(
                            <div key={ev.id} className="day-dot" style={{background:cc(ev.category).dot}}/>
                          ))}
                        </div>
                        {dayTodos.length>0 && (
                          <div className="todo-indicator">
                            ✓{dayTodos.filter(t=>t.done).length}/{dayTodos.length}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
            </div>

            <button className="fab" onClick={()=>openForm(today)}>＋</button>

            <div className="tab-bar">
              <div className="tab-item active"><div className="tab-icon">📅</div><div className="tab-label" style={{color:"var(--ac)"}}>カレンダー</div></div>
              <div className="tab-item"><div className="tab-icon">📋</div><div className="tab-label">TODO</div></div>
            </div>
          </div>

          {/* ═══ SCREEN 2: Day Detail ═══ */}
          <div className={screenClass("day")}>
            <div className="status-bar">
              <span className="status-time">{nowTime}</span>
              <div className="status-icons"><span className="status-icon">🔋</span></div>
            </div>
            <div className="nav-top">
              <button className="nav-btn-icon" onClick={()=>setScreen("cal")}>‹</button>
              <div className="nav-title">{selectedDate ? `${selDateObj.getMonth()+1}月${selDateObj.getDate()}日（${selDow}）` : ""}</div>
              <button className="nav-btn-text" onClick={()=>openForm(selectedDate)}>＋ 追加</button>
            </div>

            <div className="day-body">
              {/* 予定 */}
              <div className="section-header">
                <div className="section-title">予定</div>
                <div style={{fontSize:11,color:"var(--t3)"}}>
                  {getEvs(selectedDate).length}件
                </div>
              </div>
              {getEvs(selectedDate).length===0
                ? <div className="no-item">予定なし</div>
                : getEvs(selectedDate).map(ev=>{
                    const c=cc(ev.category);
                    return (
                      <div key={ev.id} className="event-card" onClick={()=>setSheet(ev)}>
                        <div className="event-bar" style={{background:c.dot}}/>
                        <div className="event-info">
                          <div className="event-card-title">{ev.client}{ev.title?` — ${ev.title}`:""}</div>
                          <div className="event-card-meta">🕐 {ev.startTime} – {ev.endTime}</div>
                          {ev.staff&&ev.staff.length>0&&<div className="event-card-meta">👤 {ev.staff.join("・")}</div>}
                          <div className="event-card-cat" style={{background:c.bg,color:c.dot}}>{ev.category}</div>
                        </div>
                      </div>
                    );
                  })
              }

              {/* TODO */}
              <div className="section-header" style={{marginTop:8}}>
                <div className="section-title">TODO</div>
                {(todos[selectedDate]||[]).length>0 &&
                  <div style={{fontSize:11,color:"var(--gr)",fontWeight:700}}>
                    {(todos[selectedDate]||[]).filter(t=>t.done).length}/{(todos[selectedDate]||[]).length} 完了
                  </div>
                }
              </div>
              <div className="todo-input-wrap">
                <input className="todo-input" placeholder="タスクを追加..." value={todoInput}
                  onChange={e=>setTodoInput(e.target.value)}
                  onKeyDown={e=>e.key==="Enter"&&addTodo()}/>
                <button className="todo-add" onClick={addTodo}>追加</button>
              </div>
              {(todos[selectedDate]||[]).length===0
                ? <div className="no-item" style={{paddingTop:8}}>タスクなし</div>
                : (todos[selectedDate]||[]).map(t=>(
                    <div key={t.id} className="todo-row">
                      <div className={`todo-check${t.done?" done":""}`} onClick={()=>toggleTodo(t.id)}>
                        {t.done&&<span className="todo-check-mark">✓</span>}
                      </div>
                      <div className={`todo-label${t.done?" done":""}`}>{t.text}</div>
                      <button className="todo-del" onClick={()=>delTodo(t.id)}>✕</button>
                    </div>
                  ))
              }
            </div>

            {/* Event detail sheet */}
            {sheet && (
              <div className="sheet-overlay" onClick={()=>setSheet(null)}>
                <div className="sheet" onClick={e=>e.stopPropagation()}>
                  <div className="sheet-handle"/>
                  <div style={{display:"flex",alignItems:"center",gap:8,marginBottom:10}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:cc(sheet.category).dot}}/>
                    <span style={{fontSize:11,fontWeight:700,color:cc(sheet.category).dot,letterSpacing:1}}>{sheet.category}</span>
                  </div>
                  <div className="sheet-title">{sheet.client}{sheet.title?` — ${sheet.title}`:""}</div>
                  <div className="sheet-meta">🕐 {sheet.startTime} – {sheet.endTime}</div>
                  {sheet.staff&&sheet.staff.length>0&&<div className="sheet-meta">👤 {sheet.staff.join("・")}</div>}
                  <div className="sheet-actions">
                    <button className="sheet-btn sheet-edit" onClick={()=>{setSheet(null);openForm(sheet.date,sheet);}}>編集</button>
                    <button className="sheet-btn sheet-del" onClick={()=>delEvent(sheet.id)}>削除</button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ═══ SCREEN 3: Form ═══ */}
          <div className={screenClass("form")}>
            <div className="status-bar">
              <span className="status-time">{nowTime}</span>
              <div className="status-icons"><span className="status-icon">🔋</span></div>
            </div>
            <div className="nav-top">
              <button className="nav-btn-text" style={{color:"var(--t2)"}} onClick={()=>setScreen("day")}>キャンセル</button>
              <div className="nav-title">{editEv?"予定を編集":"新しい予定"}</div>
              <button className="nav-btn-text" onClick={saveEvent}>保存</button>
            </div>

            <div className="form-scroll">
              <label className="f-label">タイトル</label>
              <input className="f-input" placeholder="例：キックオフMTG..." value={form.title}
                onChange={e=>setForm({...form,title:e.target.value})}/>

              <label className="f-label">クライアント</label>
              <select className="f-select" value={form.client} onChange={e=>setForm({...form,client:e.target.value})}>
                {CLIENT_OPTIONS.map(c=><option key={c} value={c}>{c}</option>)}
              </select>
              {form.client==="その他"&&(
                <input className="f-input" style={{marginTop:8}} placeholder="クライアント名を入力"
                  value={form.clientOther} onChange={e=>setForm({...form,clientOther:e.target.value})}/>
              )}

              <label className="f-label">日付</label>
              <input type="date" className="f-input" value={form.date}
                onChange={e=>setForm({...form,date:e.target.value})}/>

              <label className="f-label">クイック時間（9:00〜19:00）</label>
              <div className="qt-scroll">
                <div className="qt-inner">
                  {QUICK_TIMES.map(qt=>(
                    <button key={qt.label} className={`qt-pill${selQt===qt.label?" sel":""}`}
                      onClick={()=>{setSelQt(qt.label);setForm(f=>({...f,startTime:qt.start,endTime:qt.end}));}}>
                      {qt.label}
                    </button>
                  ))}
                </div>
              </div>
              <div className="time-row">
                <div>
                  <label className="f-label" style={{marginTop:10}}>開始</label>
                  <input type="time" className="f-input" value={form.startTime}
                    onChange={e=>{setForm({...form,startTime:e.target.value});setSelQt(null);}}/>
                </div>
                <div>
                  <label className="f-label" style={{marginTop:10}}>終了</label>
                  <input type="time" className="f-input" value={form.endTime}
                    onChange={e=>{setForm({...form,endTime:e.target.value});setSelQt(null);}}/>
                </div>
              </div>

              <label className="f-label">カテゴリ</label>
              <div className="cat-grid">
                {CATEGORY_OPTIONS.map(c=>{
                  const sel=form.category===c, col=cc(c);
                  return (
                    <button key={c} className="cat-pill"
                      style={sel?{background:col.bg,borderColor:col.dot,color:col.dot}:{}}
                      onClick={()=>setForm({...form,category:c})}>{c}</button>
                  );
                })}
              </div>
              {form.category==="その他"&&(
                <input className="f-input" style={{marginTop:8}} placeholder="カテゴリ名を入力"
                  value={form.categoryOther} onChange={e=>setForm({...form,categoryOther:e.target.value})}/>
              )}

              <label className="f-label">担当（複数選択可）</label>
              <div className="staff-grid">
                {STAFF_OPTIONS.map(s=>(
                  <button key={s} className={`staff-pill${form.staff.includes(s)?" sel":""}`}
                    onClick={()=>toggleStaff(s)}>{s}</button>
                ))}
              </div>
            </div>

            <button className="save-btn" onClick={saveEvent}>
              {editEv?"保存する":"追加する"}
            </button>
          </div>

        </div>
      </div>
    </>
  );
}
