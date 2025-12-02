import { auth } from "./firebase.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/12.5.0/firebase-auth.js";

document.addEventListener("DOMContentLoaded", () => {

    const uploadBtn = document.getElementById("uploadArtBtn");
    const modal = document.getElementById("addArtForm");
    const closeForm = document.getElementById("closeForm");

    const thumbnailInput = document.getElementById("thumbnailFile");
    const projectFileInput = document.getElementById("projectFile");
    const chooseThumbnailBtn = document.getElementById("chooseThumbnailBtn");
    const chooseProjectFileBtn = document.getElementById("chooseProjectFileBtn");

    const imagePreview = document.getElementById("imagePreview");
    const selectedFileName = document.getElementById("selectedFileName");
    const saveArtBtn = document.getElementById("saveArt");

    const gallery = document.getElementById("gallery");

    const detailsModal = document.getElementById("detailsModal");
    const closeDetails = document.getElementById("closeDetails");

    const detailsThumb = document.getElementById("detailsThumb");
    const detailsName = document.getElementById("detailsName");
    const detailsArtist = document.getElementById("detailsArtist");
    const detailsDesc = document.getElementById("detailsDesc");
    const detailsPrice = document.getElementById("detailsPrice");

    const downloadFileBtn = document.getElementById("downloadFileBtn");
    const deleteArtBtn = document.getElementById("deleteArtBtn");

    const commentsList = document.getElementById("commentsList");
    const ratingInput = document.getElementById("ratingInput");
    const commentInput = document.getElementById("commentInput");
    const addCommentBtn = document.getElementById("addCommentBtn");

    let currentArtId = null;
    let thumbnailBase64 = null;
    let projectFileBase64 = null;
    let projectFileName = null;
    let currentUser = null;

    onAuthStateChanged(auth, (user) => {
        if (user) {
            currentUser = user.displayName || user.email;
            console.log("Usuario logueado:", currentUser);
        } else {
            currentUser = null;
            console.log("Usuario no logueado");
        }
    });

    uploadBtn.addEventListener("click", () => {
        if (!currentUser) {
            alert("Debes iniciar sesión para poder subir un proyecto.");
            return;
        }
        modal.classList.remove("hidden");
    });

    closeForm.addEventListener("click", () => {
        modal.classList.add("hidden");
    });

    chooseThumbnailBtn.addEventListener("click", () => {
        thumbnailInput.click();
    });

    thumbnailInput.addEventListener("change", function () {
        const file = this.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            thumbnailBase64 = e.target.result;
            imagePreview.src = thumbnailBase64;
            imagePreview.classList.remove("hidden");
        };
        reader.readAsDataURL(file);
    });

    chooseProjectFileBtn.addEventListener("click", () => {
        projectFileInput.click();
    });

    projectFileInput.addEventListener("change", function () {
        const file = this.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            projectFileBase64 = e.target.result;
            projectFileName = file.name;
            selectedFileName.textContent = `Archivo seleccionado: ${file.name}`;
        };
        reader.readAsDataURL(file);
    });

    saveArtBtn.addEventListener("click", () => {
        const nameInput = document.getElementById("artName");
        const priceInput = document.getElementById("price");
        const descInput = document.getElementById("description");

        if (!nameInput || !priceInput || !descInput) {
            alert("Error: Algunos campos no existen en el DOM");
            return;
        }

        const name = nameInput.value.trim();
        const price = priceInput.value.trim();
        const desc = descInput.value.trim();

        if (!name || !price || !desc || !thumbnailBase64 || !projectFileBase64) {
            alert("Completa todos los campos y sube ambos archivos.");
            return;
        }

        const art = {
            id: Date.now(),
            name,
            artist: currentUser,
            price,
            desc,
            thumbnail: thumbnailBase64,
            file: projectFileBase64,
            fileName: projectFileName,
            comments: []
        };

        const list = JSON.parse(localStorage.getItem("galeria")) || [];
        list.push(art);
        localStorage.setItem("galeria", JSON.stringify(list));

        modal.classList.add("hidden");
        nameInput.value = "";
        priceInput.value = "";
        descInput.value = "";
        imagePreview.src = "";
        imagePreview.classList.add("hidden");
        selectedFileName.textContent = "";
        thumbnailBase64 = null;
        projectFileBase64 = null;
        projectFileName = null;

        loadGallery();
    });

    function loadGallery() {
        gallery.innerHTML = "";
        const list = JSON.parse(localStorage.getItem("galeria")) || [];

        list.forEach(item => {
            const card = document.createElement("div");
            card.className = "arte-tarjeta";

            card.innerHTML = `
                <img src="${item.thumbnail}">
                <div class="art-info">
                    <h3>${item.name}</h3>
                    <p>${item.artist}</p>
                    <p class="price">S/ ${item.price}</p>
                    <button class="download-btn">Ver detalles</button>
                </div>
            `;

            card.querySelector(".download-btn").addEventListener("click", () => {
                openDetails(item);
            });

            gallery.appendChild(card);
        });
    }

    function openDetails(item) {
        currentArtId = item.id;

        detailsThumb.src = item.thumbnail;
        detailsName.textContent = item.name;
        detailsArtist.textContent = item.artist;
        detailsDesc.textContent = item.desc;
        detailsPrice.textContent = "S/ " + item.price;

        deleteArtBtn.style.display = (currentUser && item.artist === currentUser) ? "block" : "none";

        downloadFileBtn.onclick = () => {
            const a = document.createElement("a");
            a.href = item.file;
            a.download = item.fileName;
            a.click();
        };

        deleteArtBtn.onclick = () => deleteArt(item.id);

        loadComments(item);

        detailsModal.classList.remove("hidden");
    }

    closeDetails.addEventListener("click", () => {
        detailsModal.classList.add("hidden");
    });

    function deleteArt(id) {
        let list = JSON.parse(localStorage.getItem("galeria")) || [];
        list = list.filter(p => p.id !== id);
        localStorage.setItem("galeria", JSON.stringify(list));

        detailsModal.classList.add("hidden");
        loadGallery();
    }

    function loadComments(item) {
        commentsList.innerHTML = "";

        item.comments.forEach(c => {
            const div = document.createElement("div");
            div.className = "comment-item";
            div.innerHTML = `<p><strong>${c.user}</strong> - ${"⭐".repeat(c.rating)}</p><p>${c.text}</p>`;
            commentsList.appendChild(div);
        });

        addCommentBtn.onclick = () => addComment(item);
    }

    function addComment(item) {
        const rating = parseInt(ratingInput.value);
        const text = commentInput.value.trim();

        if (!text || !currentUser) return;

        item.comments.push({ rating, text, user: currentUser });

        let list = JSON.parse(localStorage.getItem("galeria")) || [];
        const index = list.findIndex(a => a.id === item.id);
        if (index !== -1) list[index] = item;

        localStorage.setItem("galeria", JSON.stringify(list));

        commentInput.value = "";
        loadComments(item);
    }

    document.getElementById("searchBtn").addEventListener("click", () => {
        const text = document.getElementById("searchInput").value.toLowerCase();
        const list = JSON.parse(localStorage.getItem("galeria")) || [];
        gallery.innerHTML = "";

        list.filter(p => p.name.toLowerCase().includes(text))
            .forEach(item => {
                const card = document.createElement("div");
                card.className = "arte-tarjeta";
                card.innerHTML = `
                    <img src="${item.thumbnail}">
                    <div class="art-info">
                        <h3>${item.name}</h3>
                        <p>${item.artist}</p>
                        <p class="price">S/ ${item.price}</p>
                        <button class="download-btn">Ver detalles</button>
                    </div>
                `;
                card.querySelector(".download-btn").addEventListener("click", () => openDetails(item));
                gallery.appendChild(card);
            });
    });



    loadGallery();
});

