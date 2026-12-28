/* BIOS102 search: half words, misspellings and sound-alike spellings (the same matcher as BIOS101). Used by search.html.
 * index = { v:[every word], e:[{lab,stage,page,href,name,step,of,pic,whole,h:[word numbers in the headings],w:[word numbers in the text]}] } */
(function(root){
'use strict';
var SKIP={a:1,an:1,the:1,of:1,to:1,in:1,on:1,is:1,are:1,and:1,or:1,how:1,what:1,where:1,why:1,does:1,do:1,i:1,my:1,with:1,for:1};
function norm(s){return String(s).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[’']/g,'');}
function words(s){return norm(s).split(/[^a-z0-9]+/).filter(Boolean);}
// how a word sounds, roughly: "sylia" and "cilia", "fosfolipid" and "phospholipid" come out the same
function sound(w){return w.replace(/ph/g,'f').replace(/y/g,'i').replace(/c(?=[ei])/g,'s').replace(/ch|ck|c|q/g,'k').replace(/z/g,'s').replace(/oe|ae/g,'e').replace(/(.)\1+/g,'$1');}
// letters changed, added, dropped or swapped; stops counting past max
function dist(a,b,max){
  if(Math.abs(a.length-b.length)>max)return max+1;
  var p2,p=[],c,i,j,best;
  for(j=0;j<=b.length;j++)p[j]=j;
  for(i=1;i<=a.length;i++){
    c=[i];best=i;
    for(j=1;j<=b.length;j++){
      var v=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1));
      if(i>1&&j>1&&a[i-1]===b[j-2]&&a[i-2]===b[j-1])v=Math.min(v,p2[j-2]+1);
      c[j]=v;if(v<best)best=v;
    }
    if(best>max)return max+1;
    p2=p;p=c;
  }
  return p[b.length];
}
// every site word that could be what was typed, with how good a match it is (1 = exactly)
function expand(q,vocab,sounds){
  var out={},n=0,i,v,s,qs=sound(q),max=q.length<4?0:q.length<7?1:2;
  function put(i,score){if(!out[i]){out[i]=score;n++;}else if(score>out[i])out[i]=score;}
  for(i=0;i<vocab.length;i++){
    v=vocab[i];
    if(v===q)put(i,1);
    else if(q.length>1&&v.indexOf(q)===0)put(i,.85);                 // the start of a word
    else if(q.length>3&&v.indexOf(q)>0)put(i,.6);                    // inside a word
    else if(q.length>3&&v.length===q.length+1&&v===q+'s')put(i,.95);
    else if(q.length>4&&v.length>3&&q.indexOf(v)===0&&q.length-v.length<3)put(i,.8);   // typed "mitochondrias"
  }
  var exact=false;for(i in out)if(out[i]>=.85)exact=true;
  if(!exact&&q.length>2){                                            // nothing starts that way: it is misspelled
    for(i=0;i<vocab.length;i++){
      v=vocab[i];if(v.length<3)continue;s=sounds[i];
      if(s===qs)put(i,.75);
      else if(qs.length>3&&s.indexOf(qs)===0)put(i,.65);
      else if(max){
        var d=dist(q,v,max);
        if(d<=max)put(i,.72-.14*d);
        else if(q.length>4&&v.length>q.length){                      // half a word, and misspelled
          var h=Math.min(dist(q,v.slice(0,q.length),max),dist(q,v.slice(0,q.length+1),max));
          if(h<=max&&(q[0]===v[0]))put(i,.5-.12*h);
        }
        if(!out[i]&&qs.length>3&&dist(qs,s,1)<=1)put(i,.45);
      }
    }
  }
  return out;
}
function make(index){
  var sounds=index.v.map(sound);
  return function(query){
    var asked=words(query),q=asked.filter(function(w){return !SKIP[w];});if(!q.length)q=asked;
    if(!q.length||q.join('').length<2)return {hits:[],used:[],missing:[]};
    var sets=q.map(function(w){return expand(w,index.v,sounds);});
    var hits=[];
    index.e.forEach(function(e){
      var score=0,got=0,found=[];
      sets.forEach(function(set,k){
        var best=0,word='',bonus=0,i,m;
        for(i=0;i<e.h.length;i++){m=set[e.h[i]];if(m&&m*4>bonus){bonus=m*4;if(m>best){best=m;word=index.v[e.h[i]];}}}
        for(i=0;i<e.w.length;i++){m=set[e.w[i]];if(m&&m>best){best=m;word=index.v[e.w[i]];}}
        if(best){got++;score+=best+bonus;found[k]=word;}
      });
      if(got)hits.push({e:e,score:score+(e.pic?.3:0),got:got,found:found});
    });
    var most=0;hits.forEach(function(h){if(h.got>most)most=h.got;});
    hits=hits.filter(function(h){return h.got===most;});
    var stepped={};hits.forEach(function(h){if(h.e.step)stepped[h.e.page+h.e.lab]=1;});
    hits=hits.filter(function(h){return !h.e.whole||!stepped[h.e.page+h.e.lab];});
    hits.sort(function(a,b){return b.score-a.score;});
    // what was really searched for, so the student sees the spelling
    var used=[],missing=[];
    q.forEach(function(w,k){
      var n={},top='',t=0;hits.forEach(function(h){var f=h.found[k];if(f){n[f]=(n[f]||0)+(f===w?1000:1);if(n[f]>t){t=n[f];top=f;}}});
      if(!top)missing.push(w);else used.push(top.indexOf(w)>=0?w:top);
    });
    return {hits:hits,used:used,missing:missing,fixed:used.join(' ')!==q.filter(function(w){return missing.indexOf(w)<0;}).join(' ')};
  };
}
var api={make:make,words:words,sound:sound};
if(typeof module!=='undefined'&&module.exports)module.exports=api;else root.SiteSearch=api;
})(this);
