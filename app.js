/* ===== Data ===== */
const DISHES = [
  {id:1,name:"Paneer Tikka Pizza",place:"Oven Beats",price:249,emoji:"🍕",cat:"Pizza",veg:true, c1:"#b8655a",c2:"#c4925c"},
  {id:2,name:"Chicken Biryani",place:"Dum Studio",price:229,emoji:"🍛",cat:"Biryani",veg:false,c1:"#c4925c",c2:"#9a5f78"},
  {id:3,name:"Masala Dosa",place:"South Side",price:99,emoji:"🥞",cat:"South Indian",veg:true, c1:"#5b7f99",c2:"#8db5a0"},
  {id:4,name:"Smash Burger",place:"Bun Republic",price:179,emoji:"🍔",cat:"Burgers",veg:false,c1:"#6f648c",c2:"#b8655a"},
  {id:5,name:"Veg Hakka Noodles",place:"Wok Remix",price:149,emoji:"🍜",cat:"Chinese",veg:true, c1:"#9a5f78",c2:"#6f648c"},
  {id:6,name:"Green Power Bowl",place:"Leaf Notes",price:199,emoji:"🥗",cat:"Healthy",veg:true, c1:"#5f8670",c2:"#b7c394"},
  {id:7,name:"Choco Lava Cake",place:"Sweet Drop",price:119,emoji:"🍰",cat:"Desserts",veg:true, c1:"#7d526a",c2:"#c4925c"},
  {id:8,name:"Mango Shake",place:"Sip Track",price:89,emoji:"🥤",cat:"Drinks",veg:true, c1:"#c2a061",c2:"#b77a5e"}
];
const CATS = [["Pizza","🍕","#96514f"],["Biryani","🍛","#8f6a48"],["Burgers","🍔","#625b85"],["South Indian","🥞","#4c6d88"],
              ["Chinese","🍜","#855269"],["Healthy","🥗","#4f7560"],["Desserts","🍰","#7d526a"],["Drinks","🥤","#4a707a"]];
const STEPS = ["Order confirmed","Being cooked","Picked up by rider","Arriving at your door"];

/* ===== State ===== */
const state = {screen:"home", cart:{2:1,8:2}, likes:new Set([2]), filter:"All", query:"", step:1, paused:false};

const load = () => { try { return JSON.parse(localStorage.getItem("crave-user")) || null; } catch { return null; } };
const save = () => { try { localStorage.setItem("crave-user", JSON.stringify(state.user)); } catch {} };
state.user = load(); state.prev = "home"; state.saved = false;
const esc = s => String(s ?? "").replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
const LOGO = `<img class="logo" src="logo.svg" alt="Crave logo">`;
const user = () => state.user || {name:"Guest", address:"Hostel Block"};
const byId  = id => DISHES.find(d => d.id === +id);
const count = () => Object.values(state.cart).reduce((a,b) => a+b, 0);
const total = () => Object.entries(state.cart).reduce((s,[id,q]) => s + byId(id).price*q, 0);

/* ===== Reusable pieces ===== */
const art = (d, cls="") => `<div class="art ${cls}" style="--c1:${d.c1};--c2:${d.c2}"><span>${d.emoji}</span></div>`;

function dishRow(d){
  const q = state.cart[d.id] || 0, liked = state.likes.has(d.id);
  return `<div class="dish">${art(d)}
    <button class="btn-icon heart ${liked?"liked":""}" data-act="like" data-id="${d.id}" aria-label="Save ${d.name}" aria-pressed="${liked}">${liked?"♥":"♡"}</button>
    <b>${d.name}</b><div class="sub">${d.veg?"🟢":"🔴"} ${d.place}</div>
    <b class="price">₹${d.price}</b>
    ${q ? `<div class="stepper"><button data-act="remove" data-id="${d.id}" aria-label="Remove one ${d.name}">−</button>
        <b aria-live="polite">${q}</b><button data-act="add" data-id="${d.id}" aria-label="Add one more ${d.name}">+</button></div>`
      : `<button class="add" data-act="add" data-id="${d.id}" aria-label="Add ${d.name} to cart">+ Add to cart</button>`}
  </div>`;
}
const grid = list => `<div class="grid">${list.map(dishRow).join("")}</div>`;
const chips = list => `<div class="chips">${list.map(c =>
  `<button class="chip ${state.filter===c?"on":""}" data-act="filter" data-val="${c}">${c}</button>`).join("")}</div>`;

