(() => {
  const login=document.querySelector("#login-form");
  const register=document.querySelector("#register-form");
  const error=document.querySelector("#auth-error");
  async function submit(form,type){
    error.textContent="";
    const body=Object.fromEntries(new FormData(form));
    if(type==="register" && body.password!==body.confirmPassword){error.textContent="Passwords do not match.";return}
    if(type==="register" && window.FitTrackI18n)body.language=FitTrackI18n.getLanguage();
    const button=form.querySelector("button[type=submit]");
    button.disabled=true;
    try{
      const result=await FitTrackAPI.request(`/auth/${type}`,{method:"POST",body:JSON.stringify(body)});
      FitTrackAPI.setToken(result.token);
      if(result.user?.preferences?.language && window.FitTrackI18n)FitTrackI18n.setLanguage(result.user.preferences.language);
      location.href=type==="register"||!result.user.onboarding_complete?"/pages/onboarding.html":"/pages/dashboard.html";
    }catch(e){error.textContent=e.message}finally{button.disabled=false}
  }
  login?.addEventListener("submit",e=>{e.preventDefault();submit(login,"login")});
  register?.addEventListener("submit",e=>{e.preventDefault();submit(register,"register")});
  document.querySelector("#forgot-password")?.addEventListener("click",async()=>{
    const email=prompt("Enter your account email:");
    if(!email)return;
    try{await FitTrackAPI.request("/auth/forgot-password",{method:"POST",body:JSON.stringify({email})});alert("If the account exists, reset instructions were requested.");}catch(e){alert(e.message)}
  });
})();
