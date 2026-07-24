
const pb = new PocketBase("http://127.0.0.1:8090");
window.pb = pb;
const POCKETBASE_URL = "http://127.0.0.1:8090";
window.pb = POCKETBASE_URL;
async function pbRequest(path, options = {}) {
    const response = await fetch(`${POCKETBASE_URL}${path}`, options);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
        const message = (data && data.message) || `PocketBase request failed (${response.status})`;
        throw new Error(message);
    }

    return data;
}

function pbList(collection, { filter = "", sort = "", page = 1, perPage = 20 } = {}) {
    const params = new URLSearchParams({ page, perPage });
    if (filter) params.set("filter", filter);
    if (sort) params.set("sort", sort);
    return pbRequest(`/api/collections/${collection}/records?${params.toString()}`);
}

function pbGetOne(collection, id) {
    return pbRequest(`/api/collections/${collection}/records/${id}`);
}

function pbCreate(collection, data) {
    const isFormData = data instanceof FormData;
    return pbRequest(`/api/collections/${collection}/records`, {
        method: "POST",
        headers: isFormData ? undefined : { "Content-Type": "application/json" },
        body: isFormData ? data : JSON.stringify(data)
    });
}

function pbUpdate(collection, id, data) {
    const isFormData = data instanceof FormData;
    return pbRequest(`/api/collections/${collection}/records/${id}`, {
        method: "PATCH",
        headers: isFormData ? undefined : { "Content-Type": "application/json" },
        body: isFormData ? data : JSON.stringify(data)
    });
}

function pbDelete(collection, id) {
    return pbRequest(`/api/collections/${collection}/records/${id}`, {
        method: "DELETE"
    });
}

function pbFileUrl(record, filename) {
    return `${POCKETBASE_URL}/api/files/${record.collectionId}/${record.id}/${filename}`;
}

// Namespace object used throughout the site as `PocketBase.list()`,
// `PocketBase.create()`, etc. (there is no official SDK loaded here -
// these are the REST helpers above, exposed under one object).
window.PocketBase = {
    list: pbList,
    getOne: pbGetOne,
    create: pbCreate,
    update: pbUpdate,
    delete: pbDelete,
    fileUrl: pbFileUrl,
};

// Compatibility shim for code written against the official PocketBase
// SDK's instance API (`pb.collection(name).getList()/.getOne()`,
// `pb.getFileUrl()`), implemented on top of the same REST helpers.
window.pb = {
    collection(name) {
        return {
            getList: (page = 1, perPage = 20, options = {}) =>
                pbList(name, { ...options, page, perPage }),
            getOne: (id, options = {}) => pbGetOne(name, id),
            create: (data) => pbCreate(name, data),
            update: (id, data) => pbUpdate(name, id, data),
            delete: (id) => pbDelete(name, id)
        };
    },
    getFileUrl: pbFileUrl
};

// Exposed so assets/js/realtime.js can open its EventSource against the
// same PocketBase instance without hardcoding the URL a second time.
window.POCKETBASE_URL = POCKETBASE_URL;

class NotificationUI {

    constructor() {
        this.count = 0;
        this.dropdown = null;
        this.waitForBell();
    }

    waitForBell() {

        const bell = document.getElementById("topBarNotifBell");

        if (!bell) {
            console.log("Waiting for notification bell...");
            setTimeout(() => this.waitForBell(), 100);
            return;
        }

        console.log("Notification Bell Found");

        this.bell = bell;

        this.createUI();
        this.bindEvents();
    }

    createUI() {

        const dropdown = document.createElement("div");

        dropdown.id = "notificationDropdown";

        dropdown.innerHTML = `
            <div class="notification-header">
                <h6>
                    <i class="fas fa-bell me-2"></i>
                    Notifications
                </h6>

                <button id="clearNotifications" class="btn btn-sm">
                    Clear
                </button>
            </div>

            <div id="notificationList">
                <div class="notification-empty">
                    No Notifications
                </div>
            </div>
        `;

        document.body.appendChild(dropdown);

        this.dropdown = dropdown;
    }

    bindEvents() {

        this.bell.addEventListener("click", (e) => {

            e.stopPropagation();

            this.dropdown.classList.toggle("show");

        });

        document.addEventListener("click", (e) => {

            if (
                this.dropdown &&
                !this.dropdown.contains(e.target) &&
                e.target !== this.bell &&
                !this.bell.contains(e.target)
            ) {
                this.dropdown.classList.remove("show");
            }

        });

        const clearBtn = document.getElementById("clearNotifications");

        if (clearBtn) {

            clearBtn.addEventListener("click", () => {

                document.getElementById("notificationList").innerHTML = `
                    <div class="notification-empty">
                        No Notifications
                    </div>
                `;

                this.count = 0;

                const badge = document.getElementById("tvkNotifBadge");

                if (badge) {

                    badge.innerHTML = "0";
                    badge.classList.add("d-none");

                }

            });

        }

    }

    add(title, message, icon = "fa-bell") {

        this.count++;

        const badge = document.getElementById("tvkNotifBadge");

        if (badge) {
            badge.innerHTML = this.count;
            badge.classList.remove("d-none");
        }

        const list = document.getElementById("notificationList");

        if (!list) return;

        const empty = list.querySelector(".notification-empty");

        if (empty) empty.remove();

        const item = document.createElement("div");

        item.className = "notification-item";

        item.innerHTML = `
            <div class="notification-icon">
                <i class="fas ${icon}"></i>
            </div>

            <div class="notification-content">

                <div class="notification-title">
                    ${title}
                </div>

                <div class="notification-message">
                    ${message}
                </div>

                <small class="text-muted">
                    Just now
                </small>

            </div>
        `;

        list.prepend(item);
    }

}

window.NotificationUI = new NotificationUI();

pb.collection("news").subscribe("*",(e)=>{

   window.NotificationUI.add(
        `News ${e.action}`,
        e.record.title || "New News Added",
        "fa-newspaper"
    );

});