const applyFilter = list => list.filter(d =>
  state.filter==="All" || (state.filter==="Veg only" && d.veg) || (state.filter==="Under ₹150" && d.price<150));

function searchResults(){
  const q = state.query.trim().toLowerCase();
  if(!q) return `<h2>Pick a lane</h2><div class="tiles">${CATS.map(([n,e,c]) =>
    `<button class="tile" style="--c1:${c}" data-act="cat" data-val="${n}"><span>${n}</span><i>${e}</i></button>`).join("")}</div>`;
  const hits = DISHES.filter(d => `${d.name} ${d.place} ${d.cat}`.toLowerCase().includes(q));
  return hits.length ? `<h2>Top results</h2>${grid(hits)}`
    : `<div class="empty">No dishes match that yet.<br>Try "pizza" or "dosa".</div>`;
}

/* ===== The four screens ===== */
const field = (label,name,type,value,extra="") =>
  `<label class="field">${label}<input name="${name}" type="${type}" value="${esc(value)}" ${extra}></label>`;
const SCREENS = {
  login(){
    return `<div class="login">${LOGO}<h1>Welcome to Crave</h1><div class="sub">Log in to order your mix</div>
      <form data-form="login">
        ${field("Name","name","text","","required maxlength=30 pattern='.*[^ ].*'")}
        ${field("Email","email","email","","required")}
        ${field("Password","password","password","","required minlength=6")}
        <button class="btn-primary block">Log in</button>
        <div class="sub">Demo login: the password is not checked or saved.</div>
      </form></div>`;
  },
  profile(){
    const u = user();
    return `<div class="row"><button class="btn-icon btn-add" data-act="back" aria-label="Go back">‹</button><h1>Your profile</h1></div>
      <form data-form="profile">
        ${field("Name","name","text",u.name,"required maxlength=30 pattern='.*[^ ].*'")}
        ${field("Email","email","email",u.email)}
        ${field("Phone","phone","tel",u.phone,"maxlength=15")}
        ${field("Delivery address","address","text",u.address,"required maxlength=60")}
        <label class="field">Food preference<select name="diet">${["All","Veg only","Under ₹150"].map(o =>
          `<option ${u.diet===o?"selected":""}>${o}</option>`).join("")}</select></label>
        <button class="btn-primary block">${state.saved?"Saved ✓":"Save changes"}</button>
      </form>
      <button class="btn-ghost cancel" data-act="logout">Log out</button>`;
  },
  home(){
    return `<div class="row">${LOGO}<div class="grow"><div class="sub">📍 ${esc(user().address)}</div><h1>What's your mood?</h1></div><button class="avatar" data-act="go" data-val="profile" aria-label="Your profile">${esc(user().name[0].toUpperCase())}</button></div>
      <div class="stories">${CATS.map(([n,e,c]) =>
        `<button data-act="story" data-val="${n}"><i style="--c1:${c}">${e}</i><small>${n}</small></button>`).join("")}</div>
      <div class="hero art" style="--c1:#b8655a;--c2:#6f648c"><span>🍱</span><h2>Lunch Mix</h2><div class="sub">Picked for you · 25–30 min</div>
        <button class="btn-primary" data-act="open">▶ Open mix</button></div>
      ${chips(["All","Veg only","Under ₹150"])}
      <h2>On repeat near you</h2>${grid(applyFilter(DISHES).slice(0,4))}`;
  },
  search(){
    return `<h1>Search</h1>
      <label class="searchbox">🔍<input type="search" placeholder="What do you want to eat?" aria-label="Search food"></label>
      <div class="results">${searchResults()}</div>`;
  },
  menu(){
    return `<div class="row"><button class="btn-icon btn-add" data-act="go" data-val="home" aria-label="Back">‹</button>
        <div class="grow"><h1>Lunch Mix</h1><div class="sub">8 dishes · 25–30 min</div></div>
        ${art({emoji:"🍱",c1:"#b8655a",c2:"#6f648c"},"thumb")}</div>
      <div class="row between" style="margin-top:14px"><button class="btn-ghost" data-act="shuffle">🔀 Surprise me</button>
        <button class="btn-primary" data-act="addmix">▶ Add mix</button></div>
      ${chips(["All","Veg only","Under ₹150"])}
      <div style="margin-top:12px">${grid(applyFilter(DISHES))}</div>`;
  },
  track(){
    if(!count()) return `<div class="empty"><h1>Your queue is empty</h1><p>Add a dish to start an order.</p>
      <button class="btn-primary block" data-act="go" data-val="menu">Browse Lunch Mix</button></div>`;
    const items = Object.entries(state.cart).map(([id,q]) => ({...byId(id),q}));
    const eta = Math.max(2, 28 - state.step*7);
    return `<div class="row between"><button class="btn-icon" data-act="back" aria-label="Go back">‹</button>
        <b>Now delivering</b><span class="spacer"></span></div>
      <div class="eta"><strong>${eta}</strong><span>min away</span></div>
      <div class="bar"><div style="width:${(state.step+1)*25}%"></div></div>
      <div class="route">${STEPS.map((s,i) => `<div class="${i<=state.step?"done":""} ${i===state.step?"now":""}">
        <i>${i===state.step?"🛵":i<state.step?"✓":""}</i><span>${s}</span></div>`).join("")}</div>
      <div class="ticket"><b>Your order · ₹${total()}</b><div class="sub">${items.map(i => `${i.q} × ${i.name}`).join(", ")}</div></div>
      <div class="controls">
        <button class="btn-ghost" data-act="call">📞 Call</button>
        <button class="btn-icon main" data-act="pause" aria-label="Pause or resume live updates">${state.paused?"▶":"❚❚"}</button>
        <button class="btn-ghost" data-act="chat">💬 Chat</button>
      </div>
      <button class="btn-ghost cancel" data-act="clear">Cancel order</button>`;
  }
};
const LABELS = {home:"1. Home",search:"2. Search & categories",menu:"3. Mix",track:"4. Now delivering"};

