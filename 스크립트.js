
function initCollectionSlider() {

    const slider = document.querySelector('.collection-slider');

    if (!slider) return;

    const track = slider.querySelector('.swiper-wrapper');

    if (!track || slider.dataset.initialized === 'true') return;

    const originals = Array.from(
        track.querySelectorAll('.swiper-slide')
    );

    const total = originals.length;

    if (!total) return;

    slider.dataset.initialized = 'true';

    const previous = document.querySelector('.collection-prev');
    const next = document.querySelector('.collection-next');
    const pause = document.querySelector('.collection-pause');
    const count = document.querySelector('.collection-count');
    const progress = document.querySelector('.collection-progress-bar');

    const gap = 12;
    const duration = 600;
    const delay = 3000;

    let visible = 3;
    let position = 0;
    let current = 0;
    let slideWidth = 0;
    let timer = null;
    let animationTimer = null;
    let resizeTimer = null;
    let moving = false;
    let paused = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let pointerStart = null;

    function getVisibleCount() {

        if (window.innerWidth <= 768) {
            return 1;
        }

        if (window.innerWidth <= 1024) {
            return Math.min(2, total);
        }

        return Math.min(3, total);

    }

    function updateCounter() {

        current = ((position - visible) % total + total) % total;

        if (count) {

            count.textContent =
                String(current + 1).padStart(2, '0') +
                ' / ' +
                String(total).padStart(2, '0');

        }

        if (progress) {

            progress.style.width =
                ((current + 1) / total * 100) + '%';

        }

    }

    function translate(animate) {

        track.style.transition = animate
            ? 'transform ' + duration + 'ms ease'
            : 'none';

        track.style.transform =
            'translate3d(' +
            (-position * (slideWidth + gap)) +
            'px, 0, 0)';

        updateCounter();

    }

    function finishMovement() {

        clearTimeout(animationTimer);

        if (position >= total + visible) {

            position -= total;

            translate(false);

        }

        if (position < visible) {

            position += total;

            translate(false);

        }

        moving = false;

    }

    function move(direction) {

        if (moving || total <= visible) return;

        moving = true;

        position += direction;

        translate(true);

        animationTimer = setTimeout(
            finishMovement,
            duration + 50
        );

    }

    function stopAuto() {

        if (timer !== null) {

            clearInterval(timer);

            timer = null;

        }

    }

    function startAuto() {

        stopAuto();

        if (paused || total <= visible) return;

        timer = setInterval(function () {

            move(1);

        }, delay);

    }

    function updatePauseButton() {

        if (!pause) return;

        pause.textContent = paused ? '▶' : 'Ⅱ';

        pause.setAttribute(
            'aria-label',
            paused ? '자동 재생 시작' : '자동 재생 정지'
        );

        pause.setAttribute(
            'aria-pressed',
            String(paused)
        );

    }

    function makeClone(slide) {

        const clone = slide.cloneNode(true);

        clone.setAttribute('aria-hidden', 'true');

        return clone;

    }

    function setup() {

        stopAuto();

        clearTimeout(animationTimer);

        moving = false;

        visible = getVisibleCount();

        const width = slider.clientWidth;

        if (width <= 0) return;

        slideWidth =
            (width - gap * (visible - 1)) / visible;

        track.replaceChildren();

        originals.slice(-visible).forEach(function (slide) {

            track.appendChild(makeClone(slide));

        });

        originals.forEach(function (slide) {

            track.appendChild(slide);

        });

        originals.slice(0, visible).forEach(function (slide) {

            track.appendChild(makeClone(slide));

        });

        track.style.display = 'flex';
        track.style.flexWrap = 'nowrap';
        track.style.gap = gap + 'px';
        track.style.width = '100%';
        track.style.height = 'auto';
        track.style.margin = '0';
        track.style.padding = '0';

        Array.from(track.children).forEach(function (slide) {

            slide.style.width = slideWidth + 'px';

            slide.style.flex =
                '0 0 ' + slideWidth + 'px';

            slide.style.margin = '0';

            slide.style.minWidth = '0';

            const image = slide.querySelector('img');

            if (image) {

                image.draggable = false;

            }

        });

        position = visible + current;

        translate(false);

        track.getBoundingClientRect();

        updatePauseButton();

        startAuto();

    }

    if (previous) {

        previous.addEventListener('click', function () {

            move(-1);

            startAuto();

        });

    }

    if (next) {

        next.addEventListener('click', function () {

            move(1);

            startAuto();

        });

    }

    if (pause) {

        pause.addEventListener('click', function () {

            paused = !paused;

            if (paused) {

                stopAuto();

            } else {

                startAuto();

            }

            updatePauseButton();

        });

    }

    track.addEventListener('transitionend', function (event) {

        if (
            event.target === track &&
            event.propertyName === 'transform'
        ) {

            finishMovement();

        }

    });

    slider.addEventListener('pointerdown', function (event) {

        if (!event.isPrimary || event.button !== 0) return;

        pointerStart = event.clientX;

        slider.style.cursor = 'grabbing';

        slider.setPointerCapture(event.pointerId);

    });

    slider.addEventListener('pointerup', function (event) {

        if (pointerStart === null) return;

        const distance = event.clientX - pointerStart;

        if (Math.abs(distance) >= 40) {

            move(distance < 0 ? 1 : -1);

            startAuto();

        }

        pointerStart = null;

        slider.style.cursor = 'grab';

    });

    slider.addEventListener('pointercancel', function () {

        pointerStart = null;

        slider.style.cursor = 'grab';

    });

    window.addEventListener('resize', function () {

        clearTimeout(resizeTimer);

        resizeTimer = setTimeout(setup, 150);

    });

    document.addEventListener('visibilitychange', function () {

        if (document.hidden) {

            stopAuto();

        } else {

            startAuto();

        }

    });

    if (typeof ResizeObserver !== 'undefined') {

        let previousWidth = slider.clientWidth;

        const observer = new ResizeObserver(function () {

            const width = slider.clientWidth;

            if (width > 0 && width !== previousWidth) {

                previousWidth = width;

                clearTimeout(resizeTimer);

                resizeTimer = setTimeout(setup, 100);

            }

        });

        observer.observe(slider);

    }

    setup();

}

