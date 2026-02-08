# CityFix - Road Damage Reporting App

This is a static web application for reporting road damage, powered by [Supabase](https://supabase.com) for authentication and data storage.

## Setup

1.  **Configure Supabase:**
    *   Open `js/config.js`.
    *   Replace `YOUR_SUPABASE_URL` and `YOUR_SUPABASE_ANON_KEY` with your actual Supabase project credentials.

2.  **Database Config:**
    *   Ensure your Supabase project has the following tables:
        *   `profiles` (id, name, role) - Linked to Auth Users.
        *   `complaints` (id, user_id, description, latitude, longitude, image_path, status, created_at)
    *   Create a Storage Bucket named `complaint-images` and set public access policies.

## Running Locally

Since this is a static site, you can serve it with any static file server.

**Using VS Code Live Server Extension:**
Right-click `index.html` and select "Open with Live Server".

**Using Node.js (npx):**
```bash
npx serve .
```

**Using Python (only as a server):**
```bash
python3 -m http.server 8000
```

## Deployment

You can deploy this project to any static hosting provider:

*   **Vercel:** Drag and drop the folder or connect your Git repository.
*   **Netlify:** Drag and drop the folder.
*   **GitHub Pages:** Push to a repository and enable Pages (ensure source is set to root).
*   **Supabase Storage:** Upload files to a public bucket (less common for apps, but possible).

## Admin Access

1.  Sign up a user normally.
2.  In your Supabase Dashboard -> Table Editor -> `profiles`.
3.  Change the `role` of your user from `user` to `admin`.
4.  Refresh the app, and you will see an "Admin" link in the navigation (or go to `admin_dashboard.html`).
