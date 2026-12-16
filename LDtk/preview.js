/* This page reuses KH's original controllers and game loop. Only the loader and
   the drawing of the level live here. Saving in LDtk + Reload reads the new file. */
const BeaconPreview = (() => {
    const get = id => document.getElementById(id);
    const scene = get("scene");
    const ctx = scene.getContext("2d", {alpha:false});
    const small = get("small");
    const limit = (n,lo,hi) => Math.max(lo,Math.min(n,hi));
    const images = {};
    let level, map, entries, background, portal, area, playMotion = false, media = [];
    let lastFrame = "";

    async function json(path) {
        const res = await fetch(path,{cache:"no-store"});
        if (!res.ok) throw Error("Could not load " + path + " (HTTP " + res.status + ").");
        return res.json();
    }
    function image(path) {
        return new Promise((resolve,reject) => {
            const img = new Image();
            img.onload = () => resolve(img);
            img.onerror = () => reject(Error("Missing artwork — " + path));
            img.src = path;
        });
    }
    function installGeometry() {
        World.style.width = map.World.Width + "px";
        World.style.height = map.World.Height + "px";
        const geometry = document.querySelector(".Level_Geometry");
        geometry.replaceChildren();
        for (const o of map.Objects) {
            const el = document.createElement("div");
            el.className = o.Type === "OneWay" ? "OneWay" : "Collider";
            Object.assign(el.style,{ left:o.X+"px",top:o.Y+"px",width:o.Width+"px",height:o.Height+"px" });
            geometry.appendChild(el);
        }
        Colliders = geometry.querySelectorAll(".Collider, .OneWay");
    }
    function spawn(feet, snap = true) {
        Player.Position_X = Player.Position_Y = Player.Velocity_Y = 0;
        Player.Grounded = false;
        Render_Character();
        const box = Get_Hitbox(Character);
        const origin = World.getBoundingClientRect();
        Player.Position_X = feet.X + origin.left - (box.left + box.right) / 2;
        Player.Position_Y = feet.Y + origin.top - box.bottom;
        Render_Character();
        if (snap) { Resolve_Spawn(); Update_Camera(0,true); }
    }
    function paintBackground(g) {
        if (!background) return;
        const b = level.__bgPos;
        if (b) {
            const [sx,sy,sw,sh] = b.cropRect;
            g.drawImage(background,sx,sy,sw,sh,...b.topLeftPx,sw*b.scale[0],sh*b.scale[1]);
        } else g.drawImage(background,0,0,level.pxWid,level.pxHei);
    }
    function showMap(open) {
        get("drawer").hidden = !open;
        get("map").setAttribute("aria-expanded",String(open));
        if (!open) return;
        small.width = 1920;
        small.height = Math.max(32, Math.min(1080,Math.round(small.width*level.pxHei/level.pxWid)));
        const g = small.getContext("2d");
        g.scale(small.width/level.pxWid,small.height/level.pxHei);
        g.fillStyle = level.__bgColor; g.fillRect(0,0,level.pxWid,level.pxHei);
        paintBackground(g);
        KHMap.draw(g,entries,images);
        const pos = Get_Hitbox(Character), box = World.getBoundingClientRect();
        g.strokeStyle = "#ffcf79"; g.lineWidth = level.pxWid / 380;
        g.beginPath();
        g.arc((pos.left+pos.right)/2-box.left,pos.bottom-box.top,level.pxWid/90,0,Math.PI*2);
        g.stroke();
    }
    function mapClick(event) {
        const b = small.getBoundingClientRect();
        const x = (event.clientX-b.left)*level.pxWid/b.width;
        const y = (event.clientY-b.top)*level.pxHei/b.height;
        let target = null, distance = Infinity;
        for (const o of map.Objects) {
            const margin = Math.min(40,o.Width/2);
            const cx = limit(x,o.X+margin,o.X+o.Width-margin);
            if (o.Y<210 || map.Objects.some(s => s.Type==="Solid" &&
                s.X<cx+35 && s.X+s.Width>cx-35 && s.Y<o.Y && s.Y+s.Height>o.Y-210)) continue;
            const d = Math.hypot(x-cx,y-o.Y);
            if (d<distance) { target={X:cx,Y:o.Y}; distance=d; }
        }
        if (target) spawn(target);
        showMap(false);
    }
    function setMotion(on) {
        playMotion = on;
        get("motion").setAttribute("aria-pressed",String(on));
        if (on && !media.length) {
            media = ["Quarter","Mill","Belfry"].map(name => {
                const v = document.createElement("video");
                v.muted = true; v.loop = true; v.playsInline = true; v.preload = "none";
                v.src = "./Art/Backdrops/"+name+".mp4";
                return v;
            });
        }
        for (const v of media) v.pause();
        area = undefined;
        lastFrame = "";
    }
    function animate(w,h) {
        const x = Player.Position_X+109;
        const zone = x < 4576 ? 0 : x < 8528 ? 1 : 2;
        if (area !== zone) {
            area = zone;
            media.forEach((video,index) => {
                if (index === zone) video.play().catch(() => {
                    if (zone === area && playMotion) setMotion(false);
                });
                else video.pause();
            });
        }
        const v = media[zone];
        if (!v || v.readyState < 2 || !v.videoWidth) return false;
        const scale = Math.max(w/v.videoWidth,h/v.videoHeight);
        const dw = v.videoWidth*scale, dh = v.videoHeight*scale;
        ctx.drawImage(v,(w-dw)/2,(h-dh)/2,dw,dh);
        ctx.fillStyle = "rgba(13,9,28,.21)";ctx.fillRect(0,0,w,h);
        return true;
    }
    function draw() {
        const w = Viewport.clientWidth, h = Viewport.clientHeight;
        if (scene.width !== w || scene.height !== h) { scene.width=w;scene.height=h;lastFrame=""; }
        // Keep the playtest camera inside the artwork at the edges of the stage.
        Camera_X = limit(Camera_X,Math.min(0,w-level.pxWid),0);
        Camera_Y = limit(Camera_Y,Math.min(0,h-map.World.Height),0);
        World.style.transform = "translate("+Camera_X+"px,"+Camera_Y+"px)";
        const dx = Math.round(Camera_X), dy = Math.round(Camera_Y);
        const frame = Math.floor(performance.now()/110)%8;
        const key = [dx,dy,w,h,frame].join();
        if (key === lastFrame && !playMotion) return;
        lastFrame = key;
        ctx.fillStyle = level.__bgColor; ctx.fillRect(0,0,w,h);
        const animated = playMotion && animate(w,h);
        ctx.save();
        ctx.translate(dx,dy);
        if (!animated) paintBackground(ctx);
        ctx.imageSmoothingEnabled = false;
        KHMap.draw(ctx,entries,images,{skipSpawn:true,view:{x:-dx,y:-dy,w,h},portal:playMotion ? portal : null,frame});
        ctx.restore();
        get("details").textContent = map.Objects.length+" colliders   ·   "+
            Math.round(Player.Position_X+108.5)+" × "+Math.round(Player.Position_Y+249)+" px";
    }
    function exportJSON() {
        const url = URL.createObjectURL(new Blob([JSON.stringify(map,null,4)+"\n"],{type:"application/json"}));
        const a = document.createElement("a");
        a.href = url; a.download = level.identifier+".json";
        document.body.appendChild(a); a.click(); a.remove();
        setTimeout(()=>URL.revokeObjectURL(url),3000);
    }
    async function load() {
        if (location.protocol === "file:") throw Error("Run npm run game in the project and open http://localhost:5173/LDtk/.");
        const [project,source] = await Promise.all([json("./The_Last_Beacon.ldtk"),json("./Source.json")]);
        const id = new URLSearchParams(location.search).get("level");
        level = project.levels.find(l=>l.identifier === id) || project.levels[0];
        if (!level) throw Error("Add a level in LDtk.");
        const selector = get("levels");
        if (project.levels.length>1) {
            selector.hidden=false;get("title").hidden=true;
            for (const l of project.levels) selector.add(new Option(l.identifier,l.identifier,false,l === level));
            selector.onchange = () => { location.search="?level="+encodeURIComponent(selector.value); };
        }
        get("title").textContent = level.identifier.replaceAll("_"," ");
        get("reload").onclick = () => location.reload();
        map = KHMap.convert(project,source,level);
        entries = KHMap.plan(project,level);
        await Promise.all(project.defs.tilesets.filter(t=>t.relPath).map(async t=>{images[t.uid]=await image(t.relPath);}));
        background = level.bgRelPath ? await image(level.bgRelPath) : null;
        portal = await image("./Art/Portal.png");
        installGeometry();
        spawn(map.Player_Spawn,false);
        const follow = Update_Camera;
        Update_Camera = function(dt,snap=false) { follow(dt,snap); draw(); };
        get("hit").onclick = () => {
            const on = World.classList.toggle("show-hits");
            get("hit").setAttribute("aria-pressed",String(on));
        };
        get("motion").hidden = level.iid !== source.levelIid;
        get("motion").onclick = () => setMotion(!playMotion);
        get("map").onclick = () => showMap(get("drawer").hidden);
        small.onclick = mapClick;
        get("restart").onclick = () => { showMap(false);spawn(map.Player_Spawn); };
        get("download").onclick = exportJSON;
        get("download").disabled = false;
        window.addEventListener("keydown",e => {if (e.code === "Escape") showMap(false);});
    }
    return {load};
})();
async function Load_Level() {
    await BeaconPreview.load();
}
