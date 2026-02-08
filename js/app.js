
// DOM Elements
const complaintList = document.getElementById('complaint-list');
const complaintForm = document.getElementById('complaint-form');

// --- Dashboard Functions ---

async function fetchComplaints(statusFilter = null) {
    if (!complaintList) return; // Not on dashboard page

    complaintList.innerHTML = '<div class="p-8 text-center text-slate-500">Loading reports...</div>';

    let query = supabaseClient
        .from('complaints')
        .select(`
            *,
            app_users:user_id (name)
        `)
        .order('created_at', { ascending: false });

    if (statusFilter) {
        query = query.eq('status', statusFilter);
    }

    const { data: complaints, error } = await query;

    if (error) {
        console.error('Error fetching complaints:', error);
        complaintList.innerHTML = '<div class="p-8 text-center text-red-500">Error loading reports.</div>';
        return;
    }

    renderComplaints(complaints);
}

function renderComplaints(complaints) {
    if (!complaintList) return;

    if (!complaints || complaints.length === 0) {
        complaintList.innerHTML = '<div class="p-8 text-center text-slate-500">No reports found.</div>';
        return;
    }

    complaintList.innerHTML = '';

    complaints.forEach(complaint => {
        const date = new Date(complaint.created_at).toLocaleDateString();
        const userName = complaint.app_users?.name || 'Unknown User';
        const imageSrc = complaint.image_data || 'https://via.placeholder.com/150';

        let statusColor = '';
        if (complaint.status === 'sent') statusColor = 'bg-blue-100 text-blue-800 border-blue-200';
        else if (complaint.status === 'seen') statusColor = 'bg-purple-100 text-purple-800 border-purple-200';
        else if (complaint.status === 'in_progress') statusColor = 'bg-amber-100 text-amber-800 border-amber-200';
        else if (complaint.status === 'solved') statusColor = 'bg-emerald-100 text-emerald-800 border-emerald-200';

        const card = `
            <div class="group flex flex-col sm:flex-row gap-4 p-4 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl hover:shadow-md transition-all">
                <div class="w-full sm:w-32 h-32 shrink-0 rounded-lg bg-slate-100 dark:bg-slate-700 overflow-hidden relative">
                    <img src="${imageSrc}" alt="Complaint Image" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"/>
                </div>
                <div class="flex-1 flex flex-col justify-between">
                    <div class="flex flex-col gap-1">
                        <div class="flex justify-between items-start">
                            <h3 class="text-base font-bold text-slate-900 dark:text-white line-clamp-1 group-hover:text-primary transition-colors">${complaint.description}</h3>
                            <span class="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold border ${statusColor} capitalize">
                                ${complaint.status.replace('_', ' ')}
                            </span>
                        </div>
                        <div class="flex items-center gap-3 text-xs text-slate-500 dark:text-slate-400 mt-1">
                            <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">calendar_today</span> ${date}</span>
                            <span class="flex items-center gap-1"><span class="material-symbols-outlined text-[14px]">person</span> ${userName}</span>
                        </div>
                    </div>
                    <div class="flex items-center justify-between mt-4">
                        <div class="flex items-center gap-1 text-slate-500 dark:text-slate-400 text-xs">
                            <span class="material-symbols-outlined text-[14px]">location_on</span>
                            <span>${complaint.latitude.toFixed(4)}, ${complaint.longitude.toFixed(4)}</span>
                        </div>
                        <a href="complaint_detail.html?id=${complaint.id}" class="text-xs font-bold text-primary hover:text-blue-600 dark:hover:text-blue-400 flex items-center gap-1">
                            View Details <span class="material-symbols-outlined text-[14px]">arrow_forward</span>
                        </a>
                    </div>
                </div>
            </div>
        `;
        complaintList.insertAdjacentHTML('beforeend', card);
    });
}


// --- New Complaint Functions ---

