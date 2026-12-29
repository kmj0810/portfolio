const hero=document.querySelector('#hero'),enter=document.querySelector('#enter'),inside=document.querySelector('#inside');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const aboutBody=document.querySelector('.about-body');
const door=hero.querySelector('.door');
let phase='closed';
let autoScrollPending=window.scrollY===0;
const autoOpen=setTimeout(openPortfolio,3000);

function cancelAutoScroll(){
  autoScrollPending=false;
}
function scrollToAbout(){
  aboutBody.scrollIntoView({behavior:reduced.matches?'instant':'smooth',block:'start'});
}
function openPortfolio(){
  if(phase!=='closed')return;
  clearTimeout(autoOpen);
  phase='opening';
  hero.classList.add('ready');
  inside.classList.add('visible');
  inside.setAttribute('aria-hidden','false');
  document.documentElement.classList.remove('intro-locked');
  enter.setAttribute('aria-label','포트폴리오 본문으로 이동');
  scheduleReveal();
  const opening=door.getAnimations?.().find(animation=>animation.transitionProperty==='clip-path');
  if(opening){
    opening.finished.then(finishOpening,finishOpening);
  }else{
    setTimeout(finishOpening,reduced.matches||!autoScrollPending?0:2000);
  }
}
function finishOpening(){
  phase='open';
  if(!autoScrollPending)return;
  setTimeout(()=>{
    if(!autoScrollPending||window.scrollY!==0||homePage.hidden)return;
    cancelAutoScroll();
    scrollToAbout();
  },500);
}
for(const type of ['wheel','touchmove','scroll']){
  window.addEventListener(type,cancelAutoScroll,{passive:true});
}
// A scroll key is also an explicit request to enter. Do not swallow it while opening.
window.addEventListener('keydown',event=>{
  if([' ','Spacebar','PageUp','PageDown','ArrowUp','ArrowDown','Home','End'].includes(event.key))cancelAutoScroll();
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
  else{cancelAutoScroll();scrollToAbout();}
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
const skillScreens=skillsPage.querySelectorAll('.skill-final');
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
// Start projects at the viewport edge. About and Contact require more visible content.
const nav=inside.querySelector('.nav');

// In KakaoTalk the visible area can differ from the CSS viewport.
function trackInAppViewport(){
  if(!/KAKAOTALK/i.test(navigator.userAgent))return;
  const mobile=matchMedia('(max-width:700px)');
  const viewport=window.visualViewport;
  const root=document.documentElement;
  const probe=document.createElement('div');
  probe.style.cssText='position:fixed;top:0;width:0;height:100dvh;visibility:hidden;pointer-events:none';
  document.body.append(probe);

  function update(){
    if(!mobile.matches){
      root.style.removeProperty('--mobile-vh');
      root.style.removeProperty('--viewport-inset');
      return;
    }
    if(viewport && viewport.scale!==1)return;
    const height=viewport?.height || innerHeight;
    if(height<=0)return;
    const cssHeight=probe.getBoundingClientRect().height;
    const inset=Math.max(0,root.clientHeight-height);
    if(Math.abs(cssHeight-height)>1)root.style.setProperty('--mobile-vh',height/100+'px');
    else root.style.removeProperty('--mobile-vh');
    if(inset>1)root.style.setProperty('--viewport-inset',inset+'px');
    else root.style.removeProperty('--viewport-inset');
  }
  update();
  window.addEventListener('resize',update);
  window.addEventListener('pageshow',update);
  viewport?.addEventListener('resize',update);
}
trackInAppViewport();
const targets=[
  ...projectSections.map(section=>({section,anchor:section,className:'reveal',immediate:true,atEdge:true})),
  ...projectSections.map(section=>{
    const point=section.querySelector('.p-key-point');
    return {section:point,anchor:point,className:'reveal',immediate:true};
  }),
  {section:aboutBody,anchor:aboutBody.querySelector('.about-title'),className:'reveal'},
  {section:contactPage,anchor:contactLine,className:'contact-entered'}
];
function isVisible(anchor,atEdge=false,viewportFraction=.25){
  const rect=anchor.getBoundingClientRect();
  const top=Math.max(0,nav.getBoundingClientRect().bottom);
  const visible=Math.min(rect.bottom,innerHeight)-Math.max(rect.top,top);
  const threshold=Math.min(rect.height*.6,(innerHeight-top)*viewportFraction);
  return rect.height>0 && visible>0 && (atEdge || visible>=threshold);
}
function readyToReveal(target){
  return !document.hidden && !reduced.matches && isVisible(target.anchor,target.atEdge)
    && (target.section!==contactPage || isVisible(contactLinks));
}
function updateSkillScreens(){
  for(const screen of skillScreens){
    const entered=!document.hidden && !reduced.matches && isVisible(screen,false,.6);
    screen.classList.toggle('reveal',entered);
  }
}
let revealFrame=0;
function scheduleReveal(){
  if(revealFrame||!inside.classList.contains('motion'))return;
  revealFrame=requestAnimationFrame(()=>{
    revealFrame=0;
    updateSkillScreens();
    for(const target of targets){
      if(target.section.classList.contains(target.className))continue;
      if(!readyToReveal(target)){
        clearTimeout(target.timer);
        target.timer=null;
      }else if(target.immediate){
        target.section.classList.add(target.className);
      }else if(!target.timer){
        target.timer=setTimeout(()=>{
          target.timer=null;
          if(readyToReveal(target))target.section.classList.add(target.className);
        },300);
      }
    }
  });
}
if(window.CSS && CSS.supports('animation-name','reveal-up')){
  inside.classList.add('motion');
  window.addEventListener('scroll',scheduleReveal,{passive:true});
  window.addEventListener('resize',scheduleReveal);
  document.addEventListener('visibilitychange',scheduleReveal);
  if(reduced.addEventListener)reduced.addEventListener('change',scheduleReveal);
  if(document.fonts)document.fonts.ready.then(scheduleReveal);
}
function routeTo(hash,{initial=false}={}){
  if(!initial||hash)cancelAutoScroll();
  scheduleReveal();
  const id=hash.replace(/^#/,'');
  const isProject=projectRouteIds.has(id);
  const wasProject=activeRoute!=='home';
  const isSkills=id==='skills'||id==='tech-stack';
  const isContact=id==='contact';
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
