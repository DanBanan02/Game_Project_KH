/* KH level bridge. Used by the optional preview and the command-line exporter.
   The LDtk document remains the source for art and edited positions. */
(() => {
    const types = { Solid: "Solid", Foundations: "Solid", OneWay: "OneWay",
        Paint_Solid: "Solid", Paint_OneWay: "OneWay" };

    function offset(layer) {
        return [layer.__pxTotalOffsetX ?? 0, layer.__pxTotalOffsetY ?? 0];
    }

    function rect(layer, e) {
        const [ox, oy] = offset(layer);
        return {
            X: Math.round(ox + e.px[0] - e.width * e.__pivot[0]),
            Y: Math.round(oy + e.px[1] - e.height * e.__pivot[1]),
            Width: e.width, Height: e.height
        };
    }

    // Pack painted cells into horizontal runs, then join matching runs vertically.
    function paintedRects(layer) {
        const rows = new Map(), results = [], last = new Map();
        const step = layer.__gridSize;
        const [ox, oy] = offset(layer);
        for (const t of layer.gridTiles) {
            const [x, y] = t.px;
            if (!rows.has(y)) rows.set(y, new Set());
            rows.get(y).add(x);
        }
        for (const y of [...rows.keys()].sort((a,b) => a-b)) {
            const xs = [...rows.get(y)].sort((a,b) => a-b);
            for (let i = 0; i < xs.length; i++) {
                const x = xs[i];
                while (xs[i+1] === xs[i]+step) i++;
                const width = xs[i]+step-x;
                const key = x + "/" + width;
                let block = last.get(key);
                if (block && block.Y+block.Height === y+oy) {
                    block.Height += step;
                } else {
                    block = { X: x+ox, Y: y+oy, Width: width, Height: step };
                    results.push(block);
                    last.set(key, block);
                }
            }
        }
        return results;
    }

    function convert(project, source, level = project.levels[0]) {
        if (!level?.layerInstances) throw Error("Save the level inside the LDtk project with external levels turned off.");
        const original = level.iid === source.levelIid;
        const kh = JSON.parse(JSON.stringify(source.source));
        if (!original || level.identifier !== source.identifier) kh.Name = level.identifier.replaceAll("_", " ");
        const oldHeight = kh.World.Height;
        kh.World.Width = level.pxWid;
        const keepPadding = original && Math.ceil(oldHeight/16)*16 === level.pxHei;
        kh.World.Height = keepPadding ? oldHeight : level.pxHei;
        if (!original) {
            kh.World.Grid_Size = project.defaultGridSize;
            kh.World.Background = level.__bgColor;
            for (const key of ["Enemies", "Items", "Decorations", "Triggers"]) kh[key] = [];
        }
        kh.Objects = [];
        let id = original ? Math.max(0,...Object.values(source.objects).map(x => x.ID)) : 0;
        let starts = 0;
        function add(type, box, label, iid) {
            const old = original && source.objects[iid];
            const meta = old || {
                ID: ++id, Name: label + " | " + id, Color: type === "OneWay" ? "#F0A84D" : "#308777"
            };
            kh.Objects.push({ID: meta.ID, Name: meta.Name, Type: type, ...box, Color: meta.Color});
            if (keepPadding && box.Y + box.Height > oldHeight) kh.World.Height = level.pxHei;
        }
        for (const layer of level.layerInstances) {
            const type = types[layer.__identifier];
            for (const e of layer.entityInstances) {
                const box = rect(layer,e);
                if (e.__identifier === "PlayerStart") {
                    kh.Player_Spawn = {X: box.X+box.Width/2, Y: box.Y+box.Height};
                    starts++;
                } else if (type) add(type, box, e.__identifier, e.iid);
            }
            if (type) for (const box of paintedRects(layer)) add(type,box,layer.__identifier);
        }
        if (starts !== 1) throw Error("Place one PlayerStart on the Actors layer before exporting.");
        // Keep the original KH grid on an unchanged map. When a rectangle uses
        // half of one of its 32 px cells, let the KH editor snap at 16 px instead.
        if (original && kh.Objects.some(o => o.X%32 || o.Y%32 || o.Width%32 ||
            (o.Height%32 && o.Y+o.Height !== oldHeight))) kh.World.Grid_Size = 16;
        kh.Objects.sort((a,b) => a.ID-b.ID);
        return kh;
    }

    // Convert LDtk draw order into a flat list. Repeated wall textures are clipped
    // at their right and bottom edges, including the original partial last row.
    function plan(project, level = project.levels[0]) {
        const defs = new Map(project.defs.entities.map(d => [d.uid, d]));
        const entries = [];
        for (const layer of [...level.layerInstances].reverse()) {
            const [ox,oy] = offset(layer);
            const a = layer.__opacity ?? 1;
            for (const t of layer.gridTiles) {
                const w = layer.__gridSize;
                entries.push({X: t.px[0]+ox, Y:t.px[1]+oy, Width:w, Height:w,
                    src: {x:t.src[0],y:t.src[1],w,h:w,tilesetUid:layer.__tilesetDefUid},
                    alpha: a * (t.a ?? 1), flip:t.f});
            }
            for (const e of layer.entityInstances) {
                const d = defs.get(e.defUid);
                const src = e.__tile || d?.tileRect;
                if (!src) continue;
                entries.push({...rect(layer,e), name:e.__identifier, src,
                    alpha: a*(d?.tileOpacity ?? 1), repeat:d?.tileRenderMode === "Repeat"});
            }
        }
        return entries;
    }

    function draw(ctx, entries, images, options = {}) {
        const {view, skipSpawn, portal, frame = 0} = options;
        for (const e of entries) {
            const {X:x,Y:y,Width:w,Height:h,src:s} = e;
            if (skipSpawn && e.name === "PlayerStart") continue;
            if (view && (x+w <= view.x || y+h <= view.y || x >= view.x+view.w || y >= view.y+view.h)) continue;
            const img = images[s.tilesetUid];
            if (!img) continue;
            ctx.save();
            ctx.globalAlpha = e.alpha;
            ctx.translate(x,y);
            if (e.flip & 1) { ctx.translate(w,0); ctx.scale(-1,1); }
            if (e.flip & 2) { ctx.translate(0,h); ctx.scale(1,-1); }
            if (e.name === "OpenGate" && portal) {
                const f = frame % 8;
                ctx.drawImage(portal,288*(f%4),480*Math.floor(f/4),288,472,0,0,w,h);
            } else if (e.repeat) {
                for (let dy=0;dy<h;dy+=s.h) for (let dx=0;dx<w;dx+=s.w) {
                    const dw=Math.min(s.w,w-dx), dh=Math.min(s.h,h-dy);
                    ctx.drawImage(img,s.x,s.y,dw,dh,dx,dy,dw,dh);
                }
            } else {
                ctx.drawImage(img,s.x,s.y,s.w,s.h,0,0,w,h);
            }
            ctx.restore();
        }
    }
    globalThis.KHMap = { convert, plan, draw, rect };
})();
