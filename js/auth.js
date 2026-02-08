
// Custom Auth Logic using 'app_users' table

async function registerUser(email, password, name) {
    // Check if user exists
    const { data: existingUser } = await supabaseClient
        .from('app_users')
        .select('id')
        .eq('email', email)
        .single();

    if (existingUser) {
        alert('User already exists with this email.');
        return false;
    }

    // Insert new user
    const { data, error } = await supabaseClient
        .from('app_users')
        .insert([
            { email: email, password: password, name: name, role: 'user' }
        ])
        .select()
        .single();

    if (error) {
        console.error('Error registering:', error.message);
        alert('Error registering: ' + error.message);
        return false;
    }

    if (data) {
        // Auto-login (save to localStorage)
        createSession(data);
        alert('Registration successful!');
        window.location.href = 'dashboard.html';
        return true;
    }
}

async function loginUser(email, password) {
    // Simple fetch match
    const { data, error } = await supabaseClient
        .from('app_users')
        .select('*')
        .eq('email', email)
        .eq('password', password)
        .single();

    if (error || !data) {
        console.error('Error logging in:', error ? error.message : 'Invalid credentials');
        alert('Invalid email or password');
        return false;
    }

    // Login successful
    createSession(data);

    if (data.role === 'admin') {
        window.location.href = 'admin_dashboard.html';
    } else {
        window.location.href = 'dashboard.html';
    }
    return true;
}

function createSession(user) {
    const session = {
        user: user,
        access_token: 'mock-token', // Not really needed for this custom flow but good for compatibility if checking content
    };
    localStorage.setItem('cityfix_session', JSON.stringify(session));
}

async function logoutUser() {
    localStorage.removeItem('cityfix_session');
    window.location.href = 'login.html';
}

async function checkAuth() {
    const sessionStr = localStorage.getItem('cityfix_session');
    if (!sessionStr) return null;

    try {
        const session = JSON.parse(sessionStr);
        return session.user;
    } catch (e) {
        return null;
    }
}

async function getCurrentUser() {
    return checkAuth();
}
