/* DĀR AL TAWḤĪD · IVORY & SAGE · After Effects 24.3+ · native editable templates */
(function(){
  var conf={
  "palette": {
    "ivory": "#F7F4EC",
    "sage": "#DFE8D9",
    "gold": "#C4A66D",
    "forest": "#294638",
    "ink": "#526B58",
    "white": "#FFFFFF"
  },
  "layouts": [
    {
      "label": "16x9",
      "width": 1920,
      "height": 1080,
      "direction": "cols",
      "brand": [
        960,
        198,
        45
      ],
      "logo": [
        960,
        103,
        103
      ],
      "section": [
        960,
        244,
        20
      ],
      "ornament": [
        960,
        282,
        296
      ],
      "headline": [
        960,
        375,
        94
      ],
      "iconY": 558,
      "centers": [
        400,
        960,
        1520
      ],
      "icons": [
        178,
        178,
        225
      ],
      "appName": 35,
      "platform": 23,
      "labels": [
        724,
        778,
        849
      ],
      "badges": [
        193,
        61
      ],
      "lower": [
        960,
        976,
        39
      ],
      "partitions": [
        [
          680,
          488,
          350
        ],
        [
          1240,
          488,
          350
        ]
      ],
      "margins": [
        140,
        56
      ],
      "decor": [
        [
          1640,
          180,
          1670,
          1090
        ],
        [
          90,
          155,
          475,
          590
        ]
      ]
    },
    {
      "label": "9x16",
      "width": 1080,
      "height": 1920,
      "direction": "rows",
      "brand": [
        524,
        346,
        45
      ],
      "logo": [
        524,
        233,
        126
      ],
      "section": [
        524,
        391,
        21
      ],
      "ornament": [
        524,
        444,
        250
      ],
      "headline": [
        524,
        557,
        78
      ],
      "iconX": 224,
      "centers": [
        815,
        1086,
        1357
      ],
      "icons": [
        148,
        148,
        174
      ],
      "appName": 39,
      "platform": 25,
      "right": 359,
      "badges": [
        193,
        61
      ],
      "lower": [
        524,
        1630,
        43
      ],
      "partitions": [
        [
          124,
          951,
          782
        ],
        [
          124,
          1222,
          782
        ]
      ],
      "margins": [
        88,
        158
      ],
      "decor": [
        [
          1055,
          460,
          1130,
          1600
        ],
        [
          70,
          300,
          415,
          800
        ]
      ]
    },
    {
      "label": "1x1",
      "width": 1080,
      "height": 1080,
      "direction": "cols",
      "brand": [
        540,
        194,
        44
      ],
      "logo": [
        540,
        101,
        103
      ],
      "section": [
        540,
        235,
        20
      ],
      "ornament": [
        540,
        276,
        242
      ],
      "headline": [
        540,
        378,
        84
      ],
      "iconY": 553,
      "centers": [
        224,
        540,
        856
      ],
      "icons": [
        146,
        146,
        170
      ],
      "appName": 23,
      "platform": 20,
      "labels": [
        689,
        740,
        810
      ],
      "badges": [
        166,
        52
      ],
      "lower": [
        540,
        968,
        35
      ],
      "partitions": [
        [
          382,
          475,
          335
        ],
        [
          698,
          475,
          335
        ]
      ],
      "margins": [
        53,
        57
      ],
      "decor": [
        [
          971,
          160,
          1030,
          780
        ],
        [
          104,
          200,
          415,
          560
        ]
      ]
    }
  ]
}, cfg=conf.layouts, pal=conf.palette;
  var required={
    logo:'Logo.png', ios:'iOS-AppStore-masked.png', android:'Android.png', tv:'Apple-TV-Store-Web.png',
    badgeios:'Badge-AppStore-DE.png'
  };
  if(!app.project){alert('Bitte ein neues oder vorhandenes After-Effects-Projekt öffnen.');return;}
  if(parseFloat(app.version)<24.3 || !app.fonts || !app.fonts.getFontsByPostScriptName){
    alert('After Effects 24.3 oder neuer ist erforderlich.');return;
  }
  var ff={brand:'Cinzel-SemiBold',head:'CormorantGaramond-SemiBold', medium:'Montserrat-Medium', app:'Montserrat-SemiBold'};
  var missing=[],k,p=app.project,i,j;
  for(k in ff)if(ff.hasOwnProperty(k)&&!app.fonts.getFontsByPostScriptName(ff[k]).length) missing.push(ff[k]);
  if(missing.length){alert('Diese Schriften fehlen: '+missing.join(', ')+'\nBitte aus Schriften installieren, AE neu starten und das Skript erneut ausführen.');return;}
  var root=new File($.fileName).parent, dir=new Folder(root.fsName+'/assets'), files={};
  for(k in required)if(required.hasOwnProperty(k)){
    files[k]=new File(dir.fsName+'/'+required[k]);
    if(!files[k].exists){alert('Fehlendes Original-Asset: '+required[k]);return;}
  }
  function C(hex){ var t=parseInt(hex.slice(1),16);return [((t>>16)&255)/255,((t>>8)&255)/255,(t&255)/255]; }
  function hex(k){return C(pal[k]);}
  function tx(layer,n){return layer.property('ADBE Transform Group').property(n);}
  function position(l,x,y){tx(l,'ADBE Position').setValue([x,y]);}
  function fade(layer,start,opacity,move){
    var o=tx(layer,'ADBE Opacity');o.setValueAtTime(0,0);
    if(start>0)o.setValueAtTime(start,0);
    o.setValueAtTime(start+.54,opacity);
    try{o.setTemporalEaseAtKey(o.numKeys,new Array(new KeyframeEase(0,70)),new Array(new KeyframeEase(0,70)));}catch(e){}
    if(move){
      var pp=tx(layer,'ADBE Position'),base=pp.value;
      pp.setValueAtTime(start,[base[0],base[1]+move]);pp.setValueAtTime(start+.54,base);
    }
    return layer;
  }
  function addText(c,n,s,f,x,y,z,align,cc,track){
    var layer=c.layers.addText(s), prop=layer.property('ADBE Text Properties').property('ADBE Text Document'), d=prop.value;
    layer.name=n;d.font=ff[f];d.fontSize=z;d.tracking=track||0;d.autoLeading=false;d.leading=z*.87;
    d.applyStroke=false;d.applyFill=true;d.fillColor=hex(cc);
    d.justification=align==='left'?ParagraphJustification.LEFT_JUSTIFY:ParagraphJustification.CENTER_JUSTIFY;
    if(f==='brand')for(var ix=0;ix<s.length;ix++)if(s.charAt(ix)==='Ḥ') d.characterRange(ix,ix+1).font=ff.head;
    prop.setValue(d);position(layer,x,y);return layer;
  }
  function form(c,n,w,h,x,y,cc,a,ellipse){
    var layer=c.layers.addShape(), vec=layer.property('ADBE Root Vectors Group');
    var item=vec.addProperty(ellipse?'ADBE Vector Shape - Ellipse':'ADBE Vector Shape - Rect');
    item.property(ellipse?'ADBE Vector Ellipse Size':'ADBE Vector Rect Size').setValue([w,h]);
    var f=vec.addProperty('ADBE Vector Graphic - Fill');
    f.property('ADBE Vector Fill Color').setValue(hex(cc));f.property('ADBE Vector Fill Opacity').setValue(a);
    layer.name=n;position(layer,x,y);return layer;
  }
  function line(c,n,pts,cc,a,width,close){
    var layer=c.layers.addShape(), vec=layer.property('ADBE Root Vectors Group');
    var item=vec.addProperty('ADBE Vector Shape - Group'), s=new Shape(), z=[];
    for(var q=0;q<pts.length;q++)z.push([0,0]);
    s.vertices=pts;s.inTangents=z;s.outTangents=z;s.closed=!!close;
    item.property('ADBE Vector Shape').setValue(s);
    var st=vec.addProperty('ADBE Vector Graphic - Stroke');
    st.property('ADBE Vector Stroke Color').setValue(hex(cc));
    st.property('ADBE Vector Stroke Width').setValue(width||1);
    st.property('ADBE Vector Stroke Opacity').setValue(a||100);
    layer.name=n;position(layer,0,0);return layer;
  }
  function dash(c,n,x,y,length,dir,cc,a,w){
    return line(c,n,[[x,y],[x+(dir==='x'?length:0),y+(dir==='y'?length:0)]],cc,a,w,false);
  }
  function ornament(c,n,x,y,w,start){
    var gap=19,sz=8;
    var layers=[dash(c,n+' · Feine Linie links',x-w/2,y,w/2-gap,'x','gold',100,1.8),
        dash(c,n+' · Feine Linie rechts',x+gap,y,w/2-gap,'x','gold',100,1.8),
        line(c,n+' · Geometrie',[[x,y-sz],[x+sz,y],[x,y+sz],[x-sz,y]],'gold',100,1.8,true)];
    for(var a=0;a<layers.length;a++) fade(layers[a],start,100);
  }
  function image(c,a,n,x,y,maxW,maxH){
    var l=c.layers.add(a), sc=Math.min(maxW/a.width,maxH/a.height)*100;
    l.name=n;position(l,x,y);tx(l,'ADBE Scale').setValue([sc,sc]);return l;
  }
  function listingMask(layer,w,h,rx,ry,n){
    var m=layer.property('ADBE Mask Parade').addProperty('ADBE Mask Atom'),s=new Shape(), k=.5522847498307936;
    m.name=n;
    s.vertices=[[rx,0],[w-rx,0],[w,ry],[w,h-ry],[w-rx,h],[rx,h],[0,h-ry],[0,ry]];
    s.inTangents=[[-rx*k,0],[0,0],[0,-ry*k],[0,0],[rx*k,0],[0,0],[0,ry*k],[0,0]];
    s.outTangents=[[0,0],[rx*k,0],[0,0],[0,ry*k],[0,0],[-rx*k,0],[0,0],[0,-ry*k]];
    if(rx===w/2&&ry===h/2){
      s.vertices=[[rx,0],[w,ry],[rx,h],[0,ry]];
      s.inTangents=[[-rx*k,0],[0,-ry*k],[rx*k,0],[0,ry*k]];
      s.outTangents=[[rx*k,0],[0,ry*k],[-rx*k,0],[0,-ry*k]];
    }
    s.closed=true;m.property('ADBE Mask Shape').setValue(s);
  }
  function shadow(c,x,y,width,start){
    var layer=form(c,'Studio-Schatten · nur unter Original-Icon',width,16,x,y,'forest',16,true);
    try{var blur=layer.property('ADBE Effect Parade').addProperty('ADBE Gaussian Blur 2');
      blur.property(1).setValue(21);}catch(e){}
    fade(layer,start,100,0);
  }
  function frame(c,L){
    var w=L.width,h=L.height;
    form(c,'Grundfarbe · Warmes Elfenbein',w,h,w/2,h/2,'ivory',100,false);
    for(var a=0;a<L.decor.length;a++){
      var d=L.decor[a], gl=form(c,'Verlauf · Salbei-Licht '+(a+1),d[2],d[3],d[0],d[1],a===0?'sage':'white',a===0?67:42,true);
      try{var bb=gl.property('ADBE Effect Parade').addProperty('ADBE Gaussian Blur 2');
        bb.property(1).setValue(255);}catch(error){}
    }
    var edge=L.margins;
    line(c,'Haarrand · oben links und unten rechts separat editierbar 01',
      [[edge[0],edge[1]+48],[edge[0],edge[1]],[edge[0]+74,edge[1]]],'gold',61,1.5,false);
    line(c,'Haarrand · oben links und unten rechts separat editierbar 02',
      [[w-edge[0],h-edge[1]-48],[w-edge[0],h-edge[1]],[w-edge[0]-74,h-edge[1]]],'gold',61,1.5,false);
  }
  if(!app.project){return;}
  app.beginUndoGroup('DĀR AL TAWḤĪD · IVORY & SAGE');
  try {
    var bin=p.items.addFolder('DĀR AL TAWḤĪD · IVORY & SAGE');
    var sources=p.items.addFolder('01 · Verknüpfte Originaldateien');sources.parentFolder=bin;
    var art={};
    for(k in files)if(files.hasOwnProperty(k)&&files[k].exists){art[k]=p.importFile(new ImportOptions(files[k]));art[k].parentFolder=sources;}
    for(i=0;i<cfg.length;i++){
      var L=cfg[i], c=p.items.addComp('IVORY & SAGE – '+L.label,L.width,L.height,1,12,24), rows=L.direction==='rows';
      c.parentFolder=bin;c.bgColor=hex('ivory');
      var b=L.brand,z=L.logo,t=L.section,m=L.ornament, head=L.headline, end=L.lower, ds,nav;
      frame(c,L);
      fade(image(c,art.logo,'Logo · Originalfarbe',z[0],z[1],z[2],z[2]),.11,100,5);
      fade(addText(c,'Marke · Cinzel SemiBold','DĀR AL TAWḤĪD','brand',b[0],b[1],b[2],'center','forest',75),.19,100,6);
      fade(addText(c,'Marke · CINEMA','CINEMA','app',t[0],t[1],t[2],'center','ink',460),.26,100,5);
      ornament(c,'Gold-Trennlinie',m[0],m[1],m[2],.36);
      fade(addText(c,'Headline · Cormorant Garamond','Wissen, das dich begleitet.','head',head[0],head[1],head[2],'center','forest',0),.48,100,8);
      var labels=['DĀR AL TAWḤĪD','DĀR AL TAWḤĪD','DĀR AL TAWḤĪD TV'];
      var platform=['iPhone & iPad','ANDROID','Apple TV'];
      var icons=['ios','android','tv'];
      for(j=0;j<L.partitions.length;j++){
        ds=L.partitions[j];fade(dash(c,'Feine Gruppentrennung '+(j+1),ds[0],ds[1],ds[2],rows?'x':'y','gold',44,1),.87,100);
      }
      for(j=0;j<3;j++){
        var y=rows?L.centers[j]-17:L.iconY, x=rows?L.iconX:L.centers[j], iw=L.icons[j];
        var r=art[icons[j]].width/art[icons[j]].height;
        var ih=iw/Math.max(1,r), sTime=1.08+j*.19, tx0=rows?L.right:x;
        var ly=rows?[L.centers[j]-55,L.centers[j]-11,L.centers[j]+58]:L.labels;
        shadow(c,x,y+ih/2+7,iw*.69,sTime-.06);
        var av=art[icons[j]], ico=image(c,av,'0'+(j+1)+' · Original-Icon '+platform[j],x,y,iw,iw);
        if(j===1)listingMask(ico,av.width,av.height,av.width/2,av.height/2,'Kontur · Website-Installer · 50 %');
        if(j===2)listingMask(ico,av.width,av.height,av.width*.09,av.height*.16,'Kontur · Apple TV Store-Webansicht · 9 % / 16 %');
        fade(ico,sTime,100,9);
        fade(addText(c,'0'+(j+1)+' · Appname',labels[j],'app',tx0,ly[0],L.appName,rows?'left':'center','forest',18),sTime+.07,100,5);
        fade(addText(c,'0'+(j+1)+' · Plattform',platform[j],'medium',tx0,ly[1],L.platform,rows?'left':'center','ink',125),sTime+.13,100);
        if(j===0){
          var badge=image(c,art.badgeios,'Original · App Store DE · unverändert und statisch',rows?tx0+L.badges[0]/2:tx0,ly[2],L.badges[0],L.badges[1]);
          badge.inPoint=2.375;
        }
        if(j===1) fade(addText(c,'Android · Download über unsere Website',rows?'DOWNLOAD ÜBER UNSERE WEBSITE':(L.label==='1x1'?'DOWNLOAD ÜBER\rUNSERE WEBSITE':'DOWNLOAD ÜBER UNSERE WEBSITE'),'medium',tx0,ly[2]+6,rows?L.platform-2:(L.label==='1x1'?L.platform-1:L.platform-2),rows?'left':'center','ink',65),sTime+.19,100);
      }
      ornament(c,'Footer · Regel',end[0],end[1]-58,L.label==='16x9'?206:178,1.74);
      fade(addText(c,'Offizielle Website','dar-al-tawhid.de','app',end[0],end[1],end[2],'center','forest',27),1.82,100,6);
      nav=c.layers.addNull();nav.name='Erweiterbarer 4. Bereich · Kids nur nach Prüfung ergänzen';nav.enabled=false;nav.guideLayer=true;
      nav.comment='Nach vollständigem Gruß einsetzen · Originalton oder leise natürliche Atmosphäre · keine Musik · Kids nur bei verifiziertem Angebot und Icon.';
    }
    alert('Drei bearbeitbare Kompositionen erstellt: 16x9, 9x16 und 1x1.\nBitte unter eigener .aep sichern.');
  }catch(e){alert('IVORY & SAGE konnte nicht vollständig aufgebaut werden. Einmal rückgängig machen. '+e.toString()+' (Zeile '+e.line+')');}
  finally{app.endUndoGroup();}
}());