/* ===== Rendering ===== */
function phone(name){
  const first = count() ? byId(Object.keys(state.cart)[0]) : null;
  const mini = first && !["track","login","profile"].includes(name) ? `<button class="mini" data-act="go" data-val="track" aria-label="Place order and track">
      <b>🛍 ${count()} · ₹${total()}</b></button>` : "";
  const nav = name==="login" ? "" : `<nav class="nav">${[["home","⌂","Home"],["search","⌕","Explore"],["menu","♫","Mix"],["track","◷","Live"]]
    .map(([k,i,t]) => `<button class="${k===name?"on":""}" data-act="go" data-val="${k}"><span>${i}</span>${t}</button>`).join("")}</nav>`;
  return `<figure class="frame"><section class="phone ${name}" data-screen="${name}">
    <div class="scroll">${SCREENS[name]()}</div>${mini}${nav}</section>
    <figcaption>${LABELS[name] || ""}</figcaption></figure>`;
}

function render(){
  const stage = document.getElementById("stage");
  const keep = [...stage.querySelectorAll(".scroll")].map(e => [e.closest(".phone").dataset.screen, e.scrollTop]);
  const names = document.body.dataset.view==="board" ? Object.keys(LABELS) : [state.user ? state.screen : "login"];
  stage.innerHTML = names.map(phone).join("");
  keep.forEach(([n,top]) => { const el = stage.querySelector(`.${n} .scroll`); if(el) el.scrollTop = top; });
  const input = stage.querySelector(".searchbox input");
  if(input) input.value = state.query;           // set as a value, never as HTML
  document.querySelectorAll(".seg button").forEach(b => {
    const key = b.dataset.fid ? "fid" : "view";
    b.classList.toggle("on", b.dataset[key]===document.body.dataset[key]);
  });
}

