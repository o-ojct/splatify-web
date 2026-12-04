const API_BASE = "https://api.splatifymusic.com";
const audio = document.getElementById("audio");
const $ = id => document.getElementById(id);
let songs = [], currentIndex = -1, repeatOne = false, shuffle = false, playlists = [];
const esc = value => String(value ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const songTitle = s => s.title || s.name || (s.file || s.filename || "Unknown song").replace(/\.[^.]+$/,"");
const songArtist = s => s.artist || s.album_artist || "Unknown artist";
// The API returns relative paths such as /music/song.mp3 and /artwork/cover.jpg.
 // Resolve those against the API host, not the website host.
const apiAssetUrl = value => {
  if (!value) return "";
  try { return new URL(value, API_BASE.replace(/\\/+$/, "") + "/").href; }
  catch (_) { return ""; }
};
const songFile = s => s._localUrl || apiAssetUrl(s.url || s.stream_url || s.path) ||
  (s.file || s.filename ? apiAssetUrl("/music/" + encodeURIComponent(s.file || s.filename)) : "");
const coverUrl = s => apiAssetUrl(s.artwork || s.cover || s.image || "");
function showToast(message){const t=$("toast");t.textContent=message;t.classList.add("show");clearTimeout(showToast.timer);showToast.timer=setTimeout(()=>t.classList.remove("show"),2600)}
function fmt(n){if(!Number.isFinite(n))return "0:00";return Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0")}
function art(s, cls="cover"){const src=coverUrl(s);return '<div class="'+cls+'">'+(src?'<img src="'+esc(src)+'" alt="">':'♫')+'</div>'}
function songCard(s,i){return '<button class="song-card" data-play="'+i+'">'+art(s)+'<b>'+esc(songTitle(s))+'</b><small>'+esc(songArtist(s))+'</small></button>'}
function songRow(s,i){return '<div class="song-row" data-play="'+i+'">'+art(s)+'<div><b>'+esc(songTitle(s))+'</b><small>'+esc(songArtist(s))+'</small></div><span class="row-duration">'+(s.duration?fmt(Number(s.duration)):"")+'</span><button class="row-play" data-play="'+i+'" aria-label="Play">▶</button></div>'}
function renderSongs(){ $("home-songs").innerHTML=songs.length?songs.slice(0,8).map(songCard).join(""):'<div class="empty-state">No songs found yet. Import music or check your server connection.</div>'; $("all-songs").innerHTML=songs.length?songs.map(songRow).join(""):'<div class="empty-state">Your music library is empty.</div>'; $("music-count").textContent=songs.length+" songs";renderAlbums(); }
function renderAlbums(){const map=new Map();songs.forEach(s=>{const a=s.album||"Singles";if(!map.has(a))map.set(a,[]);map.get(a).push(s)});$("album-grid").innerHTML=map.size?[...map].map(([name,list])=>'<button class="album-card" data-album="'+esc(name)+'">'+art(list[0])+'<b>'+esc(name)+'</b><small>'+list.length+' tracks</small></button>').join(""):'<div class="empty-state">Albums from your library will appear here.</div>'}
function renderSearch(q){const list=songs.map((s,i)=>({s,i})).filter(({s})=>(songTitle(s)+" "+songArtist(s)+" "+(s.album||"")).toLowerCase().includes(q.toLowerCase()));$("search-results").innerHTML=list.length?list.map(({s,i})=>songRow(s,i)).join(""):'<div class="empty-state">No matching songs.</div>'}
async function loadLibrary(){ $("server-status").textContent="Connecting to Splatify server…";$("status-dot").classList.remove("online");try{const res=await fetch(API_BASE+"/api/songs",{cache:"no-store"});if(!res.ok)throw Error("HTTP "+res.status);const data=await res.json();const list=Array.isArray(data)?data:(data.songs||data.library||data.files||[]);songs=list.map(s=>typeof s==="string"?{file:s}:s);$("server-status").textContent="Splatify server online";$("status-dot").classList.add("online");renderSongs();}catch(e){$("server-status").textContent="Server unavailable";showToast("Couldn't connect to "+API_BASE+" — check API settings.");renderSongs();}}
function setSong(i,autoplay=true){if(i<0||i>=songs.length)return;currentIndex=i;const s=songs[i];audio.src=songFile(s);$("mini-title").textContent=songTitle(s);$("mini-artist").textContent=songArtist(s);$("mini-cover").innerHTML=coverUrl(s)?'<img src="'+esc(coverUrl(s))+'" alt="">':"♫";$("expanded-title").textContent=songTitle(s);$("expanded-artist").textContent=songArtist(s);$("expanded-cover").innerHTML=coverUrl(s)?'<img src="'+esc(coverUrl(s))+'" alt="">':"♫";if(autoplay)audio.play().then(updatePlayButtons).catch(()=>showToast("Tap play to start this track."));}
function updatePlayButtons(){const playing=!audio.paused;$("play-button").textContent=playing?"Ⅱ":"▶";$("expanded-play").textContent=playing?"Ⅱ":"▶";$("play-button").title=playing?"Pause":"Play"}
function togglePlay(){if(currentIndex<0){if(songs.length)setSong(0);else showToast("Import a song or connect the music server.");return}if(audio.paused)audio.play().catch(()=>{});else audio.pause();updatePlayButtons()}
function next(){if(!songs.length)return;let i=shuffle?Math.floor(Math.random()*songs.length):(currentIndex+1)%songs.length;setSong(i)}
function previous(){if(audio.currentTime>3){audio.currentTime=0;return}if(!songs.length)return;setSong((currentIndex-1+songs.length)%songs.length)}
function setRepeat(){repeatOne=!repeatOne;audio.loop=repeatOne;["repeat-button","expanded-repeat"].forEach(id=>$(id).classList.toggle("selected",repeatOne));showToast(repeatOne?"Repeat current song on":"Repeat current song off")}
function navigate(page){document.querySelectorAll(".page").forEach(p=>p.classList.toggle("active",p.id==="page-"+page));document.querySelectorAll("[data-page]").forEach(b=>b.classList.toggle("active",b.dataset.page===page));window.scrollTo({top:0,behavior:"smooth"})}
document.addEventListener("click",e=>{const nav=e.target.closest("[data-page]");if(nav){navigate(nav.dataset.page);return}const play=e.target.closest("[data-play]");if(play){e.stopPropagation();setSong(Number(play.dataset.play));return}const album=e.target.closest("[data-album]");if(album){const name=album.dataset.album;const i=songs.findIndex(s=>(s.album||"Singles")===name);if(i>=0)setSong(i);showToast("Playing "+name)}});
$("search-input").addEventListener("input",e=>renderSearch(e.target.value));
$("file-input").addEventListener("change",e=>{const files=[...e.target.files];files.forEach(file=>{const url=URL.createObjectURL(file);songs.push({title:file.name.replace(/\.[^.]+$/,""),artist:"On this device",file:file.name,_localUrl:url,_file:file});});renderSongs();showToast(files.length+" song(s) added on this device");if(currentIndex<0&&files.length){const i=songs.findIndex(s=>s._localUrl);if(i>=0){currentIndex=i;setLocalSong(i)}}e.target.value=""});
function setLocalSong(i){currentIndex=i;const s=songs[i];audio.src=s._localUrl;$("mini-title").textContent=songTitle(s);$("mini-artist").textContent=songArtist(s);$("mini-cover").textContent="♫";$("expanded-title").textContent=songTitle(s);$("expanded-artist").textContent=songArtist(s);$("expanded-cover").textContent="♫";audio.play().then(updatePlayButtons).catch(()=>{})}
$("play-button").onclick=togglePlay;$("expanded-play").onclick=togglePlay;$("next-button").onclick=$("expanded-next").onclick=next;$("previous-button").onclick=$("expanded-previous").onclick=previous;$("repeat-button").onclick=$("expanded-repeat").onclick=setRepeat;$("shuffle-button").onclick=()=>{shuffle=!shuffle;$("shuffle-button").classList.toggle("selected",shuffle);showToast(shuffle?"Shuffle on":"Shuffle off")};
$("open-player").onclick=()=>{$("expanded-player").classList.add("open");$("expanded-player").setAttribute("aria-hidden","false")};$("close-player").onclick=()=>{$("expanded-player").classList.remove("open");$("expanded-player").setAttribute("aria-hidden","true")};
function seek(value){if(audio.duration)audio.currentTime=(value/1000)*audio.duration}
$("seek-bar").oninput=e=>seek(Number(e.target.value));$("expanded-seek").oninput=e=>seek(Number(e.target.value));
audio.addEventListener("timeupdate",()=>{const v=audio.duration?audio.currentTime/audio.duration*1000:0;["seek-bar","expanded-seek"].forEach(id=>$(id).value=v);["current-time","expanded-current"].forEach(id=>$(id).textContent=fmt(audio.currentTime));["duration","expanded-duration"].forEach(id=>$(id).textContent=fmt(audio.duration))});audio.addEventListener("play",updatePlayButtons);audio.addEventListener("pause",updatePlayButtons);audio.addEventListener("ended",()=>{if(!repeatOne)next()});
$("volume-bar").oninput=e=>audio.volume=Number(e.target.value);$("volume-button").onclick=()=>{audio.muted=!audio.muted;$("volume-button").classList.toggle("selected",audio.muted)};
function toggleTheme(){document.body.classList.toggle("light");localStorage.setItem("splatify-theme",document.body.classList.contains("light")?"light":"dark")}
$("theme-toggle").onclick=$("settings-theme").onclick=toggleTheme;if(localStorage.getItem("splatify-theme")==="light")document.body.classList.add("light");
$("refresh-library").onclick=loadLibrary;
$("new-playlist").onclick=()=>{const name=prompt("Name your playlist");if(!name)return;playlists.push(name);$("playlist-grid").innerHTML=playlists.map(n=>'<div class="playlist-card">'+art({})+'<b>'+esc(n)+'</b><small>New playlist</small></div>').join("");showToast("Playlist created");};
if("serviceWorker"in navigator)window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));
loadLibrary();
