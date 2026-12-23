/* PIXEL JAZZ BAR — shared Supabase backend */
const config = window.MERRY_CONFIG || {};
if (!window.supabase || !config.SUPABASE_URL || !config.SUPABASE_ANON_KEY || config.SUPABASE_URL.includes("YOUR-PROJECT")) {
  alert("config.js에 Supabase URL과 anon public key를 설정해 주세요.");
  throw new Error("Supabase configuration missing");
}
const sb = window.supabase.createClient(config.SUPABASE_URL, config.SUPABASE_ANON_KEY);
const $ = id => document.getElementById(id);
function message(id, text, error=false) { const el=$(id); if(el){el.textContent=text;el.style.color=error?"#a33b3b":"#526b58";} }
function loading(button,on,label){if(button){button.disabled=on;button.textContent=on?"전송 중...":label;}}
function togglePanel(openId,closeId){const open=$(openId),close=$(closeId);if(open){open.hidden=false;open.classList.remove("hidden");open.scrollIntoView({behavior:"smooth",block:"start"});}if(close){close.hidden=true;close.classList.add("hidden");}}
function initializeForms(){
  $("openDaily")?.addEventListener("click",()=>togglePanel("dailyForm","worryForm"));
  $("openWorry")?.addEventListener("click",()=>togglePanel("worryForm","dailyForm"));
  $("cancelDaily")?.addEventListener("click",()=>{const p=$("dailyForm");if(p)p.hidden=true;$("dailySubmitForm")?.reset();message("dailyResult","");});
  $("cancelWorry")?.addEventListener("click",()=>{const p=$("worryForm");if(p)p.hidden=true;$("worrySubmitForm")?.reset();message("worryResult","");});
  $("dailySubmitForm")?.addEventListener("submit",async e=>{
    e.preventDefault();const form=e.currentTarget,txt=$("dailyMessage").value.trim(),btn=form.querySelector('[type=submit]');
    if(!txt){message("dailyResult","편지 내용을 입력해 주세요.",true);return;}
    if(txt.length>3000){message("dailyResult","편지는 3000자 이하로 작성해 주세요.",true);return;}
    loading(btn,true,"편지 보내기");message("dailyResult","");
    try{const {error}=await sb.from("letters").insert({category:"daily",message:txt});if(error)throw error;form.reset();message("dailyResult","편지가 도착했습니다. 감사합니다.");}
    catch(err){console.error(err);message("dailyResult","편지를 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",true);}
    finally{loading(btn,false,"편지 보내기");}
  });
  $("worrySubmitForm")?.addEventListener("submit",async e=>{
    e.preventDefault();const form=e.currentTarget,btn=form.querySelector('[type=submit]');
    const values={nickname_server:$("unicornNickname").value.trim(),request_type:$("requestType").value,condition1:$("condition1").value.trim(),condition2:$("condition2").value.trim(),condition3:$("condition3").value.trim(),hidden_condition:$("hiddenCondition").value.trim()};
    if(Object.values(values).some(v=>!v)){message("worryResult","모든 항목을 입력해 주세요.",true);return;}
    if(!["금주","흙주","다 주세요!"].includes(values.request_type)){message("worryResult","신청 종류를 확인해 주세요.",true);return;}
    loading(btn,true,"신청 보내기");message("worryResult","");
    try{const {error}=await sb.from("unicorn_applications").insert(values);if(error)throw error;form.reset();message("worryResult","신청이 정상적으로 도착했습니다.");}
    catch(err){console.error(err);message("worryResult","신청을 보내지 못했습니다. 잠시 후 다시 시도해 주세요.",true);}
    finally{loading(btn,false,"신청 보내기");}
  });
}
function safeUrl(value){try{const u=new URL(value);return ["https:","http:"].includes(u.protocol)?u.href:null;}catch{return null;}}
async function loadPublicLinks(){
  const container=$("publicLinks");if(!container)return;
  const {data,error}=await sb.from("site_links").select("id,title,url").order("created_at",{ascending:true});
  if(error){console.error("링크 조회 오류",error);return;}
  $("whiteboardLink")?.classList.add("hidden");$("padletLink")?.classList.add("hidden");
  document.querySelectorAll("#publicLinks .link-card").forEach(el=>el.remove());
  (data||[]).forEach(item=>{
    const url=safeUrl(item.url);if(!url)return;const title=String(item.title||"").trim(),key=title.toLowerCase();
    if(["whiteboard","whiteboard link"].includes(key)){const a=$("whiteboardLink");if(a){a.href=url;a.classList.remove("hidden");}return;}
    if(["padlet","padlet link"].includes(key)){const a=$("padletLink");if(a){a.href=url;a.classList.remove("hidden");}return;}
    const a=document.createElement("a");a.className="link-card";a.href=url;a.target="_blank";a.rel="noopener noreferrer";
    const b=document.createElement("b");b.textContent=title;const s=document.createElement("span");s.textContent="고독한가Bar의 외부 링크";a.append(b,s);container.append(a);
  });
}
function updateQueue(count,updated){$("queuePeople").textContent=count+"명";$("queueStatus").textContent=updated?"마지막 제보: "+new Date(updated).toLocaleString("ko-KR"):"현재 대기 인원 제보가 없습니다.";}
async function loadQueue(){const {data,error}=await sb.from("queue_reports").select("people_count,created_at").order("created_at",{ascending:false}).limit(1);if(error){console.error(error);$("queueStatus").textContent="대기 현황을 불러오지 못했습니다.";return;}if(!data?.length)updateQueue(0,null);else updateQueue(data[0].people_count,data[0].created_at);}
function initializeQueue(){const form=$("queueForm"),input=$("queueCount");if(!form)return;form.addEventListener("submit",async e=>{e.preventDefault();const raw=input.value.trim(),count=Number(raw),btn=form.querySelector('[type=submit]');if(raw===""||!Number.isInteger(count)||count<0||count>1000){message("queueResult","0명부터 1000명까지의 정수를 입력해 주세요.",true);return;}loading(btn,true,"제보");try{const {error}=await sb.from("queue_reports").insert({people_count:count,wait_minutes:0});if(error)throw error;form.reset();message("queueResult","대기 현황이 제보되었습니다.");await loadQueue();}catch(err){console.error(err);message("queueResult","제보에 실패했습니다. 잠시 후 다시 시도해 주세요.",true);}finally{loading(btn,false,"제보");}});}
const MUSIC_URL="https://fzytrixofpamljnztofg.supabase.co/storage/v1/object/public/site-music/1.mp3";
function initializeMusic(){const audio=$("bgMusic"),btn=$("musicToggle"),guide=$("musicGuide");if(!audio||!btn)return;audio.src=MUSIC_URL;audio.loop=true;audio.preload="auto";btn.addEventListener("click",async()=>{try{if(audio.paused)await audio.play();else audio.pause();}catch(e){console.error(e);guide.textContent="음악 재생에 실패했습니다.";}});audio.addEventListener("play",()=>{btn.textContent="Ⅱ PAUSE";guide.textContent="NOW PLAYING";});audio.addEventListener("pause",()=>{btn.textContent="▶ PLAY";guide.textContent="PAUSED";});audio.addEventListener("error",()=>{guide.textContent="음악 파일을 불러오지 못했습니다.";});}
async function init(){initializeForms();initializeQueue();initializeMusic();await Promise.all([loadPublicLinks(),loadQueue()]);setInterval(loadQueue,30000);}
document.addEventListener("DOMContentLoaded",init);
