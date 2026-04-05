# SMIT Connect Portal - Official SMIT Management System

A high-performance, professional enterprise web application built for **Saylani Mass IT Training (SMIT)**. This portal facilitates student enrollment, course management, and administrative workflows like leave approvals and bulk student registration.

---

## 🌟 Key Features

### 1. Unified Portal Authentication
*   **Dual-Role Entry**: Single `/login` page for both Students and Admins with a theme-aware switch.
*   **Auth Persistence**: User session is saved in `localStorage` via Redux persistence, preventing logout on refresh.
*   **Sign-up Restriction**: Only students whose CNIC/Roll Number are pre-uploaded by the Admin in the `students` table can register.
*   **Role-Based Logic**: Signup by default assigns the `STUDENT` role. Admins are manually assigned in the Supabase metadata or database.

### 2. High-Performance Home Page
*   **Premium Branding**: Strict adherence to SMIT Blue (`#0073B7`) and Green (`#5B9A42`).
*   **Dynamic Social Feed**: Mock Facebook feed showing the latest SMIT social updates.
*   **Stats Overview**: Real-time summary of students trained, success rate, and active campuses.
*   **Interactive Hero**: Clear Call-to-Actions for portal login and new course browsing.

### 3. Comprehensive Admin Panel
*   **Account Settings**: Password reset functionality (Old vs New password) and creation of new Admin accounts.
*   **Student Bulk Upload**: Module to upload `.xlsx` / `.xls` Excel sheets to authorize students for portal access.
*   **Course Management**: Real-time management of admissions status (Open/Closed) and course names via interactive modals.
*   **Leave Approval System**: Centralized dashboard to view pending, approved, and rejected leave requests with detailed popups including attachments.

### 4. Student Dashboard
*   **Leave Application**: Students can apply for leave by submitting a date range, reason, and **image attachment**.
*   **Status Tracking**: Live status (Pending/Approved/Rejected) for all submitted leaves.
*   **Course Discovery**: Direct access to newly launched SMIT courses with an easy-apply registration form.

---

## 🗄️ Supabase Database Schema

To make the portal fully functional, create the following tables in your Supabase SQL Editor:

### 1. `students` (Table)
Used for pre-authorizing students and tracking registration status.
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key (Default: auth.uid() or gen_random_uuid()) |
| `cnic` | `text` | Unique identifier used for signup validation |
| `rollNumber` | `text` | Unique roll number (e.g., WM-1001) |
| `name` | `text` | Student's full name |
| `status` | `text` | Default: 'Pending'. Changes to 'Registered' after signup |
| `created_at` | `timestamptz` | Current Timestamp |

### 2. `courses` (Table)
Stores all available IT courses and their admission status.
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key |
| `title` | `text` | Name of the course |
| `description` | `text` | Brief overview |
| `isOpen` | `boolean` | `true` if admissions are open |
| `category` | `text` | e.g., 'Development', 'Designing' |
| `duration` | `text` | e.g., '4 months' |
| `image_url` | `text` | URL of the course thumbnail |

### 3. `leaves` (Table)
Tracks student leave applications.
| Column | Type | Notes |
| :--- | :--- | :--- |
| `id` | `uuid` | Primary Key |
| `student_id` | `uuid` | Foreign Key (References auth.users.id) |
| `dateRange` | `text` | Start and end date of leave |
| `reason` | `text` | Detailed reason for application |
| `status` | `text` | Default: 'Pending'. Options: 'Approved', 'Rejected' |
| `image_url` | `text` | URL to the medical/emergency proof attachment |

---

## 📂 Supabase Storage Buckets
Create a **Public** bucket named:
*   **`leave-attachments`**: Used to store images uploaded by students during leave applications.
    *   *Folder Structure Recommendation*: `{student_id}/filename.ext`

---

## ⚙️ Environment Variables
Create a `.env` file in the root directory:
```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```

---

## 🧭 Project Navigation Guide
*   **Public Site**: `http://localhost:5173/`
*   **Unified Auth**: `http://localhost:5173/login` (Toggle between Student and Admin views)
*   **Admin Dashboard**: Accessible from footer link or after Admin login.
*   **Student Dashboard**: Accessible after Student registration and login.
