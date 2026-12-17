window.FitTrackAPI = {
  token: localStorage.getItem("fittrack_token"),
  async request(path, options={}) {
    const headers={"Content-Type":"application/json",...(options.headers||{})};
    if(this.token) headers.Authorization=`Bearer ${this.token}`;
    const response=await fetch(`/api${path}`,{...options,headers});
    const data=await response.json().catch(()=>({}));
    if(!response.ok) throw new Error(data.error||"Request failed.");
    return data;
  },
  setToken(token){this.token=token;localStorage.setItem("fittrack_token",token)},
  logout(){localStorage.removeItem("fittrack_token");location.href="/pages/login.html"},
  get(){return this.request("/auth/me")},
  workouts(){return this.request("/workouts")},
  plan(){return this.request("/plans")},
  generatePlan(){return this.request("/plans/generate",{method:"POST"})},
  exercises(){return this.request("/exercises")},
  recovery(){return this.request("/recovery")}
};
