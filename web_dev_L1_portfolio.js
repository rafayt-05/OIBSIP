document.addEventListener('DOMContentLoaded',()=>{
  const toggle = document.querySelector('.nav-toggle');
  const navList = document.querySelector('.nav-list');
  toggle.addEventListener('click',()=>{
    navList.classList.toggle('show');
  });

  // Close mobile nav when a link is clicked
  navList.querySelectorAll('a').forEach(a=>{
    a.addEventListener('click',()=>navList.classList.remove('show'))
  })
  
  // Highlight current section in nav based on scroll (simple)
  const sections = document.querySelectorAll('main section[id]');
  const navLinks = document.querySelectorAll('.nav-list a');
  function onScroll(){
    let fromTop = window.scrollY + 80;
    sections.forEach(section=>{
      if(section.offsetTop <= fromTop && (section.offsetTop + section.offsetHeight) > fromTop){
        navLinks.forEach(link=>{link.classList.remove('active'); if(link.getAttribute('href') === '#'+section.id){link.classList.add('active'); link.setAttribute('aria-current','true')}else{link.removeAttribute('aria-current')}})
      }
    })
  }
  window.addEventListener('scroll', onScroll);

  // Contact form handling (AJAX to Formspree or similar)
  const form = document.getElementById('contact-form');
  if(form){
    const status = document.getElementById('form-status');
    form.addEventListener('submit', async (e)=>{
      e.preventDefault();
      status.hidden = true;
      const data = new FormData(form);
      try{
        const resp = await fetch(form.action, {
          method: form.method,
          body: data,
          headers: { 'Accept': 'application/json' }
        });
        if(resp.ok){
          status.textContent = 'Thanks — your message was sent.';
          status.hidden = false;
          form.reset();
        } else {
          const json = await resp.json().catch(()=>null);
          status.textContent = (json && json.error) ? json.error : 'There was an error sending your message.';
          status.hidden = false;
        }
      }catch(err){
        status.textContent = 'Network error. Please try again later.';
        status.hidden = false;
      }
    })
  }
});