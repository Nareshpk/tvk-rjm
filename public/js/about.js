/* ======================================================
   ABOUT PAGE JAVASCRIPT - POCKETBASE CRUD
====================================================== */

// Village Administration CRUD Operations
const AdministrationAPI = {
    collection: 'village_administration',

    async getAll(options = {}) {
        return await PocketBase.list(this.collection, {
            ...options
        });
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

// Achievements CRUD Operations
const AchievementsAPI = {
    collection: 'achievements',

    async getAll(options = {}) {
        return await PocketBase.list(this.collection, {
            ...options
        });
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

// Services CRUD Operations
const ServicesAPI = {
    collection: 'services',

    async getAll(options = {}) {
        return await PocketBase.list(this.collection, {
            ...options
        });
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

// Load and render administration data
async function loadAdministration() {
    const container = document.querySelector('#administration-container');
    if (!container) return;

    try {
        const data = await AdministrationAPI.getAll();
        const administrators = data.items;

        if (administrators.length === 0) {
            container.innerHTML = '<p class="text-muted">நிர்வாக தகவல்கள் இல்லை</p>';
            return;
        }

        container.innerHTML = administrators.map((admin, index) => {
            const iconClass = getIconForRole(admin.role);
            const colorClass = getColorForIndex(index);
            
            return `
                <div class="col-md-6 col-lg-3" data-aos="fade-up" data-aos-delay="${(index + 1) * 100}">
                    <div class="card text-center">
                        <div class="card-body">
                            <div class="avatar mb-3">
                                ${admin.photo ? 
                                    `<img src="${PocketBase.fileUrl(admin, admin.photo)}" alt="${admin.name}" class="rounded-circle" style="width: 100px; height: 100px; object-fit: cover;">` :
                                    `<span class="avatar-initial">${(admin.name || '')[0].toUpperCase()}</span>`
                                }
                            </div>
                            <h5>${admin.designation || 'பதவி'}</h5>
                            <p class="text-muted">${admin.name || 'பெயர்'}</p>
                            <p class="small">${admin.description || ''}</p>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Failed to load administration:', error);
        container.innerHTML = '<p class="text-danger">ஏற்ற முடியவில்லை</p>';
    }
}

// Load and render achievements data
async function loadAchievements() {
    const container = document.querySelector('#achievements-container');
    if (!container) return;

    try {
        const data = await AchievementsAPI.getAll();
        const achievements = data.items;

        if (achievements.length === 0) {
            container.innerHTML = '<p class="text-muted">சாதனை தகவல்கள் இல்லை</p>';
            return;
        }

        container.innerHTML = achievements.map((achievement, index) => {
            const iconClass = achievement.icon || 'fa-star';
            const colorClass = getColorForIndex(index);
            
            return `
                <div class="col-md-6 col-lg-4" data-aos="fade-up" data-aos-delay="${(index + 1) * 100}">
                    <div class="card">
                        <div class="card-body">
                            <div class="d-flex align-items-center">
                                 <div class="icon-box bg-success text-white rounded-circle p-3 me-3">
                                        <i class="fas fa-tint fa-2x"></i>
                                    </div>
                                <div>
                                    <h5 class="card-title">${achievement.title || 'சாதனை'}</h5>
                                    <p class="card-text">${achievement.description || ''}</p>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Failed to load achievements:', error);
        container.innerHTML = '<p class="text-danger">ஏற்ற முடியவில்லை</p>';
    }
}

// Load and render services data
async function loadServices() {
    const container = document.querySelector('#services-container');
    if (!container) return;

    try {
        const data = await ServicesAPI.getAll();
        const services = data.items;

        if (services.length === 0) {
            container.innerHTML = '<p class="text-muted">சேவை தகவல்கள் இல்லை</p>';
            return;
        }

        container.innerHTML = services.map((service, index) => {
            const iconClass = service.icon || 'fa-cog';
            
            return `
                <div class="col-md-4" data-aos="fade-up" data-aos-delay="${(index + 1) * 100}">
                    <div class="service-card">
                       <div class="icon">
                                <i class="fas fa-file-alt"></i>
                            </div>
                        <h5>${service.title || 'சேவை'}</h5>
                        <p>${service.description || ''}</p>
                    </div>
                </div>
            `;
        }).join('');
    } catch (error) {
        console.error('Failed to load services:', error);
        container.innerHTML = '<p class="text-danger">ஏற்ற முடியவில்லை</p>';
    }
}

// Helper functions
function getIconForRole(role) {
    const roleIcons = {
        'ஊராட்சி தலைவர்': 'fa-user-tie',
        'துணை தலைவர்': 'fa-user-tie',
        'ஊராட்சி அலுவலர்': 'fa-user-tie',
        'ஊராட்சி உறுப்பினர்கள்': 'fa-users',
        'default': 'fa-user'
    };
    return roleIcons[role] || roleIcons['default'];
}

function getColorForIndex(index) {
    const colors = ['text-primary', 'text-secondary', 'text-success', 'text-info', 'text-warning', 'text-danger'];
    return colors[index % colors.length];
}

// Load all data when page is ready
document.addEventListener('DOMContentLoaded', function() {
    loadAdministration();
    loadAchievements();
    loadServices();
});
