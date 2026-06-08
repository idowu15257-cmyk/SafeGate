# SafeGate Lite (Showcase Edition)

**SafeGate Lite** is a lightweight, mobile-first, QR-code-based safety reporting portal. It is designed specifically for rapid deployment, demonstrations, internal showcases, and small-scale operations (up to 100 users). 

The application prioritizes speed, responsive design, and intuitive user flows, allowing visitors to report safety hazards instantly without account creation, while providing a secure portal for safety responders to track and resolve incidents.

---

## 🚀 Key Features

### 👤 Visitor Portal (Unauthenticated)
* **QR-Ready Design**: Mobile-first interface optimized for scanning on-site QR codes.
* **Instant Submission**: File safety reports anonymously or with contact details.
* **Media Upload**: Optional photo attachment (up to 5MB) for visual evidence of hazards.
* **Secure Submission**: Submits directly to Supabase Storage and PostgreSQL with Row Level Security (RLS) enabled.
* **Reference Number Tracking**: Generates a unique reference ID (`SG-YYYYMMDD-XXXX`) immediately upon submission for tracking.

### 🛡️ Responder Dashboard (Authenticated)
* **Secure Sign-In**: Authentication powered by Supabase Auth (Pre-provisioned accounts).
* **Summary KPIs**: Live metrics tracking Total Reports, Open Incidents, Resolved Incidents, and Critical Emergencies.
* **Incident Directory**: Responsive card-and-table list showing all reports with sortable options (newest first).
* **Robust Filtering**: Instantly search by company or reference ID, and filter by report status and incident type.
* **Interactive Details Viewer**: Open any report to view description text and attached safety photos in an interactive lightbox modal.
* **Resolution Control Panel**: Dropdown menus to instantly adjust status (`SUBMITTED`, `RECEIVED`, `IN_PROGRESS`, `RESOLVED`) and severity (`Low`, `Medium`, `High`, `Critical`) with immediate background persistence.
* **Data Export**: One-click utility to export currently filtered reports into a clean CSV spreadsheet.

---

## 🛠️ Technology Stack

* **Frontend**: React 19, TypeScript, Vite
* **Styling**: Tailwind CSS v4 (configured with Google Font 'Inter')
* **Icons**: Lucide React
* **Backend**: Supabase (PostgreSQL, Auth, and Storage)
* **Build Validation**: Verified with zero compilation errors and warnings (`tsc -b && vite build`)

---

## ⚙️ Project Installation & Local Setup

### 1. Clone & Install Dependencies
Navigate to the project directory and run:
```bash
npm install
```

### 2. Configure Environment Variables
Copy the local environment template file:
```bash
cp .env.example .env
```
Open `.env` and paste your Supabase Project credentials:
```env
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key-here
```

### 3. Initialize Supabase Database
1. Open your **Supabase Dashboard** and go to the **SQL Editor**.
2. Create a new query, copy the full contents of `supabase_setup.sql` in this repository, and click **Run**.
3. This creates the schema, setup triggers, and inserts **20 mock seed reports** to populate your dashboard automatically.

### 4. Create storage bucket
1. In the Supabase Dashboard, click on **Storage**.
2. Click **New Bucket** and name it exactly `safegate-photos`.
3. Toggle **Public** to `ON` and click **Create**.
4. In the policies tab, apply the following configurations:
   * **Insert Policy**: Allow public (anonymous) uploads.
   * **Select Policy**: Restrict select/read access to authenticated users only.

### 5. Provision Responder Accounts
1. In the Supabase Dashboard, go to **Authentication** -> **Users** and click **Add User** -> **Create User**.
2. Copy the UUID of the newly created user.
3. Open the `users` table under **Table Editor** or **SQL Editor** and link the account:
   ```sql
   INSERT INTO public.users (id, email, role) 
   VALUES ('USER_UUID_HERE', 'responder@company.com', 'responder');
   ```

### 6. Run Locally
Start the local development server:
```bash
npm run dev
```
Open your browser to `http://localhost:5173`.

---

## 🌐 Production Deployment to Vercel

1. Push your repository to GitHub.
2. In the Vercel Dashboard, select **Add New Project** and import your repository.
3. Add the following **Environment Variables** in the Vercel settings panel:
   * `VITE_SUPABASE_URL`
   * `VITE_SUPABASE_ANON_KEY`
4. Click **Deploy**. Vercel will build the TypeScript project and host the application.
