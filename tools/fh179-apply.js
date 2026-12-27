const fs = require('fs');
const f = 'C:/Scout/nfratello.github.io/next/Activate/index.html';
let s = fs.readFileSync(f, 'utf8');
const before = (s.match(/<h3>[^<]*<span class="n">\d+<\/span><\/h3>/g) || []).length;
s = s.replace(/(<div class="ind" id="wall-[^"]+"><h3>[^<]*?) <span class="n">\d+<\/span><\/h3>/g, '$1</h3>');
const after = (s.match(/<h3>[^<]*<span class="n">\d+<\/span><\/h3>/g) || []).length;
console.log('badges before', before, 'after', after);

const a = s.indexOf('    var activePop=null,armedTile=null;');
const b = s.indexOf("    window.addEventListener('scroll',hidePop,{passive:true});");
if (a < 0 || b < 0) throw new Error('markers');
const js = `    var activePop=null,armedTile=null,closeTimer=null,popHovered=false;
    var CLOSE_MS=250;
    function clearClose(){if(closeTimer){clearTimeout(closeTimer);closeTimer=null;}}
    function hidePop(){clearClose();popHovered=false;if(activePop){activePop.remove();activePop=null;}armedTile=null;}
    function scheduleClose(after){clearClose();closeTimer=setTimeout(function(){closeTimer=null;if(popHovered)return;hidePop();if(after)after();},CLOSE_MS);}
    function esc(s){return String(s).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
    function showPop(tile,d){
      hidePop();
      var p=document.createElement('a');
      p.className='pop';
      p.href=tile.href;
      p.target='_blank';
      p.rel='noopener';
      p.tabIndex=-1;
      p.setAttribute('aria-label',(d.company||tile.getAttribute('title')||'')+': See the story');
      p.style.cssText='display:block;text-decoration:none;cursor:pointer;z-index:1000;';
      var name=d.company||tile.getAttribute('title')||'';
      p.innerHTML='<div style="font-weight:700;font-size:13px;color:#0f172a;margin-bottom:3px">'+esc(name)+'</div><div style="font-weight:700;font-size:12px;color:#0e7490;margin-bottom:4px">'+esc(d.product)+'</div><div style="margin-bottom:6px;color:#334155">'+esc(d.highlight)+'</div><div style="color:#2563eb;font-weight:600;font-size:12px">See the story</div>';
      p.style.visibility='hidden';
      document.body.appendChild(p);
      var r=tile.getBoundingClientRect();
      var cw=document.documentElement.clientWidth;
      var pw=p.offsetWidth,ph=p.offsetHeight;
      var left=r.left+r.width/2-pw/2;
      left=Math.max(12,Math.min(left,cw-pw-12));
      var below=r.bottom+ph<=window.innerHeight||r.top-ph<0;
      p.style.left=(left+window.scrollX)+'px';
      p.style.top=(below?r.bottom+window.scrollY:r.top+window.scrollY-ph)+'px';
      p.style.visibility='';
      p.addEventListener('mouseenter',function(){popHovered=true;clearClose();});
      p.addEventListener('mouseleave',function(){popHovered=false;if(lastPointerType!=='touch')scheduleClose();});
      activePop=p;
      armedTile=tile;
    }
    var lastPointerType='mouse';
    document.addEventListener('pointerdown',function(e){lastPointerType=e.pointerType;},true);
    tiles.forEach(function(tile){
      var d=byUrl[tile.href];
      if(!d)return;
      tile.addEventListener('mouseenter',function(){
        if(lastPointerType==='touch')return;
        if(activePop&&armedTile===tile){clearClose();return;}
        if(activePop&&popHovered)return;
        if(activePop){scheduleClose(function(){if(tile.matches(':hover'))showPop(tile,d);});return;}
        showPop(tile,d);
      });
      tile.addEventListener('mouseleave',function(){if(lastPointerType!=='touch')scheduleClose();});
      tile.addEventListener('focus',function(){showPop(tile,d);});
      tile.addEventListener('blur',function(){scheduleClose();});
      tile.addEventListener('click',function(e){
        if(lastPointerType!=='touch')return;
        if(armedTile!==tile){e.preventDefault();showPop(tile,d);}
      });
    });
    document.addEventListener('keydown',function(e){if(e.key==='Escape')hidePop();});
    document.addEventListener('click',function(e){
      if(activePop&&!e.target.closest('#on365 .lw a.lt')&&!e.target.closest('.pop'))hidePop();
    });
`;
s = s.slice(0, a) + js + s.slice(b);
fs.writeFileSync(f, s);
