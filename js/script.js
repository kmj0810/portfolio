const hero=document.querySelector('#hero'),enter=document.querySelector('#enter'),inside=document.querySelector('#inside');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const aboutBody=document.querySelector('.about-body');
function revealAbout(){
  if(!inside.classList.contains('visible'))return;
  const bounds=aboutBody.getBoundingClientRect();
  if(bounds.top < innerHeight * .78 && bounds.bottom > 0)aboutBody.classList.add('reveal');
}
window.addEventListener('scroll',revealAbout,{passive:true});
window.addEventListener('resize',revealAbout);
if('IntersectionObserver' in window){
  new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting))revealAbout()},{threshold:[0,.15,.4]}).observe(aboutBody);
}
let phase='closed';
const autoOpen=setTimeout(openPortfolio,3000);
function openPortfolio(){
  if(phase!=='closed')return;
  clearTimeout(autoOpen);
  phase='opening';
  hero.classList.add('ready');
  inside.classList.add('visible');
  inside.setAttribute('aria-hidden','false');
  document.documentElement.classList.remove('intro-locked');
  revealAbout();
  enter.setAttribute('aria-label','포트폴리오 본문으로 이동');
  setTimeout(()=>{
    phase='open';
  },reduced.matches?0:2000);
}
// A scroll key is also an explicit request to enter. Do not swallow it while opening.
window.addEventListener('keydown',event=>{
  if(![' ','Spacebar','PageDown','ArrowDown'].includes(event.key)||event.altKey||event.ctrlKey||event.metaKey)return;
  const target=event.target;
  if(target&&target!==enter&&target.closest&&target.closest('input,textarea,select,button,a,[contenteditable="true"]'))return;
  if(phase==='closed'||target===enter&&phase==='opening'){
    event.preventDefault();
    if(phase==='closed')openPortfolio();
    window.scrollBy({top:event.key==='ArrowDown'?80:innerHeight*.9,behavior:reduced.matches?'instant':'smooth'});
  }
});
hero.addEventListener('click',event=>{
  if(phase==='closed' && !enter.contains(event.target))openPortfolio();
});
enter.addEventListener('click',()=>{
  if(phase==='closed')openPortfolio();
  else inside.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
});

const projectNav=document.querySelector('#project-nav');
const projectSections=[...document.querySelectorAll('.project')];
function syncProjectNav(){
 const onProjects=!document.getElementById('project-page').hidden;
 if(onProjects)projectNav.setAttribute('aria-current','location');
 else projectNav.removeAttribute('aria-current');
}
window.addEventListener('scroll',syncProjectNav,{passive:true});
window.addEventListener('resize',syncProjectNav);


// Actual view navigation: the home scroll ends at its Projects transition.
// All five projects are visible only on the separate project route.
const homePage=document.querySelector('#home-page');
const projectPage=document.querySelector('#project-page');
const skillsPage=document.querySelector('#skills-page'),skillsNav=document.querySelector('#skills-nav');
const contactPage=document.querySelector('#contact-page'),contactNav=document.querySelector('#contact-nav');

