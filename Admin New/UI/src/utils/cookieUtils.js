export const setCookie = (name, value, options = {}) => {
    const { path = '/', expires, secure } = options;
    let cookieString = `${name}=${encodeURIComponent(value)}; path=${path};`;
  
    if (expires) {
      cookieString += `expires=${expires.toUTCString()};`;
    }
    if (secure) {
      cookieString += 'Secure;';
    }
  
    document.cookie = cookieString;
  };
  
  export const getCookie = (name) => {
    const cookies = document.cookie.split('; ');
    for (let cookie of cookies) {
      const [key, value] = cookie.split('=');
      if (key === name) {
        return decodeURIComponent(value);
      }
    }
    return null;
  };
  
  export const deleteCookie = (name) => {
    document.cookie = `${name}=; path=/; expires=Thu, 01 Jan 1970 00:00:00 UTC;`;
  };
  