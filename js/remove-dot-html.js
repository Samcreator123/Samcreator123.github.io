export function remove_dot_html(isDevelopmentEnv)
{

    if(isDevelopmentEnv)
    {
        return;
    }
    
    if (window.location.pathname.endsWith('.html')) {
        const newPath = window.location.pathname.replace('.html', '');
        // 保留 query 和 hash，否則 #錨點 連結會失效
        window.history.replaceState(null, "", newPath + window.location.search + window.location.hash);
    }

}