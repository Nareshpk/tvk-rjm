# PocketBase Database Setup Guide

This guide explains how to set up PocketBase for the TVK Rajendram grievance management system.

## Prerequisites

1. Download and install PocketBase from https://pocketbase.io/docs/
2. Start the PocketBase server (default: `http://127.0.0.1:8090`)

## Collection Setup

### 1. Create the "grievances" Collection

1. Open PocketBase Admin UI at `http://127.0.0.1:8090/_/`
2. Login with your admin credentials
3. Click "New Collection" 
4. Name it: `grievances`
5. Set type to: `Base`

### Add Fields to the Collection

Add the following fields to the `grievances` collection:

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| grievanceNumber | text | Yes | Auto-generated tracking number (e.g., TVK2024011234) |
| fullName | text | Yes | Complainant's full name |
| fatherName | text | No | Father's name |
| mobile | text | Yes | 10-digit mobile number |
| email | email | No | Email address |
| aadhar | text | No | 12-digit Aadhar number |
| address | text | Yes | Full address |
| street | text | Yes | Street/Ward name |
| ward | number | Yes | Ward number (1-18) |
| category | text | Yes | Category (road, water, electricity, etc.) |
| priority | text | Yes | Priority (low, medium, high, urgent) |
| subject | text | Yes | Grievance subject |
| description | text | Yes | Detailed description |
| location | url | No | Google Maps link |
| status | select | Yes | Status (Received, Assigned, In Progress, Resolved, Rejected) |
| photo | file | No | Photo upload (max 5MB) |

### Configure Status Select Options

For the `status` field, add these options:
- Received
- Assigned
- In Progress
- Resolved
- Rejected

### API Rules Configuration

Configure the following API rules for the `grievances` collection:

#### Create Rule
- **Create**: Public access (for grievance submission)
- **Read**: Public access (for status checking)
- **Update**: Admin only (for status management)
- **Delete**: Admin only (for grievance deletion)

Or for more security:
- **Create**: Public access
- **List**: Public access
- **View**: Public access
- **Update**: Admin only
- **Delete**: Admin only

### 2. Create the "village_administration" Collection

1. Click "New Collection" 
2. Name it: `village_administration`
3. Set type to: `Base`

#### Add Fields to village_administration

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| designation | text | Yes | Role title (e.g., ஊராட்சி தலைவர், துணை தலைவர்) |
| name | text | Yes | Person's name |
| description | text | No | Additional description |
| photo | file | No | Profile photo (optional) |
| order | number | No | Display order (default: 0) |

#### API Rules for village_administration
- **Create**: Admin only
- **List**: Public access
- **View**: Public access
- **Update**: Admin only
- **Delete**: Admin only

### 3. Create the "achievements" Collection

1. Click "New Collection" 
2. Name it: `achievements`
3. Set type to: `Base`

#### Add Fields to achievements

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| title | text | Yes | Achievement title |
| description | text | Yes | Achievement description |
| icon | text | No | Font Awesome icon class (e.g., fa-tint, fa-road) |
| order | number | No | Display order (default: 0) |

#### API Rules for achievements
- **Create**: Admin only
- **List**: Public access
- **View**: Public access
- **Update**: Admin only
- **Delete**: Admin only

### 4. Create the "services" Collection

1. Click "New Collection" 
2. Name it: `services`
3. Set type to: `Base`

#### Add Fields to services

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| title | text | Yes | Service title |
| description | text | Yes | Service description |
| icon | text | No | Font Awesome icon class (e.g., fa-file-alt, fa-home) |
| order | number | No | Display order (default: 0) |

#### API Rules for services
- **Create**: Admin only
- **List**: Public access
- **View**: Public access
- **Update**: Admin only
- **Delete**: Admin only

### 5. Create the "projects" Collection

1. Click "New Collection" 
2. Name it: `projects`
3. Set type to: `Base`

