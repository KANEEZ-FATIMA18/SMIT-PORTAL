# 🖼️ Image Upload System - Complete Guide

## ✅ **Changes Made**

### **1. Storage Bucket Updated**
- ❌ Old: `leave-attachments`
- ✅ **New: `Images`** (already created by you)

### **2. All Image Uploads Now Use `Images` Bucket**

---

## 📂 **Folder Structure in `Images` Bucket**

```
Images/
├── courses/          → Course banner images
│   ├── 1698765432_abc123.jpg
│   ├── 1698765433_def456.png
│   └── ...
├── leaves/           → Leave request attachments
│   ├── student-uuid_1698765432.jpg
│   ├── student-uuid_1698765433.png
│   └── ...
└── admins/           → (Future use)
```

---

## 🎯 **Where Images Are Uploaded**

### **1. Course Management (Admin)**
**File:** `src/pages/admin/CourseManagement.jsx`

**Features:**
- ✅ **File upload** instead of URL input
- ✅ Image preview before upload
- ✅ Upload to `Images/courses/` folder
- ✅ Auto-generate unique filename: `courses/{timestamp}_{random}.{ext}`
- ✅ Supported formats: PNG, JPG, WEBP
- ✅ Remove image button (X)

**Flow:**
```
Admin clicks "Add New Course"
    ↓
Clicks upload area → Select image file
    ↓
Preview shows in modal
    ↓
Submit → Image uploaded to Supabase Storage
    ↓
Public URL saved to `courses.image_url` column
    ↓
Image displays on website
```

---

### **2. Leave Requests (Student)**
**File:** `src/pages/student/StudentDashboard.jsx`

**Features:**
- ✅ Optional image attachment
- ✅ Upload to `Images/leaves/` folder
- ✅ Auto-generate unique filename: `leaves/{student_id}_{timestamp}.{ext}`
- ✅ View attachment link in leave list

**Flow:**
```
Student applies for leave
    ↓
Optionally attaches image
    ↓
Submit → Image uploaded to Supabase Storage
    ↓
Public URL saved to `leaves.image_url` column
    ↓
Admin can view attachment
```

---

## 🔧 **Supabase Storage Policies Setup**

### **Step 1: Go to Storage Policies**
Supabase Dashboard → **Storage** → **Images** → **Policies**

### **Step 2: Add These Policies**

#### **Policy 1: Allow Uploads**
```
Policy Name: Authenticated users can upload images
Operation: INSERT
Target Roles: authenticated
Policy Definition: auth.uid() IS NOT NULL
```

#### **Policy 2: Allow Public View**
```
Policy Name: Public can view images
Operation: SELECT
Target Roles: anon, authenticated
Policy Definition: true
```

---

## 📊 **Database Columns Using Images**

| Table | Column | Type | Purpose |
|-------|--------|------|---------|
| `courses` | `image_url` | text | Course banner image URL |
| `leaves` | `image_url` | text | Leave attachment image URL |

**Both columns store the public URL from Supabase Storage.**

---

## 🎨 **UI Changes**

### **Course Management Modal - BEFORE:**
```
Banner Image URL
[Input field for URL]
Placeholder: https://unsplash.com/...
```

### **Course Management Modal - AFTER:**
```
Banner Image *
┌─────────────────────────────┐
│   [Image Preview]      [X]  │ ← Shows selected image
└─────────────────────────────┘

┌─────────────────────────────┐
│   📷 Click to upload        │ ← Upload area
│   PNG, JPG, WEBP (Max 5MB)  │
└─────────────────────────────┘
```

---

## ✅ **What Was Removed**

1. ❌ **URL input field** for course images
2. ❌ **Manual URL entry** requirement
3. ❌ **External image links** dependency

## ✅ **What Was Added**

1. ✅ **File upload** with drag & drop
2. ✅ **Image preview** before submit
3. ✅ **Auto-upload** to Supabase Storage
4. ✅ **Unique filenames** (no conflicts)
5. ✅ **Remove image** button
6. ✅ **Loading state** during upload

---

## 🚀 **How It Works**

### **Course Image Upload:**
```javascript
// 1. Admin selects image file
handleImageChange(e) → Sets imageFile & imagePreview

// 2. On submit, upload to Storage
supabase.storage
  .from('Images')
  .upload(`courses/${timestamp}_${random}.jpg`, imageFile)

// 3. Get public URL
const { data } = supabase.storage
  .from('Images')
  .getPublicUrl(fileName)

// 4. Save URL to database
image_url: data.publicUrl
```

### **Leave Attachment Upload:**
```javascript
// 1. Student selects file
handleFileChange(e) → Sets formData.file

// 2. On submit, upload to Storage
supabase.storage
  .from('Images')
  .upload(`leaves/${studentId}_${timestamp}.jpg`, file)

// 3. Get public URL & save
const { data } = supabase.storage
  .from('Images')
  .getPublicUrl(filePath)

image_url: data.publicUrl
```

---

## 📝 **Testing Checklist**

- [ ] **Course Upload:**
  - [ ] Admin can upload course image
  - [ ] Preview shows before submit
  - [ ] Image appears in courses list
  - [ ] Image displays on website
  - [ ] Can remove/change image

- [ ] **Leave Attachment:**
  - [ ] Student can attach image to leave
  - [ ] Image uploads successfully
  - [ ] "View Attachment" link works
  - [ ] Admin can see attachment

- [ ] **Storage Bucket:**
  - [ ] `Images` bucket exists
  - [ ] Policies are set correctly
  - [ ] Files upload to correct folders
  - [ ] Public URLs work

---

## ⚠️ **Important Notes**

1. **Bucket Name:** Must be exactly `Images` (case-sensitive)
2. **Folder Structure:** Files auto-organize into `courses/` and `leaves/`
3. **File Names:** Auto-generated with timestamp + random string (no conflicts)
4. **Public Access:** All images are publicly accessible via URL
5. **File Size:** Recommend max 5MB per image (can be adjusted in policies)

---

## 🎯 **Summary**

| Feature | Status |
|---------|--------|
| Storage Bucket | ✅ `Images` |
| Course Image Upload | ✅ File upload (no URL) |
| Leave Attachment Upload | ✅ File upload |
| Image Preview | ✅ Before submit |
| Auto-folder Organization | ✅ `courses/`, `leaves/` |
| Public URL Generation | ✅ Automatic |
| Remove Image Option | ✅ Available |
| Build Status | ✅ Success |

**All image uploads now use your `Images` bucket!** 🎉