/* ===== Button logic: one listener, actions chosen by data-act ===== */
const ACTIONS = {
  go:     v => { if(v!==state.screen) state.prev = state.screen; state.screen = v; state.saved = false;
                document.body.dataset.view = "proto"; },
  back:   () => { const to = state.prev===state.screen ? "home" : state.prev; state.prev = "home"; state.screen = to; state.saved = false;
                document.body.dataset.view = "proto"; },
  remove: (v,id) => { if(--state.cart[id] <= 0) delete state.cart[id]; },
  logout: () => { state.user = null; state.cart = {}; state.filter = "All"; state.screen = state.prev = "home";
                try { localStorage.removeItem("crave-user"); } catch {} },
  open:   () => ACTIONS.go("menu"),
  filter: v => state.filter = v,
  cat:    v => state.query = v,
  story:  v => { state.query = v; ACTIONS.go("search"); },
  add:    (v,id) => { if(!count()) state.step = 0; state.cart[id] = (state.cart[id]||0) + 1; },
  like:   (v,id) => state.likes.has(+id) ? state.likes.delete(+id) : state.likes.add(+id),
  addmix: () => applyFilter(DISHES).slice(0,3).forEach(d => ACTIONS.add(null,d.id)),
  shuffle:() => { const l = applyFilter(DISHES); ACTIONS.add(null, l[Math.floor(Math.random()*l.length)].id); },
  pause:  () => state.paused = !state.paused,
  clear:  () => { state.cart = {}; state.step = 0; state.screen = "home"; },
  call:   () => alert("Demo: calling your rider"),
  chat:   () => alert("Demo: opening rider chat")
};

document.addEventListener("click", e => {
  const b = e.target.closest("button");
  if(!b || b.form) return;                       // form buttons are handled on submit
  if(b.closest(".seg")){
    Object.assign(document.body.dataset, b.dataset);
  } else if(ACTIONS[b.dataset.act]){
    ACTIONS[b.dataset.act](b.dataset.val, b.dataset.id);
  }
  render();
});

document.addEventListener("input", e => {
  if(!e.target.matches(".searchbox input")) return;
  state.query = e.target.value;                  // update results only, keeps typing focus
  e.target.closest(".scroll").querySelector(".results").innerHTML = searchResults();
});

document.addEventListener("submit", e => {
  e.preventDefault();
  const data = Object.fromEntries(new FormData(e.target));
  delete data.password;                          // never stored
  data.name = data.name.trim();
  if(e.target.dataset.form==="login"){ state.user = {address:"Hostel Block", diet:"All", ...data}; state.screen = "home"; }
  else { Object.assign(state.user ||= {}, data); state.filter = data.diet; state.saved = true; }
  save(); render();
});
if(state.user) state.filter = state.user.diet || "All";

/* Live order progress */
setInterval(() => {
  const visible = document.querySelector(".phone.track");
  if(visible && !state.paused && count() && state.step < STEPS.length-1){ state.step++; render(); }
}, 5000);

/* Optional URL settings, e.g. index.html?fid=lo&view=board */
new URLSearchParams(location.search).forEach((v,k) => {
  if((k==="fid" && ["lo","mid","hi"].includes(v)) || (k==="view" && ["proto","board"].includes(v))) document.body.dataset[k] = v;
});
render();
