const searchInput = document.getElementById("searchInput");
const searchBtn = document.getElementById("searchBtn");
const resetBtn = document.getElementById("resetBtn");
const favoritesBtn = document.getElementById("favoritesBtn");

const booksContainer = document.getElementById("booksContainer");
const resultCount = document.getElementById("resultCount");

const prevBtn = document.getElementById("prevBtn");
const nextBtn = document.getElementById("nextBtn");
const pageNumber = document.getElementById("pageNumber");

const modal = document.getElementById("bookModal");
const modalBody = document.getElementById("modalBody");
const closeModal = document.getElementById("closeModal");

let currentPage = 1;
let currentQuery = "all";
let showingFavorites = false;

let favorites = JSON.parse(localStorage.getItem("favorites")) || [];

searchBtn.addEventListener("click", searchBooks);

searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") searchBooks();
});

resetBtn.addEventListener("click", () => {
    searchInput.value = "";
    currentQuery = "all";
    currentPage = 1;
    showingFavorites = false;
    fetchBooks();
});

favoritesBtn.addEventListener("click", () => {
    showingFavorites = true;
    displayFavorites();
});

nextBtn.addEventListener("click", () => {
    if (!showingFavorites) {
        currentPage++;
        fetchBooks();
    }
});

prevBtn.addEventListener("click", () => {
    if (!showingFavorites && currentPage > 1) {
        currentPage--;
        fetchBooks();
    }
});

closeModal.addEventListener("click", () => {
    modal.classList.remove("active");
});

window.addEventListener("click", (e) => {
    if (e.target === modal) {
        modal.classList.remove("active");
    }
});


function searchBooks() {
    currentQuery = searchInput.value.trim() || "all";
    currentPage = 1;
    showingFavorites = false;
    fetchBooks();
}

function fetchBooks() {
    booksContainer.innerHTML = "Cargando...";

    fetch(`https://openlibrary.org/search.json?q=${currentQuery}&page=${currentPage}`)
        .then(res => res.json())
        .then(data => {
            displayBooks(data.docs.slice(0, 12));
            resultCount.textContent = `Resultados encontrados: ${data.numFound}`;
            pageNumber.textContent = currentPage;
        });
}

function displayBooks(books) {
    booksContainer.innerHTML = "";

    books.forEach(book => {
        const card = document.createElement("div");
        card.classList.add("card");

        const imageUrl = book.cover_i
            ? `https://covers.openlibrary.org/b/id/${book.cover_i}-M.jpg`
            : "https://via.placeholder.com/150";

        const isFavorite = favorites.some(f => f.key === book.key);

        card.innerHTML = `
            <span class="favorite-btn">${isFavorite ? "⭐" : "☆"}</span>
            <img src="${imageUrl}">
            <h3>${book.title}</h3>
            <p><strong>Autor:</strong> ${book.author_name ? book.author_name[0] : "Desconocido"}</p>
            <p><strong>Año:</strong> ${book.first_publish_year || "N/A"}</p>
        `;

        const star = card.querySelector(".favorite-btn");
        star.addEventListener("click", (e) => {
            e.stopPropagation();
            toggleFavorite(book);
        });

        card.addEventListener("click", () => {
            showDetails(book);
        });

        booksContainer.appendChild(card);
    });
}

function toggleFavorite(book) {
    const index = favorites.findIndex(f => f.key === book.key);

    if (index === -1) favorites.push(book);
    else favorites.splice(index, 1);

    localStorage.setItem("favorites", JSON.stringify(favorites));

    if (showingFavorites) displayFavorites();
    else fetchBooks();
}

function displayFavorites() {
    resultCount.textContent = `Favoritos: ${favorites.length}`;
    booksContainer.innerHTML = "";

    if (favorites.length === 0) {
        booksContainer.innerHTML = "<p>No tienes favoritos aún</p>";
        return;
    }

    displayBooks(favorites);
}


function showDetails(book) {
    modal.classList.add("active");
    modalBody.innerHTML = "Cargando información...";

    let workKey = book.key;

    if (workKey.includes("/editions/")) {
        renderModal(book, null);
        return;
    }

    fetch(`https://openlibrary.org${workKey}.json`)
        .then(res => res.json())
        .then(data => {
            renderModal(book, data);
        })
        .catch(() => {
            renderModal(book, null);
        });
}

function renderModal(book, data) {
    const imageUrl = book.cover_i
        ? `https://covers.openlibrary.org/b/id/${book.cover_i}-L.jpg`
        : "https://via.placeholder.com/200";

    let description = "No hay descripción disponible.";

    if (data && data.description) {
        description = typeof data.description === "string"
            ? data.description
            : data.description.value;
    }

    modalBody.innerHTML = `
        <img src="${imageUrl}" style="width:100%; margin-bottom:15px;">
        <h2>${book.title}</h2>
        <p><strong>Autor(es):</strong> ${book.author_name ? book.author_name.join(", ") : "Desconocido"}</p>
        <p><strong>Año:</strong> ${book.first_publish_year || "N/A"}</p>
        <p><strong>Ediciones:</strong> ${book.edition_count || "N/A"}</p>
        <hr>
        <p><strong>Descripción:</strong></p>
        <p>${description}</p>
    `;
}

fetchBooks();