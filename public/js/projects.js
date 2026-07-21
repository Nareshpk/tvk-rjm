/* ======================================================
   PROJECTS PAGE JAVASCRIPT - POCKETBASE CRUD
====================================================== */

// Projects CRUD Operations
const ProjectsAPI = {
    collection: 'projects',

    async getAll(options = {}) {
        return await PocketBase.list(this.collection, options);
    },

    async getById(id) {
        return await PocketBase.getOne(this.collection, id);
    },

    async create(data) {
        return await PocketBase.create(this.collection, data);
    },

    async update(id, data) {
        return await PocketBase.update(this.collection, id, data);
    },

    async delete(id) {
        return await PocketBase.delete(this.collection, id);
    }
};

// Status and category labels
const STATUS_LABELS = {

    "Not Started": "தொடங்கவில்லை",
    "In Progress": "நடைபெறுகிறது",
    "Completed": "முடிந்தது",
    "Delayed": "தாமதம்",
    "On Hold": "நிறுத்தி வைக்கப்பட்டது",
    "Cancelled": "ரத்து செய்யப்பட்டது",
};

const STATUS_BADGE_CLASSES = {
    'completed': 'bg-success',
    'In Progress': 'bg-warning',
    'pending': 'bg-secondary'
};

const CATEGORY_LABELS = {
    'road': 'சாலை',
    'water': 'நீர்',
    'building': 'கட்டிடம்',
    'health': 'சுகாதாரம்',
    'agriculture': 'விவசாயம்',
    'women': 'மகளிர் நலன்',
    'education': 'கல்வி',
    'environment': 'சுற்றுச்சூழல்'
};

// Load and render projects
async function loadProjects() {
    const categoryFilter = document.getElementById('categoryFilter')?.value || 'all';
    const statusFilter = document.getElementById('statusFilter')?.value || 'all';
    const wardFilter = document.getElementById('wardFilter')?.value || 'all';
    const searchInput = document.getElementById('searchInput')?.value.trim() || '';
    const sortBy = document.getElementById('sortBy')?.value || 'date';

    let filter = '';
    const filters = [];

    if (categoryFilter !== 'all') {
        filters.push(`category = "${categoryFilter}"`);
    }

    if (statusFilter !== 'all') {
        filters.push(`status = "${statusFilter}"`);
    }

    if (wardFilter !== 'all') {
        filters.push(`ward = "${wardFilter}"`);
    }

    if (searchInput) {
        filters.push(`(project_id ~ "${searchInput}" || project_name ~ "${searchInput}")`);
    }

    if (filters.length > 0) {
        filter = filters.join(' && ');
    }

    let sort = '-created';
    if (sortBy === 'budget') sort = '-budget';
    if (sortBy === 'progress') sort = '-progress';
    if (sortBy === 'name') sort = 'project_name';

    try {
        const data = await ProjectsAPI.getAll({ filter, sort });
        const projects = data.items;

        updateStatistics(projects);
        renderProjectsCards(projects);
        renderProjectsTable(projects);
        renderCompletedProjects(projects);
    } catch (error) {
        console.error('Failed to load projects:', error);
    }
}

// Update statistics
function updateStatistics(projects) {
    const total = projects.length;
    const completed = projects.filter(p => p.status === 'Completed').length;
    const inProgress = projects.filter(p => p.status === 'In Progress').length;
    const notStarted = projects.filter(p => p.status === 'Not Started').length;
    const totalBudget = projects.reduce((sum, p) => sum + (parseFloat(p.budget) || 0), 0);

    const counters = document.querySelectorAll('.counter');
   
    
    if (counters.length >= 4) {
        counters[0].textContent = total;
        counters[1].textContent = completed;
        counters[2].textContent = inProgress;
        counters[3].textContent = notStarted;
    }
}

