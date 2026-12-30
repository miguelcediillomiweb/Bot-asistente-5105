(() => {
  const robot = document.getElementById('robot');
  const speech = document.getElementById('speech');
  const mood = document.getElementById('mood');
  const accessory = document.getElementById('accessory');
  const weatherFx = document.getElementById('weatherFx');
  const tempEl = document.getElementById('temp');
  const weatherText = document.getElementById('weatherText');
  const messages = {
    hello:['¡Hola! Qué gusto saludarte.','¡Bienvenido! Soy tu asistente de Ruta 5105.'],
    wink:['¡Psst! Aquí estoy para ayudarte.','¡Un gusto atenderte!'],
    think:['Déjame revisar eso…','Estoy pensando cómo ayudarte mejor.'],
    surprise:['¡Vaya! ¡Eso sí que es una sorpresa!'],
    love:['¡Ese producto te gustó! 💙','¡Buena elección!'],
    dance:['¡Eso merece un pequeño baile!'],
    celebrate:['¡Pedido enviado! ¡Muchas gracias! 🎉','¡Excelente! Ya quedó tu pedido.'],
    sleep:['Zzz… Aquí sigo, por si me necesitas.']
  };
  let idleTimer, lastActivity = Date.now(), currentWeather = 'clear';

  function say(text, state='happy') {
    speech.textContent = text;
    mood.textContent = ({happy:'¡Listo para ayudarte!',thinking:'Estoy pensando…',love:'¡Qué buena elección!',sleep:'Tomando un pequeño descanso…',celebrate:'¡Pedido celebrado!'})[state] || '¡Listo para ayudarte!';
  }
  function act(name) {
    robot.className = 'robot-wrap ' + (name === 'hello' ? 'waving' : name === 'wink' ? 'wink blushing' : name === 'think' ? 'thinking' : name === 'surprise' ? 'surprised' : name === 'love' ? 'loving blushing' : name === 'dance' ? 'dancing' : name === 'celebrate' ? 'celebrating dancing' : name === 'sleep' ? 'sleeping' : '');
    const choices = messages[name] || messages.hello;
    say(choices[Math.floor(Math.random()*choices.length)], name === 'think' ? 'thinking' : name === 'love' ? 'love' : name === 'sleep' ? 'sleep' : name === 'celebrate' ? 'celebrate' : 'happy');
    activity();
    if(name === 'love' || name === 'celebrate') burstHearts();
    clearTimeout(window.robotReset);
    window.robotReset = setTimeout(() => robot.className='robot-wrap', 4300);
  }
  function burstHearts(){
    for(let i=0;i<5;i++){
      const h=document.createElement('span');h.textContent='💙';h.style.cssText=`position:absolute;left:${35+Math.random()*35}%;top:${25+Math.random()*35}%;font-size:${17+Math.random()*14}px;animation:heartUp 1.5s ease-out forwards;z-index:20;pointer-events:none`;
      robot.appendChild(h);setTimeout(()=>h.remove(),1600);
    }
  }
  const style=document.createElement('style');style.textContent='@keyframes heartUp{to{transform:translateY(-90px) scale(1.4);opacity:0}}';document.head.appendChild(style);

  function setWeather(kind, temp=null, label='') {
    currentWeather=kind; accessory.innerHTML=''; weatherFx.innerHTML='';
    if(kind==='cold') accessory.innerHTML='<div class="hat"></div><div class="scarf"></div>';
    if(kind==='hot') accessory.innerHTML='<div class="glasses"></div>';
    if(kind==='rain') {accessory.innerHTML='<div class="umbrella">☂️</div>';weatherFx.innerHTML='<span class="raindrop">💧</span><span class="raindrop">💧</span><span class="raindrop">💧</span>';}
    if(kind==='clear' && temp!==null && temp>=25) accessory.innerHTML='<div class="glasses"></div>';
    if(temp!==null){tempEl.textContent=Math.round(temp)+'°C';weatherText.textContent=label || 'Reyes Acozac · automático';}
  }
  async function loadWeather(){
    try{
      // Coordenadas aproximadas de Reyes Acozac/Tecámac, Estado de México.
      const url='https://api.open-meteo.com/v1/forecast?latitude=19.71&longitude=-98.97&current=temperature_2m,precipitation,rain,showers,weather_code&timezone=America%2FMexico_City';
      const r=await fetch(url,{cache:'no-store'});if(!r.ok)throw new Error('weather');
      const data=await r.json(), c=data.current, t=c.temperature_2m, wet=(c.precipitation>0 || c.rain>0 || c.showers>0 || [51,53,55,61,63,65,80,81,82,95,96,99].includes(c.weather_code));
      const kind=wet?'rain':t<15?'cold':t>=25?'hot':'clear';
      const labels={rain:'Lluvia · Reyes Acozac',cold:'Frío · Reyes Acozac',hot:'Calor · Reyes Acozac',clear:'Clima agradable · Reyes Acozac'};
      setWeather(kind,t,labels[kind]);
    }catch(e){weatherText.textContent='Clima no disponible';}
  }
  function activity(){lastActivity=Date.now();clearTimeout(idleTimer);scheduleIdle();}
  function scheduleIdle(){
    clearTimeout(idleTimer);
    idleTimer=setTimeout(()=>{
      if(Date.now()-lastActivity>55000){
        const idle=[()=>{say('¡Aquí estoy si necesitas ayuda!');robot.className='robot-wrap wink';},()=>{say('¿Ya encontraste tus productos favoritos?');robot.className='robot-wrap'},()=>{say('¡Échale un vistazo a las promociones!');robot.className='robot-wrap'}];
        idle[Math.floor(Math.random()*idle.length)]();
      }
      scheduleIdle();
    },60000+Math.random()*60000);
  }
  document.querySelectorAll('[data-action]').forEach(b=>b.addEventListener('click',()=>act(b.dataset.action)));
  document.querySelectorAll('[data-weather]').forEach(b=>b.addEventListener('click',()=>{const k=b.dataset.weather;setWeather(k, k==='cold'?10:k==='hot'?29:k==='rain'?18:22, 'Simulación de prueba');activity();}));
  robot.addEventListener('click',()=>act('hello'));
  robot.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();act('hello');}});
  activity();loadWeather();setInterval(loadWeather,30*60*1000);
})();