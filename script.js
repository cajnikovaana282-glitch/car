// ===== ДАННЫЕ УСЛУГ =====
const products = [
    { id: 1, name: "Комплексная мойка седан (A, B)", category: "Мойка", price: 1100, popular: true, image: "https://placehold.co/300x200/f0f0f0/333333?text=Мойка+седан" },
    { id: 2, name: "Комплексная мойка седан/паркетник (C, D, E)", category: "Мойка", price: 1200, popular: false, image: "https://placehold.co/300x200/f0f0f0/333333?text=Мойка+паркетник" },
    { id: 3, name: "Комплексная мойка седан/джип (S)", category: "Мойка", price: 1400, popular: false, image: "https://placehold.co/300x200/f0f0f0/333333?text=Мойка+джип" },
    { id: 4, name: "Полировка автомобиля", category: "Полировка", price: 10000, popular: true, image: "https://placehold.co/300x200/f0f0f0/333333?text=Полировка" },
    { id: 5, name: "Химчистка автомобиля", category: "Химчистка", price: 4000, popular: false, image: "https://placehold.co/300x200/f0f0f0/333333?text=Химчистка" },
    { id: 6, name: "Шиномонтаж (1 колесо)", category: "Шиномонтаж", price: 1000, popular: false, image: "https://placehold.co/300x200/f0f0f0/333333?text=Шиномонтаж" }
];

// ===== СОСТОЯНИЕ =====
let currentFilter = 'all';
let searchQuery = '';

// ===== DOM =====
const productsGrid = document.getElementById('productsGrid');
const filterButtons = document.querySelectorAll('.filter-btn');
const searchInput = document.getElementById('searchInput');

// Модальное окно записи
const bookingModal = document.getElementById('bookingModal');
const closeBookingModal = document.getElementById('closeBookingModal');
const bookingForm = document.getElementById('bookingForm');
const bookingSuccess = document.getElementById('bookingSuccess');

// ===== РЕНДЕР УСЛУГ =====
function renderProducts() {
    let filtered = [...products];

    if (currentFilter !== 'all') {
        filtered = filtered.filter(product => product.category === currentFilter);
    }

    if (searchQuery) {
        filtered = filtered.filter(product =>
            product.name.toLowerCase().includes(searchQuery.toLowerCase())
        );
    }

    if (filtered.length === 0) {
        productsGrid.innerHTML = '<p style="text-align:center;width:100%;color:#999;">Ничего не найдено</p>';
        return;
    }

    productsGrid.innerHTML = filtered.map((product, index) => `
        <div class="product-card" data-id="${product.id}">
            ${product.popular ? '<span class="product-badge">Хит</span>' : ''}
            <div class="product-image">
                <img src="${product.image}" alt="${product.name}">
            </div>
            <div class="product-info">
                <h3 class="product-name">${product.name}</h3>
                <p class="product-category">${product.category}</p>
                <div class="product-bottom">
                    <span class="product-price">${product.price.toLocaleString('ru-RU')} ₽</span>
                    <button class="btn-book open-booking" data-id="${product.id}">Записаться</button>
                </div>
            </div>
        </div>
    `).join('');

    // Навешиваем обработчик на новые кнопки "Записаться"
    document.querySelectorAll('.btn-book.open-booking').forEach(btn => {
        btn.addEventListener('click', (e) => {
            e.preventDefault();
            const productId = parseInt(btn.dataset.id);
            const product = products.find(p => p.id === productId);
            if (product) {
                const serviceSelect = document.getElementById('bookingService');
                const options = serviceSelect.options;
                for (let i = 0; i < options.length; i++) {
                    if (options[i].text.includes(product.name)) {
                        serviceSelect.selectedIndex = i;
                        break;
                    }
                }
            }
            bookingModal.classList.add('active');
        });
    });

    // Инициализируем анимацию появления для новых карточек
    observeElements(document.querySelectorAll('.product-card'));
}

// ===== ФИЛЬТРЫ =====
filterButtons.forEach(btn => {
    btn.addEventListener('click', () => {
        filterButtons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        currentFilter = btn.dataset.filter;
        renderProducts();
    });
});

// ===== ПОИСК =====
searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    renderProducts();
});

// ===== МОДАЛЬНОЕ ОКНО ЗАПИСИ =====
document.querySelectorAll('.open-booking').forEach(btn => {
    btn.addEventListener('click', (e) => {
        e.preventDefault();
        bookingModal.classList.add('active');
    });
});

closeBookingModal.addEventListener('click', () => {
    bookingModal.classList.remove('active');
    resetBookingForm();
});

window.addEventListener('click', (e) => {
    if (e.target === bookingModal) {
        bookingModal.classList.remove('active');
        resetBookingForm();
    }
});

function resetBookingForm() {
    bookingForm.style.display = 'block';
    bookingSuccess.style.display = 'none';
    bookingForm.reset();
}

// Отправка формы через Formspree
bookingForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const formAction = bookingForm.getAttribute('action');

    try {
        const formData = new FormData(bookingForm);
        const response = await fetch(formAction, {
            method: 'POST',
            body: formData,
            headers: { 'Accept': 'application/json' }
        });
        if (response.ok) {
            bookingForm.style.display = 'none';
            bookingSuccess.style.display = 'block';
        } else {
            alert('Ошибка отправки. Пожалуйста, попробуйте позже.');
        }
    } catch (error) {
        alert('Ошибка сети. Проверьте подключение к интернету.');
    }
});

// ===== АНИМАЦИЯ ПРИ СКРОЛЛЕ (Intersection Observer) =====
function observeElements(elements) {
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                observer.unobserve(entry.target);
            }
        });
    }, {
        threshold: 0.1,
        rootMargin: '0px 0px -50px 0px'
    });

    elements.forEach(el => observer.observe(el));
}

// Наблюдаем за всеми элементами с классом animate-on-scroll и product-card
document.querySelectorAll('.animate-on-scroll').forEach(el => observeElements([el]));
observeElements(document.querySelectorAll('.product-card'));

// ===== ИНИЦИАЛИЗАЦИЯ =====
renderProducts();