let date=new Date(),workouts=[],plan=null;

async function loadCalendar(){
  const host=document.querySelector("#selected-workouts");
  try{
    const [workoutRows,planResult]=await Promise.all([FitTrackAPI.workouts(),FitTrackAPI.plan()]);
    workouts=workoutRows;
    plan=planResult.plan||(await FitTrackAPI.generatePlan()).plan;
    render();
  }catch(error){
    host.textContent=error.message;
  }
}

function render(){
  const year=date.getFullYear(),month=date.getMonth();
  document.querySelector("#calendar-title").textContent=new Intl.DateTimeFormat(undefined,{month:"long",year:"numeric"}).format(date);
  const first=new Date(year,month,1),start=(first.getDay()+6)%7,days=new Date(year,month+1,0).getDate();
  const host=document.querySelector("#calendar");
  host.replaceChildren();
  for(const label of ["Mon","Tue","Wed","Thu","Fri","Sat","Sun"]){
    const weekday=document.createElement("div");
    weekday.className="weekday";
    weekday.textContent=label;
    host.append(weekday);
  }
  for(let i=0;i<start;i++)host.append(document.createElement("div"));
  for(let day=1;day<=days;day++){
    const key=`${year}-${String(month+1).padStart(2,"0")}-${String(day).padStart(2,"0")}`;
    const planned=plan?.schedule.find(item=>item.date===key)||null;
    const completed=workouts.filter(workout=>workout.date===key);
    const button=document.createElement("button");
    button.type="button";
    button.className=`calendar-day ${key===localDate(new Date())?"today":""} ${planned&&!planned.restDay?"scheduled":""} ${completed.length?"completed":""} ${planned?.restDay?"rest":""}`;
    const number=document.createElement("span");
    number.className="day-number";
    number.textContent=day;
    button.append(number);
    if(planned&&!planned.restDay){
      const indicator=document.createElement("span");
      indicator.className="day-workout";
      indicator.textContent=planned.workout.name;
      button.append(indicator);
    }else if(planned?.restDay){
      const indicator=document.createElement("span");
      indicator.className="day-workout day-rest";
      indicator.textContent="Rest";
      button.append(indicator);
    }
    if(completed.length){
      const status=document.createElement("span");
      status.className="day-complete";
      status.textContent="Completed";
      button.append(status);
    }
    button.setAttribute("aria-label",`${key}${planned&&!planned.restDay?`, planned ${planned.workout.name}`:""}${completed.length?", completed workout":""}`);
    button.addEventListener("click",()=>showDay(key,planned,completed));
    host.append(button);
  }
}

function showDay(key,planned,completed){
  const host=document.querySelector("#selected-workouts");
  host.replaceChildren();
  const heading=document.createElement("div");
  heading.className="page-head";
  const title=document.createElement("h2");
  title.textContent=FitTrackUtils.formatDate(key);
  heading.append(title);
  host.append(heading);
  if(planned?.restDay){
    const rest=document.createElement("p");
    rest.className="muted";
    rest.textContent=planned.title==="Recovery day"?"Recovery day suggested based on your recent check-in.":"Rest day in your plan.";
    host.append(rest);
  }else if(planned?.workout){
    const section=document.createElement("div");
    section.className="recent-row";
    const details=document.createElement("div");
    const name=document.createElement("strong");
    name.textContent=planned.workout.name;
    const meta=document.createElement("div");
    meta.className="muted";
    meta.textContent=`${planned.workout.estimatedMinutes} min · ${planned.workout.targetMuscles.join(", ")}`;
    details.append(name,meta);
    const start=document.createElement("a");
    start.className="button secondary";
    start.href=`/pages/workouts.html?planDate=${encodeURIComponent(key)}`;
    start.textContent="Start workout";
    section.append(details,start);
    host.append(section);
  }else{
    const empty=document.createElement("p");
    empty.className="muted";
    empty.textContent="No workout scheduled.";
    host.append(empty);
  }
  if(completed.length){
    const heading=document.createElement("h3");
    heading.textContent="Completed";
    host.append(heading);
    completed.forEach(workout=>{
      const row=document.createElement("div");
      row.className="recent-row";
      const name=document.createElement("strong");
      name.textContent=workout.name;
      const category=document.createElement("span");
      category.className="tag orange";
      category.textContent=workout.category;
      row.append(name,category);
      host.append(row);
    });
  }
}

function localDate(value){
  return `${value.getFullYear()}-${String(value.getMonth()+1).padStart(2,"0")}-${String(value.getDate()).padStart(2,"0")}`;
}

document.querySelector("#prev-month").onclick=()=>{date=new Date(date.getFullYear(),date.getMonth()-1,1);render()};
document.querySelector("#next-month").onclick=()=>{date=new Date(date.getFullYear(),date.getMonth()+1,1);render()};
loadCalendar();
