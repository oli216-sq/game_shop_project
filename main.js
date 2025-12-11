// Dane gier
const gamesData = [
    {
        id: 1,
        title: "Cyberpunk 2077",
        category: "action",
        price: 79.99,
        originalPrice: 149.99,
        rating: 4.5,
        reviews: 2841,
        image: "cyberpunk.jpg",
        description: "Futurystyczna gra akcji w otwartym świecie",
        features: ["Świat Open World", "Zaawansowana historia", "Wymiana wyposażenia"]
    },
    {
        id: 2,
        title: "The Witcher 3",
        category: "rpg",
        price: 39.99,
        originalPrice: 59.99,
        rating: 4.7,
        reviews: 8934,
        image: "wiedzmin3.jpg",
        description: "Epicka przygoda Geralta z Rivii",
        features: ["Historia", "Rozległy świat", "DLC dostępne"]
    },
    {
        id: 3,
        title: "Minecraft",
        category: "casual",
        price: 27.99,
        originalPrice: 27.99,
        rating: 4.7,
        reviews: 15234,
        image: "minecraft.jpg",
        description: "Buduj i baw się bez ograniczeń",
        features: ["Multiplayer", "Kreatywna gra", "Wspiera mody"]
    }
];

// Koszyk
let cart = JSON.parse(localStorage.getItem('gameCart')) || [];
let currentFilter = 'all';
let currentSort = 'popular';
let selectedGameForModal = null;

// Inicjalizacja
document.addEventListener('DOMContentLoaded', () => {
    renderGames();
    updateCartCount();
    setupEventListeners();
});

// Setup Event Listenery
function setupEventListeners() {
    // Przyciski filtrów
    document.querySelectorAll('.filter-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
            currentFilter = btn.dataset.filter;
            renderGames();
        });
    });

    // Sortowanie
    document.getElementById('sortSelect').addEventListener('change', (e) => {
        currentSort = e.target.value;
        renderGames();
    });

    // Przycisk koszyka
    document.getElementById('cartBtn').addEventListener('click', openCart);

    // Wyszukiwanie
    document.getElementById('searchInput').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        const filteredGames = gamesData.filter(game =>
            game.title.toLowerCase().includes(searchTerm) ||
            game.description.toLowerCase().includes(searchTerm)
        );
        renderGames(filteredGames);
    });

    // Zamykanie modala przy kliknięciu poza nim
    window.addEventListener('click', (e) => {
        const cartModal = document.getElementById('cartModal');
        const productModal = document.getElementById('productModal');
        if (e.target === cartModal) closeCart();
        if (e.target === productModal) closeProductModal();
    });
}

// Renderuj gry
function renderGames(gamesToRender = null) {
    let filtered = gamesToRender || filterGames();
    filtered = sortGames(filtered);

    const gamesGrid = document.getElementById('gamesGrid');
    gamesGrid.innerHTML = '';

    if (filtered.length === 0) {
        gamesGrid.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #64748b;">Nie znaleziono gier</p>';
        return;
    }

    filtered.forEach((game, index) => {
        const gameCard = createGameCard(game);
        gamesGrid.appendChild(gameCard);
        // Animacja opóźniona
        setTimeout(() => {
            gameCard.style.animation = 'fadeIn 0.5s ease';
        }, index * 50);
    });
}

// Filtruj gry
function filterGames() {
    if (currentFilter === 'all') {
        return gamesData;
    }
    return gamesData.filter(game => game.category === currentFilter);
}

