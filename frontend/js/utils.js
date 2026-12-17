window.FitTrackUtils={
  formatDate(date){return new Intl.DateTimeFormat(undefined,{year:"numeric",month:"short",day:"numeric"}).format(new Date(`${date}T12:00:00`))},
  streak(workouts){
    const dates=[...new Set(workouts.map(w=>w.date))].sort();
    if(!dates.length)return {current:0,longest:0,active:false};
    let longest=0,currentRun=0,prev=null;
    for(const date of dates){const d=new Date(`${date}T12:00:00`);if(prev){const diff=Math.round((d-prev)/86400000);currentRun=diff===1?currentRun+1:1}else currentRun=1;longest=Math.max(longest,currentRun);prev=d}
    const today=new Date();today.setHours(12,0,0,0);
    let cursor=new Date(`${dates[dates.length-1]}T12:00:00`);
    const diff=Math.round((today-cursor)/86400000);
    let current=0;
    if(diff<=1){const set=new Set(dates);while(set.has(cursor.toISOString().slice(0,10))){current++;cursor=new Date(cursor);cursor.setDate(cursor.getDate()-1)}}
    return {current,longest,active:diff<=1};
  },
  totals(workouts){
    let exercises=0,reps=0,duration=0,distance=0;
    for(const w of workouts){duration+=Number(w.duration)||0;for(const e of w.exercises||[]){exercises++;if(Array.isArray(e.setLogs))reps+=e.setLogs.filter(set=>set.completed).reduce((sum,set)=>sum+(Number(set.reps)||0),0);else reps+=(Number(e.reps)||0)*(Number(e.completedSets??e.sets)||0);distance+=Number(e.distance)||0}}
    return {workouts:workouts.length,activeDays:new Set(workouts.map(w=>w.date)).size,exercises,reps,duration,distance};
  }
};
