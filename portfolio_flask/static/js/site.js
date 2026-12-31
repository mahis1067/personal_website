const url=p=>p==='home'?'/':'/'+p;
const photos=['Badminton','Painting','CSSA events','Brampton','Campus','Workshops','Side quests','Friends'];
const experience=DATA.experience;
const projects=DATA.projects;
const slugs=DATA.slugs;
// Preview image paths are set in content.json
const previews=DATA.previews||{};
// Keep document labels as a to-do list; publish them by adding a matching
// entry to content.json's optional "media" map: {"Slideshow PDF": "/static/slides.pdf"}.
const media=DATA.media||{};
const escapeAttr=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const image=(src,label,cls='prev')=>src?`<img class="${cls}" src="${escapeAttr(src)}" alt="${escapeAttr(label)}">`:'';
const attachment=label=>{
const src=media[label];
if(typeof src!=='string'||!src.trim())return '';
const href=escapeAttr(src),name=escapeAttr(label);
if(/\.(png|jpe?g|gif|webp|avif|svg)(?:[?#]|$)/i.test(src))return image(src,label,'attachment');
if(/\.(mp4|webm|ogg)(?:[?#]|$)/i.test(src))return `<video class="attachment" src="${href}" controls preload="metadata" aria-label="${name}"></video>`;
return `<p class="btns"><a href="${href}" target="_blank" rel="noopener">${name} ↗</a></p>`;
};
const short=x=>x[0].split(',')[0];
const shot=i=>image(previews[slugs[i]],`${short(projects[i])} preview`);
const info=([t,meta,tags,m,text,docs,links])=>`<b>${t}</b><p class="meta">${meta}</p><p class="tags">${tags.map(v=>`<span>${v}</span>`).join('')}</p>${m?`<div class="metric"><strong>${m[0]}</strong><span>${m[1]}</span></div>`:''}<p>${text}</p>${docs.map(attachment).join('')}<div class="btns">${links.map(l=>`<a href="${l[1]}" target="_blank" rel="noopener">${l[0]} ↗</a>`).join('')}</div>`;
const eslugs=DATA.eslugs;
const eshort=DATA.eshort;
const eshot=i=>image(previews[eslugs[i]],`${eshort[i]} preview`);
const L=(h,p,inner)=>`<a class="rs" href="/${h}"${p==null?'':` data-p="${p}"`}>${inner}</a>`;
const resumeHTML=`<h2>Mahi Shah</h2><p>mahi.shah1067@gmail.com · Brampton, ON</p><p class="btns"><a download="Mahi_Shah_Resume.pdf" href="/static/Mahi_Shah_Resume.pdf">Download PDF</a></p><p class="hint">Hover a section, then click to open it on the site.</p>
<h3>Education</h3>${L('about',null,'<p><strong>BSc. Computer Science Specialist</strong>, University of Toronto, 2025 to 2029. CGPA 3.78/4.0</p><ul><li>Principal’s of Woodsworth College Admission Scholarship</li><li>Dean’s List Scholar 2026</li></ul>')}
<h3>Projects</h3>
${L('curensee',null,'<p><strong>CurenSee, Finances between Friends</strong> (Java, Clean Architecture, Supabase, API, git, JUnit). December 2026</p><ul><li>Built a Java e-transfer and budgeting app with sign-up, friend requests and expense splitting, covering 4 user stories end to end</li><li>Used Clean Architecture so a team of 4 could build features in parallel</li><li>Integrated Supabase (PostgreSQL) and ExchangeRate-API for multi-currency expenses</li></ul>')}
${L('dining-hall',null,'<p><strong>Dining Hall Intelligence, Waste Optimization Predictor</strong> (Python, HTML, CSS, Flask, R). November 2026</p><ul><li>Built and deployed a Flask web app that predicts student turnout and recommends dishes to cook</li><li>Ran regression and feature-importance analysis in R on 500 rows of mock data</li><li>Projected a 27%–44% cut in food waste; recognized at the HELIX Case Competition</li></ul>')}
${L('ttcgraph',null,'<p><strong>TTCGraph, Path Optimization and Delay Prediction System</strong> (Python, Plotly, Dash, git). March 2026</p><ul><li>Applied Dijkstra’s algorithm to real TTC data across 5 subway lines, 11 streetcars and 100+ stations</li><li>Trained decision tree models on historical delay data and visualized routing interactively; graded 91%</li></ul>')}
<h3>Experience</h3>
${L('cssu-developer',null,'<p><strong>Developer</strong>, Computer Science Student Union. Jul 2026 to Dec 2026</p><ul><li>Built Minigit core fundamentals: DAG-based commit trees, branching, 3-way conflict resolution</li><li>Built a content-addressable object store with SHA-1 and zlib; managed 10+ tickets</li></ul>')}
${L('cssa',null,'<p><strong>Director of External Events</strong>, Cybersecurity Student Association. Aug 2026 to present</p><ul><li>Recruited speakers from companies, clubs and non-profits; organized networking events, competitions and office tours</li><li>Co-facilitated workshops for 60+ CS students; led weekly syncs across 20 team members</li></ul>')}
<h3>Certifications and awards</h3>${L('about',null,'<ul><li>Google AI Essential Certificate, Aug 2026</li><li>Cisco Certified Network Associate (CCNA), Jul 2026</li><li>CS50x Course Completion Certificate, Harvard University, Sep 2024</li></ul>')}
<h3>Skills</h3>${L('about',null,'<p>HTML, CSS, R, SQL, Python, Java, C++, Flask, git, C, UML, API, data structures and algorithms. Tools: VScode, IntelliJ, Github Desktop, Github Copilot, git, PyCharm, Microsoft Office</p>')}`;
const contact='<p><a href="https://www.linkedin.com/in/mahi-shah-642273255/" target="_blank" rel="noopener">LinkedIn</a> &nbsp; <a href="mailto:mahi.shah1067@gmail.com">Email</a> &nbsp; <a href="https://github.com/mahis1067" target="_blank" rel="noopener">GitHub</a></p>';
const names={home:'Home',about:'About me',gallery:'Beyond code',resume:'Resume',experience:'Experience',projects:'Projects'};
const slogans={home:'Computer Science student at U of T seeking a software engineering internship.',about:'The person behind the code.',gallery:'The pieces that don’t fit on a resume.',resume:'Hover a section to jump to it.',experience:'Where I’ve contributed.',projects:'Things I’ve built.'};
// Each block is [column, row, width, height, html, type, link]
function blocks(page,wide){
const B=[],add=(d,m,html,type='t',to)=>B.push([...(wide?d:m),html,type,to]);
const nav=(d,m,id)=>add(d,m,`<b>${names[id]}</b>`,'t nav',id);
if(page==='home'){
add([8,2,8,11],[0,0,8,7],image(previews.home,'Mahi Shah')+'<p>Recently built Minigit, a Git-style version control system, in Python.</p>',previews.home?'t photo proj':'t');
nav([1,2,6.6,5.4],[0,7.4,3.8,2.6],'projects');nav([1,7.8,6.6,2.6],[0,10.4,3.8,2.4],'experience');nav([1,10.8,6.6,2.2],[0,13.2,3.8,3],'gallery');
nav([16.4,2,6.6,3.4],[4.2,7.4,3.8,2.6],'resume');nav([16.4,5.8,6.6,3.2],[4.2,10.4,3.8,2.4],'about');
add([16.4,9.4,6.6,3.6],[4.2,13.2,3.8,3],'<b>Certificates</b><p><a href="/ccna">CCNA</a>, Cisco, Jul 2026</p><p><a href="/cs50x">CS50x</a>, Harvard, Sep 2024</p>');
add([1,13.4,22,1.6],[0,16.5,8,1.8],contact,'foot')}
if(page==='about'){
if(previews.about)add([4,0,6.5,9],[.5,0,7,7],image(previews.about,'Mahi Shah'),'t photo proj');
add([10.8,.8,6,5.4],[0,7.3,8,4.4],'<b>About</b><p>Computer Science Specialist at U of T (2025 to 2029), from Brampton. Dean’s List 2026. Off the keyboard, I play badminton and paint.</p>');
add([17.1,1.8,4,4.4],[.4,17.3,7,2.5],'<b>Contact</b>'+contact);
add([10.8,6.5,5,4.4],[0,12,4.8,5],'<b>Skills</b><p>Python, Java, C++, SQL, R, HTML/CSS, Flask, git, REST APIs, Supabase</p>');
add([16.1,6.5,4.6,3.6],[5.1,12.4,2.9,4.6],'<b style="font-size:.9rem">Certifications</b><p>CCNA, Google AI Essentials, CS50x</p>');
nav([5.8,9.3,4.4,2.6],[2,20.1,4,2],'home');
if(!previews.about){
if(wide){B[0][0]=5;B[1][0]=11.3;B[2][0]=5;B[3][0]=10.3;B[4][0]=8;B[4][1]=11.3;}
else B.forEach(b=>b[1]-=7.3);
}}
if(page==='gallery'){
const d=[[0,0,7,11],[7.4,0,7,11],[14.8,0,7,11]],m=[[0,0,8,10],[0,10.3,8,9],[0,19.6,8,9]];
["<div><span class=\"t\"><b>Badminton</b><span class=\"shot\">Photo 1</span><span class=\"shot\">Photo 2</span><span class=\"shot\">Photo 3</span><span class=\"shot\">Video of playing</span></span><span class=\"t\"><b>Badminton</b><p>I don’t have powerful smashes or great height, so I read the game. In a grade 11 ROPSSAA qualifier, we moved back for deep serves, targeted a weak backhand and used cross-net shots. I reached the quarter-finals in junior girls’ doubles and the finals in senior mixed doubles, then coached a junior team of 30+.</p><p class=\"btns\"></p></span></div>", "<div><span class=\"t\"><b>Painting and Nails</b><span class=\"shot\">Photos from Instagram</span></span><span class=\"t\"><b>Painting and Nails</b><p>I like working with colour and detail. I have painted with acrylics, including a Saraswati paint-by-number, and I enjoy nail art as another small canvas.</p><p class=\"btns\"><a href=\"https://www.instagram.com/abi_artszz/\" target=\"_blank\" rel=\"noopener\">Art page</a></p></span></div>", "<div><span class=\"t\"><b>Baking and YouTube</b><span class=\"shot\">Photos from Instagram</span></span><span class=\"t\"><b>Baking and YouTube</b><p>My channel mixes baking, painting and vlogs. It is a creative space, and a way to practise shaping my thoughts in front of a camera.</p><p class=\"btns\"><a href=\"https://www.youtube.com/@mahi.s1067\" target=\"_blank\" rel=\"noopener\">My channel</a></p></span></div>"].forEach((h,i)=>{
const template=document.createElement('template');template.innerHTML=h;
const faces=template.content.querySelectorAll('div>span');
faces[0].querySelectorAll('.shot').forEach(slot=>{slot.outerHTML=attachment(slot.textContent)});
const hasMedia=faces[0].querySelector('img,video,a');
add(d[i],m[i],hasMedia?template.innerHTML:faces[1].innerHTML,hasMedia?'f':'t');
});
nav([8.9,11.4,4,2.2],[2,29,4,2],'home')}
if(page==='resume'){
add([4,0,16,13],[0,0,8,14],resumeHTML,'t doc');
nav([20.5,0.6,3,2.4],[2,14.4,4,2],'home')}
if(page==='projects'){
const d=[[0,0,8,7],[8.3,.6,6.2,5.6],[14.8,0,7.2,6.3],[0,7.3,3.6,4.8],[3.8,7.3,3.8,5.2],[7.8,6.8,3.6,4.8],[11.6,6.6,3.4,5.2],[15.2,6.7,3.4,5],[18.8,6.7,3.2,4.6]],
m=[[0,0,8,6],...[1,2,3,4,5,6,7,8].map(i=>[(i-1)%2*4.1,6.3+Math.floor((i-1)/2)*4.6,3.9,4.4])];
projects.forEach((x,i)=>add(d[i],m[i],shot(i)+`<b>${short(x)}</b>`,'t nav proj',slugs[i]));
nav([9,12.8,4,2],[2,24.9,4,2],'home')}
const n=slugs.indexOf(page);
if(n>=0){
if(shot(n))add([1.5,0,10,9],[0,0,8,6],shot(n),'t proj');
add(shot(n)?[11.8,0,10,12]:[4,0,16,12],shot(n)?[0,6.3,8,14]:[0,0,8,14],info(projects[n]),'t detail');
if(page!=='cs50x')nav([1.5,9.4,4.8,2.4],[0,20.7,3.9,2],'projects');
nav([6.7,9.4,4.8,2.4],[4.1,20.7,3.9,2],'home');
if(!shot(n))B.filter(b=>b[5].includes('nav')).forEach((b,i)=>{b[0]=wide?6.7+i*5.2:b[0];b[1]=wide?12.4:14.4;});
}
if(page==='experience'){
const d=[[0,0,9,7.4],[9.4,.7,9,7.4],[1.2,7.8,7.6,5.6],[9.4,8.5,7.6,5.4]],
m=[[0,0,8,6],[0,6.3,8,6],[0,12.6,3.9,4.6],[4.1,12.6,3.9,4.6]];
experience.forEach((x,i)=>add(d[i],m[i],eshot(i)+`<b>${eshort[i]}</b>`,'t nav proj',eslugs[i]));
nav([17.5,11.4,3.6,2.4],[2,17.5,4,2],'home')}
const e=eslugs.indexOf(page);
if(e>=0){
if(eshot(e))add([1.5,0,10,9],[0,0,8,6],eshot(e),'t proj');
add(eshot(e)?[11.8,0,10,12]:[4,0,16,12],eshot(e)?[0,6.3,8,14]:[0,0,8,14],info(experience[e]),'t detail');
if(page!=='ccna')nav([1.5,9.4,4.8,2.4],[0,20.7,3.9,2],'experience');
nav([6.7,9.4,4.8,2.4],[4.1,20.7,3.9,2],'home');
if(!eshot(e))B.filter(b=>b[5].includes('nav')).forEach((b,i)=>{b[0]=wide?6.7+i*5.2:b[0];b[1]=wide?12.4:14.4;});
}
return B}
slugs.forEach((k,i)=>{names[k]=short(projects[i]);slogans[k]=projects[i][1]});
eslugs.forEach((k,i)=>{names[k]=eshort[i];slogans[k]=experience[i][1]});
const wall=document.getElementById('wall'),page=()=>names[location.pathname.slice(1)]?location.pathname.slice(1):'home';
let u,all=[],cyc;
function render(){
const p=page(),wide=innerWidth>=700,B=blocks(p,wide);
const lo=k=>Math.min(...B.map(b=>b[k])),hi=(k,d)=>Math.max(...B.map(b=>b[k]+b[d]));
const W=hi(0,2)-lo(0),H=hi(1,3)-lo(1)+3.4,m=wide?96:20;
u=Math.max(24,wide?Math.min(72,(innerWidth-2*m)/W,(innerHeight-2*m)/H):(innerWidth-2*m)/W);
const C=innerWidth/u,y0=wide?Math.max(.2,(innerHeight/u-H)/2):.4,dx=(C-W)/2-lo(0),dy=y0+3.4-lo(1);
B.forEach(b=>{b[0]+=dx;b[1]+=dy});
B.push([(C-W)/2,y0,W,3,`<h1>${p==='home'?'Mahi':names[p]}</h1><p>${slogans[p]}</p>`,'head']);
const R=Math.max(innerHeight/u,y0+H+(wide?0:1));
wall.style.fontSize=Math.max(14,Math.min(19,u*.3))+'px';
wall.textContent='';wall.style.height=R*u+'px';all=[];
const place=(el,x,y,w,h)=>{el.style.cssText=`left:${x*u+3}px;top:${y*u+3}px;width:${w*u-6}px;height:${h*u-6}px`;el.dataset.d=(x+y)/(C+R);wall.append(el);all.push(el)};
let k=0;
for(const [x,y,w,h,html,type,to] of B){
const link=type.includes('nav')||type.includes('feat'),btn=type.includes('pick'),el=document.createElement(link?'a':btn?'button':'div');
el.className=type;el.innerHTML=html;if(link){const ext=String(to).startsWith('http');el.href=ext?to:url(to);if(ext){el.target='_blank';el.rel='noopener'}}
place(el,x,y,w,h);
if(type==='f'){el.tabIndex=0;el.onclick=e=>{if(!e.target.closest('a'))el.classList.toggle('on')};el.onkeydown=e=>{if(e.key==='Enter'&&e.target===el)el.classList.toggle('on')}}
}
if(p==='gallery'&&DATA.cetaPhotos?.length){
const gallery=document.createElement('section');
gallery.className='t ceta-gallery';gallery.setAttribute('aria-labelledby','ceta-title');
gallery.innerHTML=`<h2 id="ceta-title">CETA</h2><div class="ceta-photos">${DATA.cetaPhotos.map(photo=>`<img src="${photo.src}" srcset="${photo.small} ${photo.smallWidth}w, ${photo.src} ${photo.width}w" sizes="(min-width: 700px) 340px, calc(100vw - 70px)" width="${photo.width}" height="${photo.height}" alt="${photo.alt}" loading="lazy" decoding="async">`).join('')}</div>`;
const top=(y0+H)*u+24;
gallery.style.cssText=`left:${(C-W)/2*u+3}px;top:${top}px;width:${W*u-6}px;height:auto`;
gallery.dataset.d=1;wall.append(gallery);all.push(gallery);
wall.style.height=`${top+gallery.offsetHeight+32}px`;
}
}
const edge='perspective(600px) rotateY(90deg)';
const flip=out=>all.map(el=>el.animate(out?[{transform:'none'},{transform:edge}]:[{transform:edge},{transform:'none'}],{duration:240,delay:el.dataset.d*350,fill:'both'}).finished);
let run=0;
async function go(){const id=++run;
if(matchMedia('(prefers-reduced-motion:reduce)').matches){render();scrollTo(0,0);return}
await Promise.all(flip(true)).catch(()=>{});if(id!==run)return;
render();scrollTo(0,0);Promise.all(flip(false)).then(()=>all.forEach(e=>e.getAnimations().forEach(a=>a.cancel()))).catch(()=>{})}
addEventListener('popstate',go);
document.addEventListener('click',e=>{const a=e.target.closest('a');
if(!a||e.button||e.metaKey||e.ctrlKey||e.shiftKey||a.target||a.hasAttribute('download'))return;
const u=new URL(a.href);if(u.origin!==location.origin)return;
e.preventDefault();if(u.pathname!==location.pathname){history.pushState(null,'',u.pathname);go()}});
let w=innerWidth;addEventListener('resize',()=>{if(innerWidth!==w){w=innerWidth;render()}});
render();