// Measure the actual headline and contact details, so the line never relies on
// an approximate percentage that can land on the email label.
const contactContent=contactPage.querySelector('.contact-content');
const contactHeadline=contactPage.querySelector('#contact-title span');
const contactLinks=contactPage.querySelector('.contact-links');
const contactLine=contactPage.querySelector('.contact-line');
function layoutContactLine(){
  if(contactPage.hidden||innerWidth<=850)return;
  const content=contactContent.getBoundingClientRect();
  const headline=contactHeadline.getBoundingClientRect();
  const links=contactLinks.getBoundingClientRect();
  const gap=Math.max(10,Math.min(20,innerWidth*.012));
  const x=headline.right-content.left+gap;
  const y=headline.top-content.top+headline.height*.77;
  const endX=links.left-content.left-gap;
  const endY=links.top-content.top+links.height*.5;
  contactLine.style.setProperty('--contact-line-x',x+'px');
  contactLine.style.setProperty('--contact-line-y',y+'px');
  contactLine.style.setProperty('--contact-line-w',Math.max(0,endX-x)+'px');
  contactLine.style.setProperty('--contact-line-h',Math.max(0,endY-y)+'px');
}
window.addEventListener('resize',layoutContactLine);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(layoutContactLine);
const projectRouteIds=new Set(projectSections.map(section=>section.id));
let activeRoute='home',homeScroll=0;
if('scrollRestoration' in history)history.scrollRestoration='manual';
function routeTo(hash,{initial=false}={}){
  const id=hash.replace(/^#/,'');
  const isProject=projectRouteIds.has(id);
  const wasProject=activeRoute!=='home';
  const isSkills=id==='skills'||id==='tech-stack';
  const isContact=id==='contact';
  const enteringContact=isContact&&activeRoute!=='contact';
  if(!isContact)contactPage.classList.remove('contact-entered');
  document.body.classList.toggle('contact-route',isContact);
  document.body.classList.toggle('skills-route',isSkills);
  contactPage.hidden=!isContact;
  if(isContact){contactNav.setAttribute('aria-current','location')}else{contactNav.removeAttribute('aria-current')}
  if(isContact){
    if(!wasProject)homeScroll=window.scrollY;
    openPortfolio();activeRoute='contact';homePage.hidden=true;projectPage.hidden=true;skillsPage.hidden=true;
    document.body.classList.add('project-route');document.title='CONTACT | 권문정';
    skillsNav.removeAttribute('aria-current');window.scrollTo({top:0,behavior:'instant'});
    layoutContactLine();
    if(enteringContact)contactPage.classList.add('contact-entered');
    syncProjectNav();return;
  }
  if((isProject||isSkills)&&!wasProject)homeScroll=window.scrollY;
  skillsPage.hidden=!isSkills;
  if(isSkills){
    openPortfolio(); activeRoute='skills'; homePage.hidden=true; projectPage.hidden=true;
    document.body.classList.add('project-route');
    document.title='SKILLS | 권문정';
    skillsNav.setAttribute('aria-current','location');
    document.getElementById(id).scrollIntoView({behavior:'instant',block:'start'});
    syncProjectNav(); return;
  }
  skillsNav.removeAttribute('aria-current');
  if(isProject && !wasProject)homeScroll=window.scrollY;
  if(isProject){
    openPortfolio();
    activeRoute='projects';
    homePage.hidden=true;
    projectPage.hidden=false;
    document.body.classList.add('project-route');
    document.title='PROJECTS | 권문정';
    document.getElementById(id).scrollIntoView({behavior:'instant',block:'start'});
    syncProjectNav();
    return;
  }
  activeRoute='home';
  homePage.hidden=false;
  projectPage.hidden=true;
  document.body.classList.remove('project-route');
  document.title='권문정 | OPEN IT.';
  if(id==='about'){
    openPortfolio();
    aboutBody.scrollIntoView({behavior:'instant',block:'start'});
  }else if(id==='hero'){
    window.scrollTo({top:0,behavior:'instant'});
  }else if(wasProject){
    window.scrollTo({top:homeScroll,behavior:'instant'});
  }else if(initial){
    window.scrollTo({top:0,behavior:'instant'});
  }
  revealAbout();
  syncProjectNav();
}
// Use history navigation so Back/Forward are supported, within a portable HTML file.
document.addEventListener('click',event=>{
  const a=event.target.closest('a[href^="#"]');
  if(!a||event.defaultPrevented||event.button!==0||event.ctrlKey||event.metaKey||event.altKey||event.shiftKey)return;
  const hash=a.getAttribute('href');
  if(!projectRouteIds.has(hash.slice(1))&&!['#hero','#about','#skills','#tech-stack','#contact'].includes(hash))return;
  event.preventDefault();
  if(location.hash!==hash)history.pushState(null,'',hash);
  routeTo(hash);
});
window.addEventListener('popstate',()=>routeTo(location.hash));
window.addEventListener('hashchange',()=>routeTo(location.hash));
routeTo(location.hash,{initial:true});
