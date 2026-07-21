/* ======================================================
   POCKETBASE API CLIENT (REST only, no SDK)
====================================================== */

const POCKETBASE_URL = "http://127.0.0.1:8090";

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
    fileUrl: pbFileUrl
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