function initWebsite() {

    const header = document.querySelector('header');
    const ham = document.querySelector('.ham');

    function updateHeader() {

        if (header) {

            header.classList.toggle(
                'white',
                window.scrollY > 40
            );

        }

    }

    window.addEventListener('scroll', updateHeader);

    updateHeader();

    if (ham && header) {

        ham.addEventListener('click', function () {

            const opened = header.classList.toggle('menu-open');

            ham.setAttribute('aria-expanded', String(opened));

        });

    }

    document.querySelectorAll('.navigation a').forEach(function (link) {

        link.addEventListener('click', function () {

            if (header) {

                header.classList.remove('menu-open');

            }

            if (ham) {

                ham.setAttribute('aria-expanded', 'false');

            }

        });

    });

    const products = [

        {
            id: 1,
            name: 'SIENNE BOOTCUT JEAN',
            category: 'BOTTOM',
            image: 'img/S3/bottom1.jpg',
            price: 207000,
            original: 230000,
            likes: 122,
            description: '슬림한 허벅지 라인과 플레어 밑단의 대비로 다리가 더욱 길어 보이는 핏.'
        },

        {
            id: 2,
            name: 'EIRA LAYERED T',
            category: 'TOP',
            image: 'img/S3/t1.jpg',
            price: 88200,
            original: 92000,
            likes: 71,
            description: '레이어드 구조가 돋보이는 슬림 티셔츠.'
        },

        {
            id: 3,
            name: 'MINA LACE TOP',
            category: 'TOP',
            image: 'img/S3/t2.png',
            price: 115200,
            original: 128000,
            likes: 36,
            description: '섬세한 레이스를 레이어드한 슬림 탑.'
        },

        {
            id: 4,
            name: 'VELA OFF-SHOULDER TOP',
            category: 'TOP',
            image: 'img/S3/top2.webp',
            price: 97200,
            original: 108000,
            likes: 96,
            description: '어깨 라인을 자연스럽게 드러내는 오프숄더.'
        },

        {
            id: 5,
            name: 'ECRU COWL TOP',
            category: 'TOP',
            image: 'img/S3/top3.webp',
            price: 106200,
            original: 118000,
            likes: 45,
            description: '섬세한 레이스를 레이어드한 슬림 탑.'
        },

        {
            id: 6,
            name: 'DRAPED LEATHER CAP',
            category: 'ACC',
            image: 'img/S3/cap.webp',
            price: 61200,
            original: 68000,
            likes: 102,
            description: '모자와 스카프를 결합한 디자인.'
        }

    ];

    const looks = [

        {
            name: 'NU FEMININE',
            image: 'img/s6/누페미닌.jpg',
            description: '정해진 기준에 얽매이지 않고 자신만의 기준으로 자유롭고 다양한 여성성을 표현합니다.'
        },

        {
            name: 'SPORT DENIM',
            image: 'img/s6/데님온데님.webp',
            description: '2000년대 빈티지 무드를 바탕으로 데님 소재와 저지, 메쉬를 조합한 스타일입니다.'
        },

        {
            name: 'FUR & FROST',
            image: 'img/s6/퍼프로스트.jpg',
            description: '따스한 퍼와 차가운 겨울의 결빙이 어우러지는 페미닌 빈티지 컬렉션입니다.'
        }

    ];

    function loadStorage(key, fallback) {

        try {

            return JSON.parse(localStorage.getItem(key)) || fallback;

        } catch {

            return fallback;

        }

    }

    function saveStorage(key, value) {

        try {

            localStorage.setItem(key, JSON.stringify(value));

        } catch {}

    }

    const savedCart = loadStorage('archives-cart', {});

    let cart = savedCart &&
        typeof savedCart === 'object' &&
        !Array.isArray(savedCart)
        ? savedCart
        : {};

    const savedWishlist = loadStorage('archives-wishlist', []);

    let wishlist = new Set(
        Array.isArray(savedWishlist)
            ? savedWishlist.map(Number)
            : []
    );

    let category = 'ALL';
    let tab = 'new';
    let keyword = '';

    const grid = document.querySelector('#product-grid');
    const productDialog = document.querySelector('#product-dialog');
    const cartDialog = document.querySelector('#cart-dialog');
    const searchDialog = document.querySelector('#search-dialog');
    const lookDialog = document.querySelector('#look-dialog');

    function money(value) {

        return Number(value).toLocaleString('ko-KR') + '원';

    }

    function updateCartCount() {

        const total = Object.values(cart).reduce(function (sum, qty) {

            return sum + (Number(qty) || 0);

        }, 0);

        document.querySelectorAll('.cart-count').forEach(function (el) {

            el.textContent = total;

        });

    }

    function renderProducts() {

        if (!grid) return;

        let items = products.filter(function (product) {

            const matchedCategory =
                category === 'ALL' ||
                product.category === category;

            const matchedKeyword =
                (product.name + ' ' + product.description)
                .toLowerCase()
                .includes(keyword.toLowerCase());

            return matchedCategory && matchedKeyword;

        });

        if (tab === 'best') {

            items.sort(function (a, b) {

                return b.likes - a.likes;

            });

        }

        const productCount = document.querySelector('#product-count');

        if (productCount) {

            productCount.textContent = items.length + ' ITEMS';

        }

        document.querySelectorAll('[data-filter]').forEach(function (button) {

            button.classList.toggle(
                'active',
                button.dataset.filter === category
            );

        });

        document.querySelectorAll('[data-shop-tab]').forEach(function (button) {

            button.classList.toggle(
                'active',
                button.dataset.shopTab === tab
            );

        });

        if (!items.length) {

            grid.innerHTML = '<p class="empty">해당 상품이 없습니다.</p>';

            return;

        }

        grid.innerHTML = items.map(function (product) {

            const liked = wishlist.has(product.id);

            return `
                <article class="product-card">

                    <button class="product-image" data-product="${product.id}">

                        <img src="${product.image}" alt="${product.name}" loading="lazy">

                        <span class="product-quick">
                            QUICK VIEW ↗
                        </span>

                    </button>

                    <div class="product-info">

                        <h3>

                            <button data-product="${product.id}">
                                ${product.name}
                            </button>

                        </h3>

                        <div class="price">

                            <span>${money(product.price)}</span>

                            <del>${money(product.original)}</del>

                        </div>

                        <button
                            class="wishlist ${liked ? 'active' : ''}"
                            data-wish="${product.id}"
                            aria-label="관심 상품"
                            aria-pressed="${liked}">

                            ${liked ? '♥' : '♡'}

                        </button>

                    </div>

                </article>
            `;

        }).join('');

    }

    function openProduct(id) {

        const product = products.find(function (item) {

            return item.id === id;

        });

        if (!product || !productDialog) return;

        document.querySelector('#product-detail').innerHTML = `
            <div class="detail-grid">

                <img src="${product.image}" alt="${product.name}">

                <div>

                    <p class="eyebrow">
                        ${product.category} / 2000 ARCHIVES
                    </p>

                    <h3>${product.name}</h3>

                    <div class="price">

                        <span>${money(product.price)}</span>

                        <del>${money(product.original)}</del>

                    </div>

                    <p style="margin-top: 20px">
                        ${product.description}
                    </p>

                    <button class="btn" data-add="${product.id}">
                        ADD TO BAG
                    </button>

                </div>

            </div>
        `;

        if (!productDialog.open) {

            productDialog.showModal();

        }

    }

    function renderCart() {

        if (!cartDialog) return;

        const entries = Object.entries(cart);

        let total = 0;

        document.querySelector('#cart-items').innerHTML =
            entries.map(function (entry) {

                const id = Number(entry[0]);

                const quantity = Number(entry[1]);

                const product = products.find(function (item) {

                    return item.id === id;

                });

                if (!product || !Number.isFinite(quantity) || quantity <= 0) {

                    return '';

                }

                total += product.price * quantity;

                return `
                    <div class="cart-item">

                        <img src="${product.image}" alt="${product.name}">

                        <div>

                            <h4>${product.name}</h4>

                            <p>${money(product.price)}</p>

                            <div class="cart-quantity">

                                <button data-minus="${id}" aria-label="수량 감소">
                                    −
                                </button>

                                <span>${quantity}</span>

                                <button data-plus="${id}" aria-label="수량 증가">
                                    +
                                </button>

                            </div>

                        </div>

                        <button data-remove="${id}" aria-label="상품 삭제">
                            ×
                        </button>

                    </div>
                `;

            }).join('') ||
            '<p class="empty">장바구니가 비어 있습니다.</p>';

        document.querySelector('#cart-total').textContent =
            'TOTAL ' + money(total);

        updateCartCount();

    }

    function updateCart() {

        saveStorage('archives-cart', cart);

        renderCart();

    }

    document.addEventListener('click', function (event) {

        const target = event.target.closest('button, a');

        if (!target) return;

        if (target.dataset.category && grid) {

            category = target.dataset.category;

            keyword = '';

            renderProducts();

        }

        if (target.dataset.tab && grid) {

            tab = target.dataset.tab;

            category = 'ALL';

            keyword = '';

            renderProducts();

        }

        if (target.dataset.filter && grid) {

            category = target.dataset.filter;

            keyword = '';

            renderProducts();

        }

        if (target.dataset.shopTab && grid) {

            tab = target.dataset.shopTab;

            keyword = '';

            renderProducts();

        }

        if (target.dataset.product) {

            openProduct(Number(target.dataset.product));

        }

        if (target.dataset.wish) {

            const id = Number(target.dataset.wish);

            if (wishlist.has(id)) {

                wishlist.delete(id);

            } else {

                wishlist.add(id);

            }

            saveStorage(
                'archives-wishlist',
                Array.from(wishlist)
            );

            renderProducts();

        }

        if (target.dataset.add) {

            const id = Number(target.dataset.add);

            cart[id] = Number(cart[id] || 0) + 1;

            updateCart();

            if (productDialog && productDialog.open) {

                productDialog.close();

            }

            if (cartDialog && !cartDialog.open) {

                cartDialog.showModal();

            }

        }

        if (target.dataset.plus) {

            const id = Number(target.dataset.plus);

            cart[id] = Number(cart[id] || 0) + 1;

            updateCart();

        }

        if (target.dataset.minus) {

            const id = Number(target.dataset.minus);

            cart[id] = Number(cart[id] || 0) - 1;

            if (cart[id] <= 0) {

                delete cart[id];

            }

            updateCart();

        }

        if (target.dataset.remove) {

            delete cart[Number(target.dataset.remove)];

            updateCart();

        }

        if (
            target.classList.contains('search-open') &&
            searchDialog
        ) {

            if (!searchDialog.open) {

                searchDialog.showModal();

            }

            document.querySelector('#search-input').focus();

        }

        if (
            target.classList.contains('cart-open') &&
            cartDialog
        ) {

            renderCart();

            if (!cartDialog.open) {

                cartDialog.showModal();

            }

        }

        if (target.classList.contains('dialog-close')) {

            const dialog = target.closest('dialog');

            if (dialog) {

                dialog.close();

            }

        }

        if (
            target.dataset.look !== undefined &&
            lookDialog
        ) {

            const look = looks[Number(target.dataset.look)];

            if (!look) return;

            document.querySelector('#look-detail').innerHTML = `
                <div class="detail-grid">

                    <img src="${look.image}" alt="${look.name}">

                    <div>

                        <p class="eyebrow">
                            2000 ARCHIVES / LOOKBOOK
                        </p>

                        <h3>${look.name}</h3>

                        <p>${look.description}</p>

                    </div>

                </div>
            `;

            if (!lookDialog.open) {

                lookDialog.showModal();

            }

        }

    });

    document.querySelectorAll('dialog').forEach(function (dialog) {

        dialog.addEventListener('click', function (event) {

            if (event.target !== dialog) return;

            const rect = dialog.getBoundingClientRect();

            if (
                event.clientX < rect.left ||
                event.clientX > rect.right ||
                event.clientY < rect.top ||
                event.clientY > rect.bottom
            ) {

                dialog.close();

            }

        });

    });

    const searchForm = document.querySelector('#search-form');

    if (searchForm) {

        searchForm.addEventListener('submit', function (event) {

            event.preventDefault();

            keyword =
                document.querySelector('#search-input').value.trim();

            category = 'ALL';

            renderProducts();

            if (searchDialog) {

                searchDialog.close();

            }

            const shop = document.querySelector('#shop');

            if (shop) {

                shop.scrollIntoView({
                    behavior: 'smooth'
                });

            }

        });

    }

    if (grid) {

        const params = new URLSearchParams(window.location.search);

        if (params.get('tab') === 'best') {

            tab = 'best';

        }

        if (params.has('category')) {

            category = params.get('category');

        }

        if (params.has('search')) {

            keyword = params.get('search');

        }

        renderProducts();

    }

    updateCartCount();

    const faqTabs = document.querySelectorAll('[data-faq-filter]');

    const faqItems = document.querySelectorAll('[data-faq-category]');

    faqTabs.forEach(function (button) {

        button.addEventListener('click', function () {

            const filter = button.dataset.faqFilter;

            faqTabs.forEach(function (item) {

                item.classList.toggle(
                    'active',
                    item === button
                );

            });

            faqItems.forEach(function (item) {

                item.hidden =
                    filter !== 'all' &&
                    item.dataset.faqCategory !== filter;

                item.open = false;

            });

        });

    });

}

function initialize() {

    try {

        initCollectionSlider();

    } catch (error) {

        console.error('Collection slider:', error);

    }

    try {

        initWebsite();

    } catch (error) {

        console.error('Website:', error);

    }

}

if (document.readyState === 'loading') {

    document.addEventListener('DOMContentLoaded', initialize);

} else {

    initialize();

}
