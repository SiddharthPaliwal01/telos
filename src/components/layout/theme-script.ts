export const THEME_STORAGE_KEY = 'careerhub-theme';

/**
 * Tiny script inlined in <head>: applies the saved theme before the first paint,
 * so a dark-mode user never sees a flash of the light theme.
 */
export const themeScript = `try{var t=localStorage.getItem('${THEME_STORAGE_KEY}');if(t)document.documentElement.dataset.theme=t;}catch(e){}`;