#### Add Fields to projects

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| project_id | text | Yes | Project ID (e.g., PRJ001) |
| project_name | text | Yes | Project title |
| category | select | Yes | Category (road, water, building, health, agriculture, women, education, environment) |
| status | select | Yes | Status (Not Started, In Progress, Completed, Delayed, On Hold, Cancelled) |
| ward | number | Yes | Ward number (1-18) |
| budget | number | No | Budget in rupees |
| progress | number | Yes | Progress percentage (0-100) |
| department | text | No | Department name |
| contractor | text | No | Contractor name |
| start_date | date | No | Start date |
| end_date | date | No | Expected completion date |
| description | text | No | Project description |
| photo | file | No | Project image (optional) |
| order | number | No | Display order (default: 0) |

#### Configure Category Select Options

For the `category` field, add these options:
- road
- water
- building
- health
- agriculture
- women
- education
- environment

#### Configure Status Select Options

For the `status` field, add these options:
- Not Started
- In Progress
- Completed
- Delayed
- On Hold
- Cancelled

#### API Rules for projects
- **Create**: Admin only
- **List**: Public access
- **View**: Public access
- **Update**: Admin only
- **Delete**: Admin only

### 6. Create the "government_schemes" Collection

1. Click "New Collection"
2. Name it: `government_schemes`
3. Set type to: `Base`

#### Add Fields to government_schemes

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| title | text | Yes | Scheme title (e.g., பிரதான் மந்திரி ஆவாஸ் யோஜனா) |
| name | text | No | Alternative name field |
| description | text | Yes | Scheme description |
| details | text | No | Detailed information |
| category | select | Yes | Category (central, state, welfare, agriculture, education, health, women) |
| benefit | text | No | Benefits of the scheme |
| eligibility | text | No | Eligibility criteria |
| icon | text | No | Font Awesome icon class (e.g., fa-home, fa-tint) |
| link | url | No | External link for more information |
| active | bool | No | Whether scheme is currently active (default: true) |
| order | number | No | Display order (default: 0) |

#### Configure Category Select Options

For the `category` field, add these options:
- central
- state
- welfare
- agriculture
- education
- health
- women

#### API Rules for government_schemes
- **Create**: Admin only
- **List**: Public access
- **View**: Public access
- **Update**: Admin only
- **Delete**: Admin only

### 7. Create the "statistics" Collection

1. Click "New Collection"
2. Name it: `statistics`
3. Set type to: `Base`

#### Add Fields to statistics

| Field Name | Type | Required | Notes |
|------------|------|----------|-------|
| label | text | Yes | Statistic label (e.g., மக்கள் தொகை) |
| name | text | No | Alternative name field |
| value | number | Yes | Statistic value/count |
| count | number | No | Alternative count field |
| category | select | Yes | Category (population, infrastructure, education, health, agriculture, welfare) |
| icon | text | No | Font Awesome icon class (e.g., fa-users, fa-home) |
| order | number | No | Display order (default: 0) |

#### Configure Category Select Options

For the `category` field, add these options:
- population
- infrastructure
- education
- health
- agriculture
- welfare

#### API Rules for statistics
- **Create**: Admin only
- **List**: Public access
- **View**: Public access
- **Update**: Admin only
- **Delete**: Admin only

## Configuration

### Update PocketBase URL

If your PocketBase server is running on a different URL or port, update the `POCKETBASE_URL` in `public/js/pocketbase.js`:

```javascript
const POCKETBASE_URL = "http://127.0.0.1:8090"; // Change this if needed
```

For production:
```javascript
const POCKETBASE_URL = "https://your-pocketbase-domain.com";
```

## Testing the Setup

### For Grievances
1. Start your PocketBase server
2. Open `grievance.html` in your browser
3. Fill out and submit a grievance form
4. Check the PocketBase Admin UI to verify the record was created
5. Use `grievance-status.html` to check the grievance status
6. Use `admin-grievances.html` to manage grievances (update status, delete)

### For About Page
1. Add sample data to the 3 collections in PocketBase Admin UI:
   - `village_administration` - Add administrators with roles
   - `achievements` - Add achievements with icons
   - `services` - Add services with icons
2. Open `about.html` in your browser
3. Verify that administration, achievements, and services load dynamically
4. Check browser console for any errors

### For Development Projects Page
1. Add sample project data to the `projects` collection in PocketBase Admin UI
2. Open `development-projects.html` in your browser
3. Verify that projects load dynamically with filters and search
4. Check browser console for any errors

