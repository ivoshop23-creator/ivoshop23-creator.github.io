(function(){
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var io = 'IntersectionObserver' in window;
  // reveal
  var rv = document.querySelectorAll('.rv');
  if (!io || reduce) { rv.forEach(function(e){ e.classList.add('in'); }); }
  else {
    var o = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ e.target.classList.add('in'); o.unobserve(e.target); } }); }, {threshold:.15});
    rv.forEach(function(e){ o.observe(e); });
  }
  // videos: play only when visible (saves data and CPU)
  var vids = document.querySelectorAll('video.lv');
  function play(v){ var p = v.play(); if (p && p.catch) p.catch(function(){}); }
  if (!io) { vids.forEach(play); }
  else {
    var vo = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ if(!reduce) play(e.target); } else { e.target.pause(); } }); }, {threshold:.25});
    vids.forEach(function(v){ vo.observe(v); });
  }
  // counters
  function count(el){
    var to = parseFloat(el.getAttribute('data-to')), d = +(el.getAttribute('data-d')||0), t0 = null;
    function step(t){ if(!t0) t0 = t; var k = Math.min(1,(t-t0)/1200); k = 1-Math.pow(1-k,3);
      el.textContent = (to*k).toFixed(d).replace('.',','); if(k<1) requestAnimationFrame(step); }
    requestAnimationFrame(step);
  }
  if (io && !reduce) {
    var co = new IntersectionObserver(function(es){ es.forEach(function(e){ if(e.isIntersecting){ count(e.target); co.unobserve(e.target); } }); }, {threshold:.6});
    document.querySelectorAll('.cnt').forEach(function(e){ co.observe(e); });
  }
  // process: playhead lights segments, then clips drop into Reels
  var segs = document.querySelectorAll('#yt span'), cuts = document.querySelectorAll('#cuts div'), timer = [], running = false;
  if (reduce) { segs.forEach(function(s){ s.classList.add('on'); }); return; }
  function cycle(){
    timer.forEach(clearTimeout); timer = [];
    segs.forEach(function(s){ s.classList.remove('on'); }); cuts.forEach(function(c){ c.classList.remove('on'); });
    var head = document.querySelector('#yt .head'), bar = document.querySelector('#yt .bar');
    [head, bar].forEach(function(n){ n.style.animation = 'none'; void n.offsetWidth; n.style.animation = ''; });
    for (var i = 0; i < 8; i++) (function(i){
      timer.push(setTimeout(function(){ segs[i].classList.add('on'); }, 200 + i*440));
      timer.push(setTimeout(function(){ cuts[i].classList.add('on'); }, 450 + i*440));
    })(i);
    timer.push(setTimeout(cycle, 8000));
  }
  if (io) {
    new IntersectionObserver(function(es){ es.forEach(function(e){
      if (e.isIntersecting && !running) { running = true; cycle(); }
      else if (!e.isIntersecting && running) { running = false; timer.forEach(clearTimeout); }
    }); }, {threshold:.3}).observe(document.getElementById('proc'));
  } else { cycle(); }
})();
