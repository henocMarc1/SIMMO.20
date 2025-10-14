async function checkAuth() {
  try {
    const response = await fetch('/api/check-auth');
    const data = await response.json();
    
    if (!data.authenticated && window.location.pathname !== '/login' && !window.location.pathname.endsWith('login.html')) {
      window.location.href = '/login';
    } else if (data.authenticated && (window.location.pathname === '/login' || window.location.pathname.endsWith('login.html'))) {
      window.location.href = '/';
    }
    
    return data;
  } catch (error) {
    console.error('Auth check failed:', error);
    if (window.location.pathname !== '/login' && !window.location.pathname.endsWith('login.html')) {
      window.location.href = '/login';
    }
    return { authenticated: false };
  }
}

async function logout() {
  try {
    await fetch('/api/logout', { method: 'POST' });
    window.location.href = '/login';
  } catch (error) {
    console.error('Logout failed:', error);
  }
}

checkAuth();
