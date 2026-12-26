// Runs before the first paint so dark mode never flashes white
export const settingsScript = `try{var d=document.documentElement,t=localStorage.getItem("theme")||"light";d.dataset.theme=t;d.dataset.sound=localStorage.getItem("sound")||"on"}catch(e){}`;
