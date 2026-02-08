
// Admin Logic

async function checkAdminAuth() {
    const user = await checkAuth();
    if (!user) {
        window.location.href = 'login.html';
        return null;
    }

    // Verify role
    const { data: profile, error } = await supabaseClient
        .from('app_users')
        .select('role')
        .eq('id', user.id)
        .single();

    if (error || !profile || profile.role !== 'admin') {
        console.warn('Admin check failed:', { user, profile, error });
        alert(`Access Denied: Admins only. (Role: ${profile?.role}, Error: ${error?.message})`);
        window.location.href = 'dashboard.html';
        return null;
    }

    return user;
}

async function fetchAdminComplaints(filterStatus = null) {
    const listElement = document.getElementById('admin-complaint-list');
    listElement.innerHTML = '<div class="col-span-full text-center py-10 text-slate-500">Loading all reports...</div>';

    let query = supabaseClient
        .from('complaints')
        .select(`*, app_users:user_id(name)`)
        .order('created_at', { ascending: false });

    if (filterStatus) {
        query = query.eq('status', filterStatus);
    }

    const { data: complaints, error } = await query;

    if (error) {
        console.error('Error fetching complaints:', error);
        listElement.innerHTML = '<div class="col-span-full text-center text-red-500">Error loading reports.</div>';
        return;
    }

    if (complaints.length === 0) {
        listElement.innerHTML = '<div class="col-span-full text-center py-10 text-slate-500">No reports found.</div>';
        return;
    }

    listElement.innerHTML = complaints.map(complaint => renderAdminComplaintCard(complaint)).join('');
}

function renderAdminComplaintCard(complaint) {
    const statusColors = {
        'sent': 'bg-blue-100 text-blue-800 border-blue-200',
        'seen': 'bg-purple-100 text-purple-800 border-purple-200',
        'in_progress': 'bg-amber-100 text-amber-800 border-amber-200',
        'solved': 'bg-emerald-100 text-emerald-800 border-emerald-200'
    };
    const statusDot = {
        'sent': 'bg-blue-500',
        'seen': 'bg-purple-500',
        'in_progress': 'bg-amber-500',
        'solved': 'bg-emerald-500'
    };

    const nextStatus = getNextStatus(complaint.status);
    const nextStatusLabel = getStatusLabel(nextStatus);

    // Image handling
    const imageUrl = complaint.image_data || 'https://via.placeholder.com/400x300?text=No+Image';

    return `
    <article class="bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-700 overflow-hidden shadow-sm flex flex-col md:flex-row">
        <div class="md:w-48 h-48 md:h-auto flex-shrink-0 bg-slate-100 relative group">
             <img src="${imageUrl}" alt="Evidence" class="w-full h-full object-cover">
             <a href="${imageUrl}" target="_blank" class="absolute inset-0 flex items-center justify-center bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity text-white">
                <span class="material-symbols-outlined">visibility</span>
             </a>
        </div>
        <div class="p-5 flex flex-col flex-1 gap-1">
            <div class="flex items-start justify-between">
                <div>
                     <span class="text-xs font-mono text-slate-400">#${complaint.id}</span>
                     <h3 class="font-bold text-lg text-slate-900 dark:text-white">${complaint.description.substring(0, 50)}${complaint.description.length > 50 ? '...' : ''}</h3>
                </div>
                <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusColors[complaint.status] || 'bg-gray-100 text-gray-800'}">
                    <span class="w-1.5 h-1.5 rounded-full ${statusDot[complaint.status] || 'bg-gray-500'} mr-1.5"></span>
                    ${getStatusLabel(complaint.status)}
                </span>
            </div>
            
            <p class="text-sm text-slate-500 mt-1">
                Reported by <span class="font-medium text-slate-700 dark:text-slate-300">${complaint.app_users?.name || 'Anonymous'}</span> on ${new Date(complaint.created_at).toLocaleDateString()}
            </p>
             <p class="text-sm text-slate-500 flex items-center gap-1">
                <span class="material-symbols-outlined text-[16px]">location_on</span>
                ${complaint.latitude.toFixed(4)}, ${complaint.longitude.toFixed(4)}
                <a href="https://www.google.com/maps?q=${complaint.latitude},${complaint.longitude}" target="_blank" class="text-primary hover:underline ml-1">(View Map)</a>
             </p>

            <div class="mt-auto pt-4 flex items-center gap-3">
                <select onchange="updateComplaintStatus(${complaint.id}, this.value)" class="text-sm rounded-lg border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 py-2 pl-3 pr-8 focus:ring-primary focus:border-primary">
                    <option value="sent" ${complaint.status === 'sent' ? 'selected' : ''}>Sent</option>
                    <option value="seen" ${complaint.status === 'seen' ? 'selected' : ''}>Seen</option>
                    <option value="in_progress" ${complaint.status === 'in_progress' ? 'selected' : ''}>In Progress</option>
                    <option value="solved" ${complaint.status === 'solved' ? 'selected' : ''}>Solved</option>
                </select>
            </div>
        </div>
    </article>
    `;
}

function getNextStatus(current) {
    const flow = ['sent', 'seen', 'in_progress', 'solved'];
    const idx = flow.indexOf(current);
    return idx < flow.length - 1 ? flow[idx + 1] : null;
}

function getStatusLabel(status) {
    if (!status) return '';
    return status.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1)).join(' ');
}

async function updateComplaintStatus(id, newStatus) {
    const { error } = await supabaseClient
        .from('complaints')
        .update({ status: newStatus })
        .eq('id', id);

    if (error) {
        alert('Error updating status');
        console.error(error);
    } else {
        // Refresh
        // fetchAdminComplaints(); // Or just update UI toast?
        // Let's reload filtered view
        // Maybe better UX to just show a toast or highlight success?
        // For now, reload simple.
        alert('Status updated!');
    }
}