async function submitComplaint(event) {
    event.preventDefault();

    console.log('Submit button clicked');

    const user = await getCurrentUser();

    if (!user) {
        alert('You must be logged in to report an issue.');
        window.location.href = 'login.html';
        return;
    }

    const description = document.getElementById('description').value;
    const latInput = document.getElementById('latitude').value;
    const longInput = document.getElementById('longitude').value;
    const imageFile = document.getElementById('imageInput').files[0];

    if (!description || !latInput || !longInput || !imageFile) {
        alert('Please fill in all fields (Description, Location, and Image).');
        return;
    }

    const latitude = parseFloat(latInput);
    const longitude = parseFloat(longInput);

    const submitBtn = document.getElementById('submitBtn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';


    // 1. Resize & Compress Image (Client-side)
    try {
        const base64Image = await resizeImage(imageFile, 800, 0.7); // Max 800px, 0.7 quality

        // 2. Insert Complaint Record with BLOB data
        const { error: dbError } = await supabaseClient
            .from('complaints')
            .insert([{
                user_id: user.id,
                description: description,
                latitude: latitude,
                longitude: longitude,
                image_data: base64Image,
                status: 'sent'
            }]);

        if (dbError) {
            console.error('FULL DB ERROR:', dbError);
            alert(`Failed to submit report. DB Error: ${dbError.message || JSON.stringify(dbError)}`);
            submitBtn.disabled = false;
            return;
        }

        alert('Report submitted successfully!');
        window.location.href = 'dashboard.html';

    } catch (err) {
        console.error('Error processing image:', err);
        alert('Failed to process image. Please try a smaller file.');
        submitBtn.disabled = false;
    }
}

// Helper: Resize Image
function resizeImage(file, maxWidth, quality) {
    return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.readAsDataURL(file);
        reader.onload = (event) => {
            const img = new Image();
            img.src = event.target.result;
            img.onload = () => {
                const canvas = document.createElement('canvas');
                let width = img.width;
                let height = img.height;

                if (width > maxWidth) {
                    height *= maxWidth / width;
                    width = maxWidth;
                }

                canvas.width = width;
                canvas.height = height;
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, width, height);

                resolve(canvas.toDataURL('image/jpeg', quality));
            };
            img.onerror = (error) => reject(error);
        };
        reader.onerror = (error) => reject(error);
    });
}



// --- Detail Page Functions ---
async function fetchComplaintDetail() {
    const params = new URLSearchParams(window.location.search);
    const id = params.get('id');

    if (!id) {
        alert('No complaint ID specified');
        window.location.href = 'dashboard.html';
        return;
    }

    const { data: complaint, error } = await supabaseClient
        .from('complaints')
        .select(`*, app_users:user_id(name)`)
        .eq('id', id)
        .single();

    if (error) {
        console.error('Error fetching detail:', error);
        document.body.innerHTML = '<div class="p-10 text-center">Error loading complaint.</div>';
        return;
    }

    // Update UI Elements
    document.getElementById('complaint-id').textContent = '#' + complaint.id;
    document.getElementById('complaint-desc').textContent = complaint.description;
    document.getElementById('complaint-date').textContent = new Date(complaint.created_at).toLocaleString();

    // Status Logic
    updateStatusStepper(complaint.status);

    // Image
    if (complaint.image_data) {
        document.getElementById('complaint-image').src = complaint.image_data;
    } else {
        document.getElementById('complaint-image').src = 'https://via.placeholder.com/600x400?text=No+Image';
    }
}

function updateStatusStepper(status) {
    const steps = ['sent', 'seen', 'in_progress', 'solved'];
    const currentIndex = steps.indexOf(status);

    steps.forEach((step, index) => {
        const stepEl = document.getElementById(`step-${step}`);
        if (!stepEl) return;

        // Reset Logic (simplified, normally we switch classes based on state)
        // Here we just assume specific ID manipulation or simple class toggles
        // For brevity in this static conversion, I'll rely on the simplified static logic
        // This part needs the HTML structure to be ready first to be truly effective.
    });
}