### For Index Page (Government Schemes & Statistics)
1. Add sample data to the 2 collections in PocketBase Admin UI:
   - `government_schemes` - Add government schemes with categories, icons, and details
   - `statistics` - Add village statistics with categories, icons, and values
2. Open `index.html` in your browser
3. Verify that government schemes and statistics load dynamically
4. Check browser console for any errors

## CRUD Operations Summary

The application now supports full CRUD operations for grievances:

### Create (C)
- **File**: `grievance.html` with inline JavaScript
- **Function**: Form submission creates new grievance records
- **API**: `PocketBase.create('grievances', formData)`

### Read (R)
- **Files**: 
  - `grievance-status.html` - Search by tracking number
  - `admin-grievances.html` - List all with filters
- **Functions**: 
  - `PocketBase.list()` - Get all records with filtering
  - `PocketBase.getOne()` - Get single record by ID
  - `GrievanceAPI.getByTrackingNumber()` - Search by tracking number

### Update (U)
- **File**: `admin-grievances.html`
- **Function**: Update grievance status
- **API**: `PocketBase.update('grievances', id, data)`

### Delete (D)
- **File**: `admin-grievances.html`
- **Function**: Delete grievance records
- **API**: `PocketBase.delete('grievances', id)`

### About Page Collections (READ Only)

The about page uses 3 collections for displaying information:

#### village_administration
- **File**: `about.html` with `about.js`
- **Function**: Display village administration team
- **API**: `AdministrationAPI.getAll()`
- **Fields**: designation, name, description, photo, order

#### achievements
- **File**: `about.html` with `about.js`
- **Function**: Display village achievements
- **API**: `AchievementsAPI.getAll()`
- **Fields**: title, description, icon, order

#### services
- **File**: `about.html` with `about.js`
- **Function**: Display village services
- **API**: `ServicesAPI.getAll()`
- **Fields**: title, description, icon, order

Note: These collections are READ-only on the frontend. Admin can manage them through PocketBase Admin UI.

#### projects
- **File**: `development-projects.html` with `projects.js`
- **Function**: Display development projects with filtering and search
- **API**: `ProjectsAPI.getAll()`
- **Fields**: project_id, project_name, category, status, ward, budget, progress, department, contractor, start_date, end_date, description, photo, order

Note: This collection is READ-only on the frontend. Admin can manage projects through PocketBase Admin UI.

#### government_schemes
- **File**: `index.html` with `government-schemes.js`
- **Function**: Display government schemes with categories
- **API**: `GovernmentSchemesAPI.getAll()`
- **Fields**: title, name, description, details, category, benefit, eligibility, icon, link, active, order

Note: This collection is READ-only on the frontend. Admin can manage schemes through PocketBase Admin UI.

#### statistics
- **File**: `index.html` with `statistics.js`
- **Function**: Display village statistics with categories and counter animation
- **API**: `StatisticsAPI.getAll()`
- **Fields**: label, name, value, count, category, icon, order

Note: This collection is READ-only on the frontend. Admin can manage statistics through PocketBase Admin UI.

## Security Notes

1. **Authentication**: Consider adding authentication for the admin page
2. **Validation**: Add server-side validation in PocketBase hooks
3. **Rate Limiting**: Implement rate limiting for grievance submissions
4. **File Uploads**: Configure file size limits and allowed types
5. **HTTPS**: Use HTTPS in production for secure data transmission

## Troubleshooting

### Connection Issues
- Ensure PocketBase server is running
- Check the `POCKETBASE_URL` in `pocketbase.js`
- Verify CORS settings in PocketBase

### Form Submission Errors
- Check browser console for error messages
- Verify all required fields are present in the collection
- Ensure file upload field is configured correctly

### Status Updates Not Working
- Verify API rules allow updates for admin users
- Check that you're logged in as admin in PocketBase
- Ensure the status field has the correct options configured

## Additional Resources

- PocketBase Documentation: https://pocketbase.io/docs/
- PocketBase API Reference: https://pocketbase.io/docs/api-overview
- PocketBase Go SDK: https://github.com/pocketbase/pocketbase
