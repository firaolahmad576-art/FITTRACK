window.FITTRACK_NAV=[
["Dashboard","/pages/dashboard.html"],["My Plan","/pages/training-plan.html"],["Calendar","/pages/calendar.html"],["Add Workout","/pages/workouts.html"],["Exercise Library","/pages/exercise-library.html"],["Workout History","/pages/history.html"],["Muscle Recovery","/pages/recovery.html"],["AI Coach","/pages/ai-coach.html"],["Statistics","/pages/statistics.html"],["Adaptive Coach","/pages/adaptive-coach.html"],["Settings","/pages/settings.html"]
];

(async()=>{
  if(!window.FitTrackI18n){
    await new Promise((resolve,reject)=>{
      const script=document.createElement("script");
      script.src="/js/i18n.js";
      script.onload=resolve;
      script.onerror=()=>reject(new Error("Could not load the language resources."));
      document.head.append(script);
    });
  }
  if(!FitTrackAPI.token){location.replace("/pages/login.html");return}
  let currentUser;
  try{({user:currentUser}=await FitTrackAPI.get())}catch(e){FitTrackAPI.logout();return}
  if(currentUser.preferences?.language)FitTrackI18n.setLanguage(currentUser.preferences.language);
  if(currentUser.settings?.theme){
    localStorage.setItem("fittrack_theme",currentUser.settings.theme);
    document.documentElement.classList.toggle("light-mode",currentUser.settings.theme==="light");
  }
  if(currentUser.settings?.units)localStorage.setItem("fittrack_units",currentUser.settings.units);
  const path=location.pathname;
  const navLinks=FITTRACK_NAV.map(([label,href])=>`<a class="nav-link ${path===href?"active":""}" href="${href}">${FitTrackI18n.t(label)}</a>`).join("");
  const mobileLinks=FITTRACK_NAV.slice(0,5).map(([label,href])=>`<a class="${path===href?"active":""}" href="${href}">${FitTrackI18n.t(label.replace("Exercise Library","Exercises").replace("Workout History","History").replace("Add Workout","Add"))}</a>`).join("");
  document.body.insertAdjacentHTML("afterbegin",`
    <aside class="sidebar"><a class="brand-mark" href="/pages/dashboard.html">FIT<span>TRACK</span></a><nav class="nav-links">${navLinks}</nav><div class="sidebar-footer"><button id="theme-toggle" class="text-button">Toggle theme</button><button id="logout" class="text-button">Logout</button></div></aside>
    <nav class="bottom-nav">${mobileLinks}</nav>`);
  document.body.classList.add("app-shell");
  document.querySelector(".main-content")?.setAttribute("aria-live","polite");
  document.querySelector("#logout")?.addEventListener("click",()=>FitTrackAPI.logout());
  document.querySelector("#theme-toggle")?.addEventListener("click",()=>{
    document.documentElement.classList.toggle("light-mode");
    localStorage.setItem("fittrack_theme",document.documentElement.classList.contains("light-mode")?"light":"dark");
  });
  if(localStorage.getItem("fittrack_theme")==="light")document.documentElement.classList.add("light-mode");
})();