// Render projects as cards
function renderProjectsCards(projects) {
    const container = document.getElementById('projectsCards');
    if (!container) return;

    const inProgressProjects = projects.filter(p => p.status === 'In Progress');

    if (inProgressProjects.length === 0) {
        container.innerHTML = '<p class="text-muted">நடைபெறும் திட்டங்கள் இல்லை</p>';
        return;
    }

    container.innerHTML = inProgressProjects.map((project, index) => {
        const statusLabel = STATUS_LABELS[project.status] || project.status;
        const categoryLabel = CATEGORY_LABELS[project.category] || project.category;
        const imageUrl = project?.photo?.length > 0 ? PocketBase.fileUrl(project, project.photo[0]) : 'https://via.placeholder.com/400x300?text=No+Image';

        return `
            <div class="col-md-6 col-lg-4" data-aos="fade-up" data-aos-delay="${(index + 1) * 100}">
                <div class="project-card" data-category="${project.category}" data-status="${project.status}" data-ward="${project.ward}">
                    <div class="project-image">
                        <img src="${imageUrl}" alt="${project.title}">
                        <span class="project-badge">${statusLabel}</span>
                    </div>
                    <div class="project-content">
                        <div class="project-category">${categoryLabel}</div>
                        <h5>${project.project_name || 'திட்டம்'}</h5>
                        <div class="project-meta">
                            <span><i class="fas fa-hashtag"></i> ${project.project_id || '—'}</span>
                            <span><i class="fas fa-rupee-sign"></i> ${formatBudget(project.budget)}</span>
                            <span><i class="fas fa-map-marker-alt"></i> வார்டு ${project.ward || '—'}</span>
                        </div>
                        <div class="project-details">
                            <p><strong>துறை:</strong> ${project.department || '—'}</p>
                            <p><strong>ஒப்பந்தர்:</strong> ${project.contractor || '—'}</p>
                            <p><strong>தொடக்க தேதி:</strong> ${formatDate(project.start_date)}</p>
                            <p><strong>எதிர்பார்க்கப்படும் தேதி:</strong> ${formatDate(project.end_date)}</p>
                        </div>
                        <div class="progress">
                            <div class="progress-bar" style="width: ${project.progress || 0}%;"></div>
                        </div>
                        <div class="progress-text">
                            <span>முன்னேற்றம்</span>
                            <span>${project.progress || 0}%</span>
                        </div>
                        <div class="mt-3">
                            <a href="project-details.html?id=${project.id}" class="btn btn-primary btn-sm w-100">விவரம் காண்</a>
                        </div>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Render projects as table
function renderProjectsTable(projects) {
    const container = document.getElementById('projectsTable');
    if (!container) return;

    const tbody = container.querySelector('tbody');
    if (!tbody) return;

    if (projects.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="text-center">திட்டங்கள் இல்லை</td></tr>';
        return;
    }

    tbody.innerHTML = projects.map(project => {
        const statusLabel = STATUS_LABELS[project.status] || project.status;
        const statusBadgeClass = STATUS_BADGE_CLASSES[project.status] || 'bg-secondary';
        const categoryLabel = CATEGORY_LABELS[project.category] || project.category;

        return `
            <tr>
                <td><span class="badge bg-primary">${project.projectId || '—'}</span></td>
                <td>${project.title || '—'}</td>
                <td>${categoryLabel}</td>
                <td>வார்டு ${project.ward || '—'}</td>
                <td>${formatBudget(project.budget)}</td>
                <td>
                    <div class="progress" style="height: 20px;">
                        <div class="progress-bar" style="width: ${project.progress || 0}%;">${project.progress || 0}%</div>
                    </div>
                </td>
                <td><span class="badge ${statusBadgeClass}">${statusLabel}</span></td>
                <td><button class="btn btn-sm btn-outline-primary" onclick="viewProject('${project.id}')">விவரம்</button></td>
            </tr>
        `;
    }).join('');
}

// Render completed projects
function renderCompletedProjects(projects) {
    const container = document.getElementById('completedProjects');
    if (!container) return;

    const completedProjects = projects.filter(p => p.status === 'Completed');

    if (completedProjects.length === 0) {
        container.innerHTML = '<p class="text-muted">முடிவடைந்த திட்டங்கள் இல்லை</p>';
        return;
    }

    container.innerHTML = completedProjects.map((project, index) => {
        const categoryLabel = CATEGORY_LABELS[project.category] || project.category;
        const completionDate = project.end_date ? formatDate(project.end_date) : '—';

        return `
            <div class="col-md-6 col-lg-4" data-aos="fade-up" data-aos-delay="${(index + 1) * 100}">
                <div class="card">
                    <div class="card-body">
                        <div class="d-flex justify-content-between align-items-start mb-3">
                            <div>
                                <span class="badge bg-success mb-2">${project.project_id || '—'}</span>
                                <h5 class="card-title">${project.project_name || 'திட்டம்'}</h5>
                                <p class="text-muted small">${categoryLabel} | வார்டு ${project.ward || '—'}</p>
                            </div>
                            <span class="badge bg-success">முடிவடைந்தது</span>
                        </div>
                        <p class="card-text">${project.description || '—'}</p>
                        <div class="row mt-3">
                            <div class="col-6">
                                <small class="text-muted">பட்ஜெட்: ${formatBudget(project.budget)}</small>
                            </div>
                            <div class="col-6 text-end">
                                <small class="text-muted">முடிவு: ${completionDate}</small>
                            </div>
                        </div>
                        <button class="btn btn-sm btn-outline-primary mt-3" onclick="viewProject('${project.id}')">விவரம் காண்</button>
                    </div>
                </div>
            </div>
        `;
    }).join('');
}

// Helper functions
function formatBudget(budget) {
    if (!budget) return '—';
    const num = parseFloat(budget);
    if (num >= 10000000) return (num / 10000000).toFixed(1) + ' கோடி';
    if (num >= 100000) return (num / 100000).toFixed(1) + ' லட்சம்';
    return num.toLocaleString('ta-IN');
}

function formatDate(dateStr) {
    if (!dateStr) return '—';
    const date = new Date(dateStr);
    return date.toLocaleDateString('ta-IN');
}

function viewProject(id) {
    window.location.href = `project-details.html?id=${id}`;
}

// View mode switching
function switchViewMode(mode) {
    const cardsView = document.getElementById('projectsCards');
    const tableView = document.getElementById('projectsTable');

    if (mode === 'cards') {
        cardsView.style.display = 'block';
        tableView.style.display = 'none';
    } else if (mode === 'table') {
        cardsView.style.display = 'none';
        tableView.style.display = 'block';
    }
}

// Event listeners
document.addEventListener('DOMContentLoaded', function () {
    if (!document.getElementById('projectsCards') && !document.getElementById('projectsTable')) {
        return;
    }

    // Load initial projects
    loadProjects();

    // Filter button
    const filterBtn = document.querySelector('button:has(.fa-filter)');
    if (filterBtn) {
        filterBtn.addEventListener('click', loadProjects);
    }

    // Search button
    const searchBtn = document.querySelector('#searchInput + button');
    if (searchBtn) {
        searchBtn.addEventListener('click', loadProjects);
    }

    // Refresh button
    const refreshBtn = document.querySelector('button:has(.fa-sync-alt)');
    if (refreshBtn) {
        refreshBtn.addEventListener('click', loadProjects);
    }

    // View mode change
    const viewModeSelect = document.getElementById('viewMode');
    if (viewModeSelect) {
        viewModeSelect.addEventListener('change', function () {
            switchViewMode(this.value);
        });
    }

    // Sort change
    const sortBySelect = document.getElementById('sortBy');
    if (sortBySelect) {
        sortBySelect.addEventListener('change', loadProjects);
    }

    // Filter selects
    const categoryFilter = document.getElementById('categoryFilter');
    const statusFilter = document.getElementById('statusFilter');
    const wardFilter = document.getElementById('wardFilter');

    [categoryFilter, statusFilter, wardFilter].forEach(select => {
        if (select) {
            select.addEventListener('change', loadProjects);
        }
    });

    // Search on enter
    const searchInput = document.getElementById('searchInput');
    if (searchInput) {
        searchInput.addEventListener('keypress', function (e) {
            if (e.key === 'Enter') {
                loadProjects();
            }
        });
    }
});

/* ======================================================
   HOME PAGE PROJECTS PREVIEW
====================================================== */
const HOME_PREVIEW_LIMIT = 4;

const ProjectsHomeAPI = {
    toggleViewAll(show) {
        const el = document.getElementById('home-projects-view-all');
        if (el) el.classList.toggle('d-none', !show);
    },

    renderProjects(containerId, projects) {
        const container = document.getElementById(containerId);
        if (!container) return;

        if (!projects || projects.length === 0) {
            console.log('No projects to render on home page, keeping fallback content');
            return;
        }

        const preview = projects.slice(0, HOME_PREVIEW_LIMIT);

        container.innerHTML = preview.map((project, index) => {
            const statusLabel = STATUS_LABELS[project.status] || project.status || 'செயலில்';
            const categoryLabel = CATEGORY_LABELS[project.category] || project.category || '';
            const imageUrl = project?.photo?.length > 0
                ? PocketBase.fileUrl(project, project.photo[0])
                : 'https://via.placeholder.com/400x300?text=No+Image';
            const year = project.start_date
                ? new Date(project.start_date).getFullYear()
                : (project.end_date ? new Date(project.end_date).getFullYear() : '—');

            return `
                <div class="col-md-6 col-lg-4">
                    <div class="project-card" data-aos="fade-up" data-aos-delay="${(index + 1) * 100}" data-category="${project.category || ''}">
                        <div class="project-image">
                            <img src="${imageUrl}" alt="${project.project_name || 'திட்டம்'}">
                            <span class="project-badge">${statusLabel}</span>
                        </div>
                        <div class="project-content">
                            <div class="project-category">${categoryLabel}</div>
                            <h5>${project.project_name || 'திட்டம்'}</h5>
                            <div class="project-meta">
                                <span><i class="fas fa-rupee-sign"></i> ${formatBudget(project.budget)}</span>
                                <span><i class="fas fa-calendar"></i> ${year}</span>
                            </div>
                            <div class="progress">
                                <div class="progress-bar" style="width: ${project.progress || 0}%;"></div>
                            </div>
                            <div class="progress-text">
                                <span>முன்னேற்றம்</span>
                                <span>${project.progress || 0}%</span>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        if (typeof AOS !== 'undefined') {
            AOS.refresh();
        }

        this.wireProjectFilter();
    },

    wireProjectFilter() {
        const filterContainer = document.getElementById('home-project-filter');
        if (!filterContainer) return;

        const freshFilter = filterContainer.cloneNode(true);
        filterContainer.parentNode.replaceChild(freshFilter, filterContainer);

        const filterBtns = freshFilter.querySelectorAll('button');
        const projectCards = document.querySelectorAll('#home-projects-container .project-card');

        if (filterBtns.length === 0 || projectCards.length === 0) return;

        filterBtns.forEach(btn => {
            btn.addEventListener('click', () => {
                filterBtns.forEach(b => b.classList.remove('active'));
                btn.classList.add('active');

                const filter = btn.getAttribute('data-filter');

                projectCards.forEach(card => {
                    const col = card.closest('.col-md-6');
                    const show = filter === 'all' || card.getAttribute('data-category') === filter;
                    if (col) {
                        col.style.display = show ? '' : 'none';
                    } else {
                        card.style.display = show ? 'block' : 'none';
                    }
                });
            });
        });
    },

    async loadAndRender(containerId, options = {}) {
        const limit = options.limit || HOME_PREVIEW_LIMIT;

        try {
            const data = await ProjectsAPI.getAll({
                filter: 'status = "In Progress"',
                sort: '-created',
                perPage: limit
            });

            if (data.items && data.items.length > 0) {
                this.renderProjects(containerId, data.items);
                this.toggleViewAll((data.totalItems || data.items.length) > limit);
                console.log('Home projects loaded from PocketBase:', data.items.length, 'items');
            } else {
                console.log('No projects data from PocketBase, using fallback content');
            }

            return data;
        } catch (error) {
            console.error('Error loading home projects from PocketBase, using fallback content:', error);
            return null;
        }
    }
};

window.ProjectsHomeAPI = ProjectsHomeAPI;
