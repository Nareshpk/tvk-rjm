import { db } from "./firebase.js";

import {
    collection,
    addDoc,
    serverTimestamp
} from "https://www.gstatic.com/firebasejs/12.0.0/firebase-firestore.js";

const form = document.getElementById("complaintForm");

form.addEventListener("submit", async (e) => {

    e.preventDefault();

    await addDoc(collection(db, "complaints"), {

        name: document.getElementById("name").value,

        mobile: document.getElementById("mobile").value,

        village: document.getElementById("village").value,

        wardNumber: document.getElementById("ward").value,

        category: document.getElementById("category").value,

        description: document.getElementById("description").value,

        location: document.getElementById("location").value,

        priority: document.querySelector('input[name="priority"]:checked').value,

        status: "Pending",

        createdAt: serverTimestamp()

    });

    alert("Complaint Submitted Successfully");

    form.reset();

});