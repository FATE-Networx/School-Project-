/*
  DATA LAYER
  The UI calls these functions instead of accessing localStorage directly.
  Later, replace the implementations with Supabase queries while keeping
  the page rendering and form code mostly unchanged.
*/
const STORAGE_KEY = "ggels_admin_demo_v1";
const seedData = {
  announcements: [
    {id:"a1",title:"Welcome to the new school website",category:"General",date:"2026-12-01",description:"Welcome to the official GGELS school website. Check here for school news and updates."},
    {id:"a2",title:"School activities and updates",category:"Important",date:"2026-12-05",description:"Please visit the website regularly for upcoming school activities and important announcements."}
  ],
  events: [
    {id:"e1",title:"Annual Sports Day",date:"2027-01-20",description:"Students will participate in a range of sports and team activities."},
    {id:"e2",title:"Parent-Teacher Meeting",date:"2027-02-05",description:"An opportunity for parents to discuss student progress with teachers."}
  ],
  photos: []
};
const DataStore = {
  async getAll(){
    // SUPABASE LATER: select announcements, events and gallery records here.
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      return saved ? JSON.parse(saved) : structuredClone(seedData);
    } catch(e) { console.warn("Could not read demo data",e); return structuredClone(seedData); }
  },
  async saveAll(data){
    // SUPABASE LATER: replace with insert/update/delete calls.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }
};

