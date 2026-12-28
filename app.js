const COLORS={Breakfast:"#e99ab8",Lunch:"#f3d66d",Dinner:"#a9c59c",Snacks:"#a9c9ed"};
const MEALS=Object.keys(COLORS);
const $=id=>document.getElementById(id);
const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let entries=load("morrow_food",[]);
let activities=load("morrow_activities",[]);
let measurements=load("morrow_measurements",{});
let goal=Number(load("morrow_goal",2000));
let plans=load("morrow_plans",[]);
let shopping=load("morrow_shopping","");
const save=(key,value)=>localStorage.setItem(key,JSON.stringify(value));
const fmt=n=>Number(n||0).toLocaleString("en-AU");
function dateLabel(){return new Date().toLocaleDateString("en-AU",{weekday:"long",day:"numeric",month:"long"});}
$("todayDate").textContent=dateLabel();
function totals(){return Object.fromEntries(MEALS.map(m=>[m,entries.filter(e=>e.meal===m).reduce((s,e)=>s+Number(e.calories),0)]));}
function total(){return entries.reduce((s,e)=>s+Number(e.calories),0);}
function updateHome(){let t=total(),pct=Math.min(100,goal?Math.round(t/goal*100):0);$("todayCalories").textContent=fmt(t);$("remainingCalories").textContent=fmt(Math.max(0,goal-t));$("ringPercent").textContent=pct+"%";$("dailyRing").style.setProperty("--progress",pct+"%");}
function renderFood(){
 const sums=totals(),t=total();$("pieTotal").textContent=fmt(t);$("chartTotalLabel").textContent=fmt(t)+" kcal";$("foodGoalLabel").textContent=fmt(goal);$("calorieGoal").value=goal;
 let start=0,parts=[];MEALS.forEach(m=>{let deg=t?sums[m]/t*360:0;parts.push(`${COLORS[m]} ${start}deg ${start+deg}deg`);start+=deg;});
 $("mealPie").style.background=t?`conic-gradient(${parts.join(",")})`:"conic-gradient(#eee7e2 0deg 360deg)";
 $("mealLegend").innerHTML=MEALS.map(m=>`<div class="legend-row"><i class="legend-dot" style="background:${COLORS[m]}"></i><span>${m}</span><b>${t?Math.round(sums[m]/t*100):0}%</b></div>`).join("");
 $("mealCards").innerHTML=MEALS.map(m=>{let items=entries.filter(e=>e.meal===m);return `<button class="meal-card" data-meal="${m}"><i class="meal-color" style="background:${COLORS[m]}"></i><span class="meal-info"><b>${m}</b><small>${items.length?items.length+" item"+(items.length===1?"":"s"):"Nothing logged yet"}</small></span><span class="meal-kcal">${fmt(sums[m])} kcal　›</span></button>`}).join("");
 document.querySelectorAll("[data-meal]").forEach(b=>b.addEventListener("click",()=>showMeal(b.dataset.meal)));
 updateHome();
}
function showMeal(meal){let items=entries.filter(e=>e.meal===meal);$("mealDialogTitle").textContent=meal;$("mealDialogItems").innerHTML=items.length?items.map(e=>`<div class="food-entry"><span>${escapeHtml(e.name)}</span><b>${fmt(e.calories)} kcal</b><button data-delete="${e.id}">Remove</button></div>`).join(""):`<p class="muted">No foods logged for ${meal.toLowerCase()} yet.</p>`;$("mealDialog").showModal();document.querySelectorAll("[data-delete]").forEach(b=>b.addEventListener("click",()=>{entries=entries.filter(e=>e.id!==b.dataset.delete);save("morrow_food",entries);$("mealDialog").close();renderFood();}));}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function showTab(tab){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+tab));document.querySelectorAll(".nav-item").forEach(b=>b.classList.toggle("selected",b.dataset.tab===tab));if(tab==="food")renderFood();}
document.querySelectorAll(".nav-item").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));
document.querySelectorAll("[data-go]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.go)));
function openFood(){ $("foodDialog").showModal(); }
$("addFoodTop").addEventListener("click",openFood);
$("foodForm").addEventListener("submit",e=>{e.preventDefault();let name=$("foodName").value.trim(),cal=Number($("foodCalories").value),meal=$("foodMeal").value;if(!name||!Number.isFinite(cal)||cal<0)return;entries.push({id:Date.now().toString(),name,calories:cal,meal});save("morrow_food",entries);$("foodDialog").close();$("foodForm").reset();renderFood();});
$("closeMealDialog").addEventListener("click",()=>$("mealDialog").close());
$("calorieGoal").addEventListener("change",e=>{let n=Number(e.target.value);if(n>=500&&n<=6000){goal=n;save("morrow_goal",goal);renderFood();}});
$("addActivity").addEventListener("click",()=>{let name=$("activityName").value.trim(),minutes=Number($("activityMinutes").value);if(!name||minutes<1)return;activities.unshift({name,minutes,date:new Date().toLocaleDateString("en-AU")});save("morrow_activities",activities);$("activityName").value="";$("activityMinutes").value="";renderActivities();});
function renderActivities(){$("activityList").innerHTML=activities.length?activities.map(a=>`<div class="meal-card"><span class="meal-info"><b>${escapeHtml(a.name)}</b><small>${a.date}</small></span><b class="meal-kcal">${a.minutes} min</b></div>`).join(""):`<p class="muted">Your activities will appear here.</p>`;}
$("saveMeasurements").addEventListener("click",()=>{let keys=["height","weight","goalWeight","chest","waist","hips","thigh","arm"];keys.forEach(k=>{let v=$(k).value;if(v!=="")measurements[k]=Number(v)});measurements.savedAt=new Date().toLocaleDateString("en-AU");save("morrow_measurements",measurements);$("measurementStatus").textContent="Saved on this device · "+measurements.savedAt;renderHistory();});

function updateSilhouettes(){
 const current=$("currentSilhouette"), target=$("goalSilhouette");
 const n=k=>Number(measurements[k]||$(k)?.value||0);
 const chest=n("chest"),waist=n("waist"),hips=n("hips"),weight=n("weight"),goalWeight=n("goalWeight");
 // Proportions are illustrative only: measurements gently alter width, not body-fat distribution.
 const base=(chest&&waist&&hips)?(chest+waist+hips)/3:0;
 const currentScale=base?Math.max(.82,Math.min(1.22,base/112)):1;
 const goalScale=(weight>0&&goalWeight>0)?Math.max(.72,Math.min(1,currentScale*Math.sqrt(goalWeight/weight))):currentScale*.92;
 if(current)current.setAttribute("transform",`translate(65 0) scale(${currentScale.toFixed(3)} 1) translate(-65 0)`);
 if(target)target.setAttribute("transform",`translate(65 0) scale(${goalScale.toFixed(3)} 1) translate(-65 0)`);
}

function initMeasurements(){["height","weight","goalWeight","chest","waist","hips","thigh","arm"].forEach(k=>{if(measurements[k]!=null)$(k).value=measurements[k]});if(measurements.savedAt)$("measurementStatus").textContent="Last saved "+measurements.savedAt;renderHistory();updateSilhouettes();}
function renderHistory(){$("measurementHistory").textContent=measurements.savedAt?`Last check-in · ${measurements.savedAt} · Weight ${measurements.weight??"—"} kg · Waist ${measurements.waist??"—"} cm · Hips ${measurements.hips??"—"} cm`:"Your first check-in will appear here.";}
$("addPlan").addEventListener("click",()=>{let idea=prompt("What meal would you like to plan?");if(idea&&idea.trim()){plans.push(idea.trim());save("morrow_plans",plans);renderPlans();}});
function renderPlans(){$("planList").innerHTML=plans.map((p,i)=>`<div class="plan-row">♡　${escapeHtml(p)} <button class="text-button" data-plan-delete="${i}">Remove</button></div>`).join("")||`<p class="muted">Your planned meals will appear here.</p>`;document.querySelectorAll("[data-plan-delete]").forEach(b=>b.addEventListener("click",()=>{plans.splice(Number(b.dataset.planDelete),1);save("morrow_plans",plans);renderPlans();}));}
$("shoppingNotes").value=shopping;$("saveShopping").addEventListener("click",()=>{shopping=$("shoppingNotes").value;save("morrow_shopping",shopping);$("saveShopping").textContent="Saved ✓";setTimeout(()=>$("saveShopping").textContent="Save shopping list",1500);});
renderFood();renderActivities();renderPlans();initMeasurements();
if("serviceWorker" in navigator && location.protocol.startsWith("http"))window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));

let lastScroll=window.scrollY;let scrollTick=false;
window.addEventListener("scroll",()=>{if(scrollTick)return;scrollTick=true;requestAnimationFrame(()=>{const y=window.scrollY;const nav=document.querySelector(".bottom-nav");const focused=document.activeElement&&["INPUT","TEXTAREA","SELECT"].includes(document.activeElement.tagName);if(nav&&!focused){if(y>lastScroll+5&&y>100)nav.classList.add("nav-hidden");else if(y<lastScroll-5)nav.classList.remove("nav-hidden");}lastScroll=y;scrollTick=false;});},{passive:true});
document.querySelectorAll("input,textarea,select").forEach(el=>{el.addEventListener("focus",()=>document.querySelector(".bottom-nav")?.classList.add("nav-hidden"));el.addEventListener("blur",()=>document.querySelector(".bottom-nav")?.classList.remove("nav-hidden"));});