// Sortuj gry
function sortGames(games) {
    const sorted = [...games];
    switch (currentSort) {
        case 'price-low':
            return sorted.sort((a, b) => a.price - b.price);
        case 'price-high':
            return sorted.sort((a, b) => b.price - a.price);
        case 'newest':
            return sorted.reverse();
        case 'popular':
        default:
            return sorted.sort((a, b) => b.rating - a.rating);
    }
}
function createGameCard(game) {
    const card = document.createElement('div');
    card.className = 'game-card';

    const badgeHTML = game.originalPrice > game.price ?
        `<div class="game-badge">-${Math.round((1 - game.price / game.originalPrice) * 100)}%</div>` : '';

    const priceHTML = game.price === 0 ?
        '<p class="game-price">DARMOWE</p>' :
        (game.originalPrice > game.price ?
            `<p><span class="game-price discount">${game.originalPrice} zł</span> <span class="game-price">${game.price} zł</span></p>` :
            `<p class="game-price">${game.price} zł</p>`);

    card.innerHTML = `
        <div class="game-image">
            <img src="${game.image}" alt="${game.title}">
            ${badgeHTML}
        </div>
        <div class="game-content">
            <p class="game-category">${game.category}</p>
            <h3 class="game-title">${game.title}</h3>
            <div class="game-rating">
                <span class="stars">${'★'.repeat(Math.floor(game.rating))}${'☆'.repeat(5 - Math.floor(game.rating))}</span>
                <span class="rating-text">${game.rating} (${game.reviews})</span>
            </div>
            <p class="game-description">${game.description}</p>
            <div class="game-footer">
                <div>
                    ${priceHTML}
                </div>
                <div class="game-buttons">
                    <button class="card-btn card-btn-primary" onclick="addToCart(${game.id})">Kup</button>
                    <button class="card-btn card-btn-secondary" onclick="openProductModal(${game.id})">
                        <i class="fas fa-info-circle"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    return card;
}

// Dodaj do koszyka
function addToCart(gameId) {
    const game = gamesData.find(g => g.id === gameId);
    if (!game) return;

    const existingItem = cart.find(item => item.id === gameId);
    if (existingItem) {
        existingItem.quantity += 1;
    } else {
        cart.push({
            ...game,
            quantity: 1
        });
    }

    saveCart();
    updateCartCount();
    showNotification(`${game.title} dodane do koszyka!`);
}

// Otwórz modal produktu
function openProductModal(gameId) {
    const game = gamesData.find(g => g.id === gameId);
    if (!game) return;

    selectedGameForModal = game;

    document.getElementById('productImage').src = game.image;
    document.getElementById('productTitle').textContent = game.title;
    document.getElementById('productCategory').textContent = game.category.toUpperCase();
    document.getElementById('productRating').innerHTML = `${'★'.repeat(Math.floor(game.rating))}${'☆'.repeat(5 - Math.floor(game.rating))}`;
    document.getElementById('productRatingCount').textContent = `${game.rating} (${game.reviews} recenzji)`;
    document.getElementById('productDescription').textContent = game.description;

    const featuresHtml = game.features.map(f => `<li>${f}</li>`).join('');
    document.getElementById('productFeatures').innerHTML = `<ul class="features">${featuresHtml}</ul>`;

    const priceHTML = game.price === 0 ?
        '<p class="price">DARMOWE</p>' :
        (game.originalPrice > game.price ?
            `<p class="price"><span style="text-decoration: line-through; font-size: 1rem;">${game.originalPrice} zł</span> ${game.price} zł</p>` :
            `<p class="price">${game.price} zł</p>`);
    document.getElementById('productPrice').innerHTML = priceHTML;

    document.getElementById('productModal').classList.add('show');
}

function closeProductModal() {
    document.getElementById('productModal').classList.remove('show');
}

function addToCartFromModal() {
    if (selectedGameForModal) {
        addToCart(selectedGameForModal.id);
        closeProductModal();
    }
}

// Otwórz koszyk
function openCart() {
    const cartModal = document.getElementById('cartModal');
    const cartItems = document.getElementById('cartItems');

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-cart">
                <i class="fas fa-shopping-cart"></i>
                <p>Twój koszyk jest pusty</p>
            </div>
        `;
    } else {
        cartItems.innerHTML = cart.map(item => `
            <div class="cart-item">
                <div class="cart-item-info">
                    <h3>${item.title}</h3>
                    <p>Ilość: ${item.quantity}</p>
                </div>
                <div>
                    <p class="cart-item-price">${(item.price * item.quantity).toFixed(2)} zł</p>
                </div>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Usuń</button>
            </div>
        `).join('');
    }

    updateTotalPrice();
    cartModal.classList.add('show');
}

function closeCart() {
    document.getElementById('cartModal').classList.remove('show');
}

// Usuń z koszyka
function removeFromCart(gameId) {
    cart = cart.filter(item => item.id !== gameId);
    saveCart();
    updateCartCount();
    openCart();
    showNotification('Gra usunięta z koszyka');
}

// Zaktualizuj liczbę w koszyku
function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartCount').textContent = count;
}

// Zaktualizuj cenę całkowitą
function updateTotalPrice() {
    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    document.getElementById('totalPrice').textContent = total.toFixed(2) + ' zł';
}

// Zapisz koszyk
function saveCart() {
    localStorage.setItem('gameCart', JSON.stringify(cart));
}

// Checkout
function checkout() {
    if (cart.length === 0) {
        alert('Koszyk jest pusty!');
        return;
    }

    const total = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    alert(`Przejście do kasy\nRazem: ${total.toFixed(2)} zł\n\nTo jest demo - nie będzie przetwarzania płatności`);
    cart = [];
    saveCart();
    updateCartCount();
    closeCart();
    renderGames();
}

// Powiadomienie
function showNotification(message) {
    const notification = document.createElement('div');
    notification.style.cssText = `
        position: fixed;
        top: 100px;
        right: 20px;
        background: linear-gradient(135deg, #6366f1 0%, #8b5cf6 100%);
        color: white;
        padding: 1rem 2rem;
        border-radius: 50px;
        box-shadow: 0 10px 30px rgba(99, 102, 241, 0.4);
        z-index: 999;
        animation: slideIn 0.3s ease;
    `;
    notification.textContent = message;
    document.body.appendChild(notification);

    setTimeout(() => {
        notification.style.animation = 'slideOut 0.3s ease';
        setTimeout(() => notification.remove(), 300);
    }, 3000);
}

// Dodaj animacje do CSS dynamicznie
const style = document.createElement('style');
style.textContent = `
    @keyframes slideOut {
        from {
            opacity: 1;
            transform: translateX(0);
        }
        to {
            opacity: 0;
            transform: translateX(400px);
        }
    }
`;
document.head.appendChild(style);