let db;
const $ = id => document.getElementById(id);
const safe = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const formatDate = value => value ? new Date(value+"T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}) : "—";
function toast(message){const t=$("toast");t.textContent=message;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2300)}
function makeId(){return "id_"+Date.now().toString(36)+"_"+Math.random().toString(36).slice(2,7)}
async function persist(){await DataStore.saveAll(db);renderAll()}
function navigate(page){
  document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));
  document.querySelectorAll(".nav button[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));
  $("crumb").textContent=page.charAt(0).toUpperCase()+page.slice(1);
  $("sidebar").classList.remove("open");$("overlay").classList.remove("show");
}
function openModal(type,item=null){
  $("itemForm").reset();$("itemType").value=type;$("itemId").value=item?.id||"";
  const isAnn=type==="announcement";
  $("modalTitle").textContent=(item?"Edit ":"Add ")+(isAnn?"announcement":"event");
  $("categoryField").style.display=isAnn?"grid":"none";
  $("itemTitle").value=item?.title||"";
  $("itemCategory").value=item?.category||"General";
  $("itemDate").value=item?.date||new Date().toISOString().slice(0,10);
  $("itemDescription").value=item?.description||"";
  $("modalBackdrop").classList.add("show");$("itemTitle").focus();
}
function closeModal(){$("modalBackdrop").classList.remove("show")}
function renderDashboard(){
  $("statAnnouncements").textContent=db.announcements.length;
  $("statEvents").textContent=db.events.length;
  $("statPhotos").textContent=db.photos.length;
  const recent=[...db.announcements].sort((a,b)=>b.date.localeCompare(a.date)).slice(0,4);
  $("recentAnnouncements").innerHTML=recent.length?recent.map(a=>`<div class="activity"><span class="dot"></span><div><strong>${safe(a.title)}</strong><small>${safe(a.category)} · ${formatDate(a.date)}</small></div></div>`).join(""):`<div class="empty">No announcements yet.</div>`;
}
function renderAnnouncements(){
  const q=$("announcementSearch").value.toLowerCase();
  const rows=db.announcements.filter(a=>(a.title+" "+a.category+" "+a.description).toLowerCase().includes(q));
  $("announcementCount").textContent=rows.length+" announcement(s)";
  $("announcementsTable").innerHTML=rows.length?rows.map(a=>`<tr><td><strong>${safe(a.title)}</strong><br><span style="color:#849087">${safe(a.description.slice(0,65))}${a.description.length>65?"…":""}</span></td><td><span class="pill">${safe(a.category)}</span></td><td>${formatDate(a.date)}</td><td><div class="actions"><button class="icon-btn" data-edit="announcement" data-id="${safe(a.id)}">Edit</button><button class="icon-btn delete" data-delete="announcement" data-id="${safe(a.id)}">Delete</button></div></td></tr>`).join(""):`<tr><td colspan="4" class="empty">No announcements found.</td></tr>`;
}
function renderEvents(){
  const q=$("eventSearch").value.toLowerCase();
  const rows=db.events.filter(e=>(e.title+" "+e.description).toLowerCase().includes(q));
  $("eventCount").textContent=rows.length+" event(s)";
  $("eventsTable").innerHTML=rows.length?rows.map(e=>{const past=e.date<new Date().toISOString().slice(0,10);return `<tr><td><strong>${safe(e.title)}</strong><br><span style="color:#849087">${safe(e.description.slice(0,65))}${e.description.length>65?"…":""}</span></td><td>${formatDate(e.date)}</td><td><span class="pill ${past?"past":""}">${past?"Past":"Upcoming"}</span></td><td><div class="actions"><button class="icon-btn" data-edit="event" data-id="${safe(e.id)}">Edit</button><button class="icon-btn delete" data-delete="event" data-id="${safe(e.id)}">Delete</button></div></td></tr>`}).join(""):`<tr><td colspan="4" class="empty">No events found.</td></tr>`;
}
function renderGallery(){
  const q=$("gallerySearch").value.toLowerCase();
  const rows=db.photos.filter(p=>p.name.toLowerCase().includes(q));
  $("galleryCount").textContent=rows.length+" photo(s)";
  $("galleryGrid").innerHTML=rows.length?rows.map(p=>`<div class="photo-card"><img src="${p.data}" alt="${safe(p.name)}"><div class="photo-meta"><strong>${safe(p.name)}</strong><small>${formatDate(p.date)}</small><div class="photo-actions"><button class="icon-btn delete" data-delete="photo" data-id="${safe(p.id)}">Delete</button></div></div></div>`).join(""):`<div class="empty" style="grid-column:1/-1">No photos yet. Use “Upload photos” to add some.</div>`;
}
function renderAll(){renderDashboard();renderAnnouncements();renderEvents();renderGallery()}
$("itemForm").addEventListener("submit",async e=>{
  e.preventDefault();
  const type=$("itemType").value,id=$("itemId").value;
  const collection=type==="announcement"?"announcements":"events";
  const item={id:id||makeId(),title:$("itemTitle").value.trim(),date:$("itemDate").value,description:$("itemDescription").value.trim()};
  if(type==="announcement")item.category=$("itemCategory").value;
  const index=db[collection].findIndex(x=>x.id===id);
  if(index>=0)db[collection][index]=item;else db[collection].unshift(item);
  await persist();closeModal();toast(id?"Changes saved":"Added successfully");
});
document.addEventListener("click",async e=>{
  const nav=e.target.closest("[data-page]");if(nav){navigate(nav.dataset.page);return}
  const go=e.target.closest("[data-goto]");if(go){navigate(go.dataset.goto);return}
  const add=e.target.closest("[data-add]");if(add){openModal(add.dataset.add);return}
  const edit=e.target.closest("[data-edit]");if(edit){const type=edit.dataset.edit,col=type==="announcement"?"announcements":"events";const item=db[col].find(x=>x.id===edit.dataset.id);if(item)openModal(type,item);return}
  const del=e.target.closest("[data-delete]");if(del){
    const type=del.dataset.delete,id=del.dataset.id;
    if(!confirm("Delete this item? This cannot be undone."))return;
    if(type==="photo"){const photo=db.photos.find(p=>p.id===id);if(photo?.data?.startsWith("blob:"))URL.revokeObjectURL(photo.data);db.photos=db.photos.filter(p=>p.id!==id)}
    else {const col=type==="announcement"?"announcements":"events";db[col]=db[col].filter(x=>x.id!==id)}
    await persist();toast("Item deleted");
  }
});
$("announcementSearch").addEventListener("input",renderAnnouncements);
$("eventSearch").addEventListener("input",renderEvents);
$("gallerySearch").addEventListener("input",renderGallery);
$("uploadBtn").addEventListener("click",()=>$("photoInput").click());
$("photoInput").addEventListener("change",async e=>{
  const files=[...e.target.files];
  for(const file of files){
    if(!file.type.startsWith("image/"))continue;
    if(file.size>2*1024*1024){toast(file.name+" is over 2 MB; skipped");continue}
    const data=await new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file)});
    db.photos.unshift({id:makeId(),name:file.name,data,date:new Date().toISOString().slice(0,10)});
  }
  try{await persist();toast("Photos added")}catch(err){toast("Storage is full. Use fewer or smaller images.")}e.target.value="";
});
$("closeModal").addEventListener("click",closeModal);$("cancelModal").addEventListener("click",closeModal);
$("modalBackdrop").addEventListener("click",e=>{if(e.target===$("modalBackdrop"))closeModal()});
$("menuBtn").addEventListener("click",()=>{$("sidebar").classList.add("open");$("overlay").classList.add("show")});
$("overlay").addEventListener("click",()=>{$("sidebar").classList.remove("open");$("overlay").classList.remove("show")});
$("logoutBtn").addEventListener("click",()=>toast("Login/authentication will be added before deployment."));
(async()=>{db=await DataStore.getAll();renderAll()})();
