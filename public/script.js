/**
 * V-SHINE Frontend Application Script
 * Handles environment-aware API detection, product catalog hydration, cart persistence
 * (localStorage), shop filtering/search, simulated multi-portal checkout, auth forms,
 * and global UI interactions (theme toggle, scroll progress, parallax, curtain footer).
 */

// ─── API Configuration ───────────────────────────────────────────────────────
// Detect whether a live backend is available:
//   - GitHub Pages → no backend → use static products
//   - file:// opened directly in browser → no server → use static products
//   - Live Server (port 5500, etc.) → no backend → use static products
//   - localhost:5000 served by Node.js → use live API
const IS_LOCAL_EXPRESS = (window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') &&
                         window.location.port === '5000';
const IS_STATIC = window.location.hostname.includes('github.io') ||
                  window.location.hostname.includes('githubusercontent.com') ||
                  window.location.protocol === 'file:' ||
                  ((window.location.hostname === 'localhost' || window.location.hostname === '127.0.0.1') && !IS_LOCAL_EXPRESS);
const API_URL = IS_STATIC ? null : 'http://localhost:5000/api';

// Complete high-fidelity 18-product static catalog
const STATIC_PRODUCTS = [
    {
        id: 1,
        name: 'Classic Cartoon Astronaut Shirt',
        brand: 'Adidas',
        price: 699,
        image: 'image/product/product1.jpg',
        category: 'T-Shirt',
        description: 'Crafted from premium 220 GSM 100% combed cotton, this Classic Astronaut Shirt offers structured streetwear style with exceptional breathability. It features a stunning high-density graphic print of an astronaut drifting in deep space, a seamless double-needle collar, and taped neck and shoulders for premium comfort and long-lasting durability.',
        featured: true,
        new_arrival: false
    },
    {
        id: 2,
        name: 'Cosmic Nebula Aura Tee',
        brand: 'Adidas',
        price: 799,
        image: 'image/product/pro2.jpg',
        category: 'T-Shirt',
        description: 'Unleash your inner stardust with this Cosmic Nebula Tee. Featuring a vibrant, color-rich nebula backdrop printed using eco-friendly water-based inks, this relaxed-fit jersey shirt is pre-shrunk and incredibly soft to the touch. Perfect for setting casual street trends or pairing with dark utility joggers.',
        featured: true,
        new_arrival: false
    },
    {
        id: 3,
        name: 'Retro Orbit Space-Walk Tee',
        brand: 'Adidas',
        price: 849,
        image: 'image/product/product3.jpg',
        category: 'T-Shirt',
        description: 'A nod to retro-futuristic space exploration, this tee highlights stylized vintage schematics of space stations. Styled in an off-white premium knit fabric, it is double-stitched at the hem and sleeves for added resilience. Breathable and sweat-wicking, it will keep you cool from summer strolls to late-night hangouts.',
        featured: true,
        new_arrival: false
    },
    {
        id: 4,
        name: 'Galactic Voyage Floral Shirt',
        brand: 'Adidas',
        price: 1299,
        image: 'image/product/pro4.jpg',
        category: 'T-Shirt',
        description: 'The ultimate hybrid of tropical flora and deep-space star charts. This lightweight summer shirt features custom floral constellations printed on ultra-smooth viscose fabric. It features a sleek resort collar, regular drape, and high moisture-absorption capabilities for hot sunny afternoons.',
        featured: true,
        new_arrival: false
    },
    {
        id: 5,
        name: 'Stellar Eclipse Premium Tee',
        brand: 'Adidas',
        price: 749,
        image: 'image/product/pro5.jpg',
        category: 'T-Shirt',
        description: 'Simplicity meets the celestial. Featuring a minimalist embroidery of a golden solar eclipse on the left chest, this jet-black t-shirt is designed for everyday luxury. Spun from premium long-staple cotton-modal blend, it maintains its velvety texture and shape even after multiple washes.',
        featured: true,
        new_arrival: false
    },
    {
        id: 6,
        name: 'Quantum Explorer Windbreaker',
        brand: 'Adidas',
        price: 2499,
        image: 'image/product/pro6.jpg',
        category: 'Hoodies',
        description: 'A premium, water-resistant utility windbreaker jacket lined with soft insulating mesh. Features detailed reflective stardust sleeve graphics, a concealed adjustable hood, double-zipped secure pockets, and adjustable Velcro cuffs to block out wind and rain in style.',
        featured: true,
        new_arrival: false
    },
    {
        id: 7,
        name: 'Solar Flare Knitted Joggers',
        brand: 'Adidas',
        price: 1499,
        image: 'image/product/pro7.jpg',
        category: 'Pants',
        description: 'Elevate your lounge style with these extremely soft French Terry cargo joggers. Accented with subtle galaxy-patterned side taping, they feature a thick elastic waistband, heavy-duty metallic drawstring tips, and spacious side-seam pockets to safely carry all your modern essentials.',
        featured: true,
        new_arrival: false
    },
    {
        id: 8,
        name: 'Chrono-Casual Urban Cargo',
        brand: 'Adidas',
        price: 1899,
        image: 'image/product/pro8.jpg',
        category: 'Pants',
        description: 'Perfect for the modern urban wanderer, these technical cargo pants are woven from high-durability ripstop nylon with a touch of spandex stretch. Outfitted with multiple geometric utility pockets, elastic drawstrings at the ankle cuffs, and a tailored tapered fit.',
        featured: true,
        new_arrival: false
    },
    {
        id: 9,
        name: 'Retro Floral Vacation Tee',
        brand: 'Puma',
        price: 649,
        image: 'image/product/pro9.jpg',
        category: 'T-Shirt',
        description: 'Soak in the summer sun with this vintage floral pattern shirt. Made from a highly breathable linen-cotton blend, it is exceptionally airy and drapes elegantly for a relaxed silhouette. A perfect choice for beach trips, music festivals, or weekend getaways.',
        featured: false,
        new_arrival: true
    },
    {
        id: 10,
        name: 'Indigo Blossom Cotton Shirt',
        brand: 'Puma',
        price: 1199,
        image: 'image/product/pro10.jpg',
        category: 'T-Shirt',
        description: 'A sophisticated cotton shirt featuring rich indigo floral block prints. Structured with a classic button-down collar and tailored sleeves, it transitions effortlessly from a semi-casual workspace to evening social dinners.',
        featured: false,
        new_arrival: true
    },
    {
        id: 11,
        name: 'Geometric Geo-Print Crewneck',
        brand: 'Puma',
        price: 899,
        image: 'image/product/pro11.jpg',
        category: 'T-Shirt',
        description: 'Make a sharp graphic statement with this geometric print tee. Incorporating retro neon color blocks, it is crafted from a high-performance moisture-wicking poly-cotton blend, making it as functional for active jogs as it is stylish for streetwear.',
        featured: false,
        new_arrival: true
    },
    {
        id: 12,
        name: 'Sunset Gradient Casual Tee',
        brand: 'Puma',
        price: 799,
        image: 'image/product/pro12.jpg',
        category: 'T-Shirt',
        description: 'Showcasing a breathtaking pastel sunset gradient fade, this premium tee is spun from lightweight slub cotton. It features a unique organic texture, a slightly dropped shoulder, and an split side hem for comfortable movement.',
        featured: false,
        new_arrival: true
    },
    {
        id: 13,
        name: 'Astronaut Oasis Graphic Tee',
        brand: 'Puma',
        price: 749,
        image: 'image/product/pro13.jpg',
        category: 'T-Shirt',
        description: 'Featuring a whimsical graphic of an astronaut relaxing on a tropical island hammock. Woven from 100% organic cotton, this t-shirt is dyed using eco-friendly non-toxic methods, presenting a super comfortable shirt that is gentle on your skin and the environment.',
        featured: false,
        new_arrival: true
    },
    {
        id: 14,
        name: 'Cyberpunk Neon Graphic Shirt',
        brand: 'Puma',
        price: 999,
        image: 'image/product/pro14.jpg',
        category: 'T-Shirt',
        description: 'Inspired by futuristic cityscapes, this tee displays abstract neon wireframe prints across a deep charcoal background. Featuring a comfortable crewneck collar, relaxed-fit drape, and highly durable screen-printed graphics that resist cracking.',
        featured: false,
        new_arrival: true
    },
    {
        id: 15,
        name: 'Stripe Accent Utility Joggers',
        brand: 'Puma',
        price: 1399,
        image: 'image/product/pro15.jpg',
        category: 'Pants',
        description: 'These slim-fit premium fleece joggers feature reflective side athletic stripes and zips. Engineered with a multi-panel gusseted structure, they allow wide-range motion while maintaining an extremely cozy and warm feel for active winter outings.',
        featured: false,
        new_arrival: true
    },
    {
        id: 16,
        name: 'Classic Suede Utility Shorts',
        brand: 'Puma',
        price: 1099,
        image: 'image/product/pro16.jpg',
        category: 'Pants',
        description: 'Engineered from heavy-weight cotton twill for an elegant, structured drape, these utility shorts feature dual cargo pockets and a hidden security coin pouch. Pre-washed for a soft worn-in feel and built to survive years of outdoor adventures.',
        featured: false,
        new_arrival: true
    },
    {
        id: 17,
        name: 'Urban Expedition Crewneck',
        brand: 'Puma',
        price: 1299,
        image: 'image/product/pro17.jpg',
        category: 'Hoodies',
        description: 'A premium heavy-knit crewneck sweater designed with high-density ribbed collar and cuffs. Adorned with a detailed mountain landscape embroidery, this comfortable layer keeps you cozy during chilly morning commutes.',
        featured: false,
        new_arrival: true
    },
    {
        id: 18,
        name: 'Vanguard Urban Cargo Pants',
        brand: 'Puma',
        price: 1799,
        image: 'image/product/pro18.jpg',
        category: 'Pants',
        description: 'Woven from a heavy military-grade cotton ripstop, these vanguard cargo pants offer maximum protection and utility. Outfitted with reinforced knee panels, a comfortable adjustable waist belt, and deep cargo pockets with secure snap buttons.',
        featured: false,
        new_arrival: true
    }
];

// Global dynamic catalog variable loaded from API or falls back to STATIC_PRODUCTS
let globalProducts = [...STATIC_PRODUCTS];

// Cart data (loaded once at parse time from localStorage)
let cart = JSON.parse(localStorage.getItem('V-SHINE-CART')) || [];

// ── Toast Notification ────────────────────────────────────────────────────────
/**
 * Displays a temporary floating toast banner (`success` or `error`) and auto-dismisses it.
 */
function showToast(message, type = 'success') {
    const toast = document.createElement('div');
    toast.className = `toast reveal ${type}`;
    const iconClass = type === 'success' ? 'fa-circle-check' : 'fa-triangle-exclamation';
    toast.innerHTML = `<i class="fa-solid ${iconClass}"></i> ${message}`;
    document.body.appendChild(toast);
    setTimeout(() => {
        toast.classList.add('hide');
        setTimeout(() => toast.remove(), 500);
    }, 3000);
}

// ── Cart Count Badge ──────────────────────────────────────────────────────────
/**
 * Syncs the desktop and mobile navbar bag badge with total item quantity in `cart`.
 */
function updateCartCount() {
    const bagIcons = document.querySelectorAll('#lg-bag a, #mobile a[href="cart.html"]');
    const totalItems = cart.reduce((acc, item) => acc + item.quantity, 0);
    bagIcons.forEach(icon => {
        let countBadge = icon.querySelector('.cart-count');
        if (totalItems > 0) {
            if (!countBadge) {
                countBadge = document.createElement('span');
                countBadge.className = 'cart-count';
                icon.appendChild(countBadge);
            }
            countBadge.innerText = totalItems;
        } else if (countBadge) {
            countBadge.remove();
        }
    });
}

// ── Add to Cart ───────────────────────────────────────────────────────────────
/**
 * Adds a product (or increments its quantity) in `cart`, persists to localStorage, and updates UI.
 */
function addToCart(product) {
    const existingItem = cart.find(item => item.id === product.id || item.name === product.name);
    if (existingItem) {
        existingItem.quantity += parseInt(product.quantity || 1);
    } else {
        cart.push({
            id: product.id || Math.floor(Math.random() * 10000),
            name: product.name,
            price: parseFloat(product.price),
            image: product.image,
            brand: product.brand || 'V-SHINE',
            quantity: parseInt(product.quantity || 1)
        });
    }
    localStorage.setItem('V-SHINE-CART', JSON.stringify(cart));
    updateCartCount();
    showToast(`${product.name} added to cart!`);
    
    // If on cart page, re-render immediately
    if (window.location.pathname.includes('cart.html')) {
        renderCart();
    }
}

// ── Render Cart Page ──────────────────────────────────────────────────────────
/**
 * Renders cart table rows and subtotal summary on cart.html from the current `cart` array.
 */
function renderCart() {
    const cartTableBody = document.querySelector('#cart tbody');
    const subtotalElement = document.querySelector('#subtotal table');
    if (!cartTableBody) return;

    cartTableBody.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        cartTableBody.innerHTML = '<tr><td colspan="6" style="padding: 40px; font-weight: 600; text-align: center; color: var(--text-muted); font-size: 1.2rem;">Your cart is empty</td></tr>';
    } else {
        cart.forEach((item, index) => {
            const itemSubtotal = item.price * item.quantity;
            total += itemSubtotal;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td><a href="#" class="remove-item" data-index="${index}"><i class="far fa-times-circle"></i></a></td>
                <td><img src="${item.image}" alt="${item.name}"></td>
                <td>${item.name}</td>
                <td>₹${item.price.toFixed(2)}</td>
                <td><input type="number" value="${item.quantity}" min="1" class="item-quantity" data-index="${index}"></td>
                <td>₹${itemSubtotal.toFixed(2)}</td>
            `;
            cartTableBody.appendChild(tr);
        });
    }

    if (subtotalElement) {
        subtotalElement.innerHTML = `
            <tr><td>Cart Subtotal</td><td>₹${total.toFixed(2)}</td></tr>
            <tr><td>Shipping</td><td>Free</td></tr>
            <tr><td><strong>Total</strong></td><td><strong>₹${total.toFixed(2)}</strong></td></tr>
        `;
    }
}

// ── Product Rendering ─────────────────────────────────────────────────────────
/**
 * Renders product cards into the given container ID and initializes VanillaTilt 3D hover effects.
 */
function renderProductCards(products, containerId = 'main-products') {
    const container = document.getElementById(containerId);
    if (!container) return;
    container.innerHTML = '';

    if (!products || products.length === 0) {
        container.innerHTML = `<div class="no-products" style="grid-column: 1/-1; padding: 40px; text-align: center; color: var(--text-muted); font-weight: 600;">No products found matching your search.</div>`;
        return;
    }

    container.innerHTML = products.map(product => `
        <div class="pro" data-id="${product.id}" data-aos="fade-up">
            <img src="${product.image}" alt="${product.name}">
            <div class="des">
                <span>${product.brand}</span>
                <h5>${product.name}</h5>
                <div class="star">
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                    <i class="fa-solid fa-star"></i>
                </div>
                <h4>₹${product.price}</h4>
            </div>
            <a href="#" class="bag" data-id="${product.id}"><i class="fa-solid fa-bag-shopping"></i></a>
        </div>
    `).join('');

    // Re-init tilt on newly rendered cards — enhanced 3D config
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll(`#${containerId} .pro`), {
            max: 18,
            speed: 300,
            glare: true,
            'max-glare': 0.25,
            scale: 1.04,
            perspective: 800,
            transition: true,
            easing: 'cubic-bezier(.03,.98,.52,.99)',
        });
    }
}

/**
 * Loads the catalog from GET /api/products when hosted on the Express backend,
 * falling back to STATIC_PRODUCTS on static hosts or when the API is unreachable.
 */
async function fetchProducts() {
    // If static, skip API call
    if (IS_STATIC || !API_URL) {
        globalProducts = [...STATIC_PRODUCTS];
        initializePageSpecifics();
        return;
    }
    try {
        const response = await fetch(`${API_URL}/products`);
        if (response.ok) {
            const dbProducts = await response.json();
            // Map 0/1 boolean properties from SQL to actual JS boolean values
            globalProducts = dbProducts.map(p => ({
                ...p,
                featured: !!p.featured,
                new_arrival: !!p.new_arrival
            }));
        } else {
            console.warn('Backend API returned error status, using fallbacks.');
            globalProducts = [...STATIC_PRODUCTS];
        }
    } catch (error) {
        console.warn('Backend offline, using static fallback catalog:', error);
        globalProducts = [...STATIC_PRODUCTS];
    } finally {
        initializePageSpecifics();
    }
}

// ── Initialize Page Specific Logic ───────────────────────────────────────────
/**
 * Hydrates page-specific grids or detail views once `globalProducts` has been populated.
 */
function initializePageSpecifics() {
    const isHome = document.getElementById('featured-products') || document.getElementById('new-arrivals');
    const isShop = document.getElementById('shop-products');
    const isProductDetail = document.querySelector('.single-pro-details');

    // 1. Home Page grids
    if (isHome) {
        const featured = globalProducts.filter(p => p.featured);
        const arrivals = globalProducts.filter(p => p.new_arrival);
        
        renderProductCards(featured, 'featured-products');
        renderProductCards(arrivals, 'new-arrivals');
    }

    // 2. Shop Page filters and search
    if (isShop) {
        renderProductCards(globalProducts, 'shop-products');
        setupShopFilters();
    }

    // 3. Single Product dynamic page loader
    if (isProductDetail) {
        setupSingleProductPage();
    }
}

// ── Shop Filter & Search Controls ─────────────────────────────────────────────
function setupShopFilters() {
    const searchInput = document.getElementById('shop-search');
    const filterTabs = document.querySelectorAll('.filter-tab');
    if (!searchInput && !filterTabs.length) return;

    let activeFilter = 'All';
    let searchQuery = '';

    function applyFilterAndSearch() {
        const filtered = globalProducts.filter(product => {
            const matchesCategory = activeFilter === 'All' || product.category.toLowerCase() === activeFilter.toLowerCase();
            const matchesSearch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  product.brand.toLowerCase().includes(searchQuery.toLowerCase()) ||
                                  product.category.toLowerCase().includes(searchQuery.toLowerCase());
            return matchesCategory && matchesSearch;
        });
        renderProductCards(filtered, 'shop-products');
    }

    if (searchInput) {
        searchInput.addEventListener('input', (e) => {
            searchQuery = e.target.value;
            applyFilterAndSearch();
        });
    }

    filterTabs.forEach(tab => {
        tab.addEventListener('click', () => {
            filterTabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            activeFilter = tab.dataset.category;
            applyFilterAndSearch();
        });
    });
}

// ── Single Product details wiring ────────────────────────────────────────────
function setupSingleProductPage() {
    // Get product ID from URL query parameters
    const urlParams = new URLSearchParams(window.location.search);
    const productId = parseInt(urlParams.get('id')) || 1;

    // Find the product
    const product = globalProducts.find(p => p.id === productId) || globalProducts[0];
    if (!product) return;

    // Populate standard details
    const mainImg = document.getElementById('MainImg');
    const categoryBreadcrumb = document.querySelector('.single-pro-details h6');
    const productName = document.querySelector('.single-pro-details h4');
    const productPrice = document.querySelector('.single-pro-details h2');
    const productDesc = document.querySelector('.single-pro-details span');
    const qtyInput = document.querySelector('.single-pro-details input[type="number"]');
    const addToCartBtn = document.querySelector('.single-pro-details button.normal');

    if (mainImg) mainImg.src = product.image;
    if (categoryBreadcrumb) categoryBreadcrumb.innerText = `Home / ${product.category}`;
    if (productName) productName.innerText = product.name;
    if (productPrice) productPrice.innerText = `₹${product.price.toFixed(2)}`;
    if (productDesc) productDesc.innerText = product.description;

    // Generate dynamic related gallery thumbnails using other products
    const relatedProducts = globalProducts.filter(p => p.id !== product.id && p.category === product.category).slice(0, 4);
    const smallImgGroup = document.querySelector('.small-img-group');
    if (smallImgGroup && relatedProducts.length > 0) {
        smallImgGroup.innerHTML = '';
        // Include current product as the first active thumbnail
        const currentCol = document.createElement('div');
        currentCol.className = 'small-img-col';
        currentCol.innerHTML = `<img src="${product.image}" width="100%" class="small-img active" data-id="${product.id}" alt="">`;
        smallImgGroup.appendChild(currentCol);

        relatedProducts.forEach(rp => {
            const col = document.createElement('div');
            col.className = 'small-img-col';
            col.innerHTML = `<img src="${rp.image}" width="100%" class="small-img" data-id="${rp.id}" alt="">`;
            smallImgGroup.appendChild(col);
        });

        // Add thumbnail click state transitions (interactive details changer)
        const thumbnails = smallImgGroup.querySelectorAll('.small-img');
        thumbnails.forEach(thumb => {
            thumb.addEventListener('click', () => {
                thumbnails.forEach(t => t.classList.remove('active'));
                thumb.classList.add('active');
                const targetId = parseInt(thumb.dataset.id);
                // Redirect/Update state cleanly
                window.location.href = `sproduct.html?id=${targetId}`;
            });
        });
    }

    // Render 4 actual related recommendation cards at the bottom
    const categoryRecommendations = globalProducts
        .filter(p => p.id !== product.id && p.category === product.category)
        .slice(0, 4);
    
    // If not enough in the same category, grab random items
    if (categoryRecommendations.length < 4) {
        const fillAmount = 4 - categoryRecommendations.length;
        const extraProducts = globalProducts
            .filter(p => p.id !== product.id && !categoryRecommendations.some(cr => cr.id === p.id))
            .slice(0, fillAmount);
        categoryRecommendations.push(...extraProducts);
    }

    const relatedGrid = document.querySelector('#product1 .pro-container');
    if (relatedGrid) {
        relatedGrid.id = 'related-recommendations-grid';
        renderProductCards(categoryRecommendations, 'related-recommendations-grid');
    }

    // Add To Cart button connection
    if (addToCartBtn) {
        // Clone and replace the button to clear any stale click listeners across re-renders
        const newBtn = addToCartBtn.cloneNode(true);
        addToCartBtn.parentNode.replaceChild(newBtn, addToCartBtn);
        newBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const qty = qtyInput ? parseInt(qtyInput.value) : 1;
            addToCart({
                id: product.id,
                name: product.name,
                price: product.price,
                image: product.image,
                brand: product.brand,
                quantity: qty
            });
        });
    }
}

// ── Interactive Checkout & Payment Portals ──────────────────────────────────
function setupCheckoutEngine() {
    const checkoutBtn = document.querySelector('#subtotal button.normal');
    if (!checkoutBtn) return;

    checkoutBtn.addEventListener('click', (e) => {
        e.preventDefault();
        if (cart.length === 0) {
            showToast('Your cart is empty. Add products before checking out!', 'error');
            return;
        }
        openCheckoutModal();
    });
}

/**
 * Opens the multi-tab checkout modal (UPI QR, Card simulator, and Cash on Delivery).
 */
function openCheckoutModal() {
    // Generate checkout total
    const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);

    // Create Modal HTML Structure in body if not already present
    let modal = document.getElementById('checkout-modal');
    if (!modal) {
        modal = document.createElement('div');
        modal.id = 'checkout-modal';
        modal.className = 'modal-backdrop';
        document.body.appendChild(modal);
    }

    modal.innerHTML = `
        <div class="checkout-modal-container glass">
            <button class="close-modal-btn">&times;</button>
            <div class="checkout-header-tabs">
                <h3>Secure Checkout</h3>
                <div class="checkout-tabs">
                    <button class="tab-btn active" data-portal="upi"><i class="fa-solid fa-qrcode"></i> UPI Scan</button>
                    <button class="tab-btn" data-portal="card"><i class="fa-solid fa-credit-card"></i> Card Payment</button>
                    <button class="tab-btn" data-portal="cod"><i class="fa-solid fa-truck"></i> Cash on Delivery</button>
                </div>
            </div>
            
            <div class="checkout-body">
                <div class="order-summary-box">
                    <h4>Order Summary</h4>
                    <div class="summary-items">
                        ${cart.map(item => `
                            <div class="summary-row">
                                <span>${item.name} <strong>x${item.quantity}</strong></span>
                                <span>₹${(item.price * item.quantity).toFixed(2)}</span>
                            </div>
                        `).join('')}
                    </div>
                    <div class="summary-total">
                        <span>Total Payable:</span>
                        <strong>₹${cartTotal.toFixed(2)}</strong>
                    </div>
                </div>

                <!-- PORTALS -->
                <div class="portal-content" id="portal-upi">
                    <div class="upi-portal-box">
                        <p>Scan the secure QR Code with any UPI App (GPay, PhonePe, Paytm, BHIM) to complete your purchase.</p>
                        <div class="qr-code-wrapper">
                            <!-- Premium styled simulated QR Code -->
                            <div class="simulated-qr">
                                <div class="qr-corner top-left"></div>
                                <div class="qr-corner top-right"></div>
                                <div class="qr-corner bottom-left"></div>
                                <div class="qr-corner bottom-right"></div>
                                <i class="fa-solid fa-qrcode qr-icon"></i>
                                <div class="qr-center-logo">V-S</div>
                            </div>
                        </div>
                        <div class="upi-timer">
                            <span class="timer-countdown">05:00</span> minutes remaining
                        </div>
                        <div class="payment-status-checker">
                            <i class="fa-solid fa-spinner fa-spin"></i> Waiting for security confirmation...
                        </div>
                    </div>
                </div>

                <div class="portal-content hidden" id="portal-card">
                    <form id="card-portal-form" class="card-form">
                        <!-- Digital Card Simulator Wrapper -->
                        <div class="card-simulator">
                            <div class="sim-chip"></div>
                            <div class="sim-brand"><i class="fa-brands fa-cc-visa"></i></div>
                            <div class="sim-number">•••• •••• •••• ••••</div>
                            <div class="sim-footer">
                                <div class="sim-holder">CARDHOLDER NAME</div>
                                <div class="sim-expiry">MM/YY</div>
                            </div>
                        </div>
                        
                        <div class="input-grid">
                            <div class="input-group">
                                <label>Cardholder Name</label>
                                <input type="text" id="card-name" placeholder="John Doe" required>
                            </div>
                            <div class="input-group">
                                <label>Card Number</label>
                                <input type="text" id="card-number" placeholder="4111 2222 3333 4444" maxlength="19" required>
                            </div>
                            <div class="input-grouphalf">
                                <div class="input-group">
                                    <label>Expiry Date</label>
                                    <input type="text" id="card-expiry" placeholder="MM/YY" maxlength="5" required>
                                </div>
                                <div class="input-group">
                                    <label>CVV</label>
                                    <input type="password" id="card-cvv" placeholder="•••" maxlength="3" required>
                                </div>
                            </div>
                        </div>
                        <button type="submit" class="pay-btn normal"><i class="fa-solid fa-shield-halved"></i> Pay ₹${cartTotal.toFixed(2)} Securely</button>
                    </form>
                </div>

                <div class="portal-content hidden" id="portal-cod">
                    <form id="cod-portal-form" class="cod-form">
                        <p>Complete your delivery details to confirm your order. Cash will be collected on physical delivery.</p>
                        <div class="input-grid">
                            <div class="input-group">
                                <label>Delivery Address</label>
                                <input type="text" id="cod-address" placeholder="Flat No, Street Name" required>
                            </div>
                            <div class="input-grouphalf">
                                <div class="input-group">
                                    <label>City</label>
                                    <input type="text" id="cod-city" placeholder="Noida" required>
                                </div>
                                <div class="input-group">
                                    <label>PIN Code</label>
                                    <input type="text" id="cod-pin" placeholder="201301" maxlength="6" required>
                                </div>
                            </div>
                            <div class="input-group">
                                <label>Mobile Number</label>
                                <input type="tel" id="cod-phone" placeholder="+91 98765 43210" required>
                            </div>
                        </div>
                        <button type="submit" class="pay-btn normal"><i class="fa-solid fa-box-open"></i> Place Cash on Delivery Order</button>
                    </form>
                </div>
            </div>
        </div>
    `;

    // Display the modal
    modal.classList.add('active');
    document.body.style.overflow = 'hidden';

    // ── Wire Modal Events ──
    const closeBtn = modal.querySelector('.close-modal-btn');
    closeBtn.addEventListener('click', () => {
        clearInterval(upiTimerInterval);
        modal.classList.remove('active');
        document.body.style.overflow = '';
    });

    // 1. Portal tab switcher
    const tabs = modal.querySelectorAll('.tab-btn');
    const portals = modal.querySelectorAll('.portal-content');
    tabs.forEach(tab => {
        tab.addEventListener('click', () => {
            tabs.forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            
            portals.forEach(p => p.classList.add('hidden'));
            const activePortal = modal.querySelector(`#portal-${tab.dataset.portal}`);
            if (activePortal) activePortal.classList.remove('hidden');

            if (tab.dataset.portal === 'upi') {
                resetUpiTimer();
            } else {
                clearInterval(upiTimerInterval);
            }
        });
    });

    // 2. UPI Simulator Countdown Timer & Mock Successful Scan
    let upiTimerInterval;
    let upiTimeRemaining = 300; // 5 mins in seconds
    let orderInProgress = false;

    function resetUpiTimer() {
        clearInterval(upiTimerInterval);
        upiTimeRemaining = 300;
        const timerElement = modal.querySelector('.timer-countdown');
        const statusElement = modal.querySelector('.payment-status-checker');

        upiTimerInterval = setInterval(() => {
            upiTimeRemaining--;
            const mins = Math.floor(upiTimeRemaining / 60);
            const secs = upiTimeRemaining % 60;
            if (timerElement) {
                timerElement.innerText = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
            }

            // At 294 seconds (6 seconds after opening), simulate scanner successfully scanning and paying
            if (upiTimeRemaining === 294) {
                if (statusElement) {
                    statusElement.innerHTML = `<i class="fa-solid fa-circle-check" style="color: #2fbba7;"></i> Payment received successfully! Confirming order...`;
                    setTimeout(async () => {
                        await finalizeOrder('UPI Gateway', 'upi', getBaseDeliveryDetails());
                    }, 1500);
                }
            }

            if (upiTimeRemaining <= 0) {
                clearInterval(upiTimerInterval);
                if (statusElement) {
                    statusElement.innerHTML = `<i class="fa-solid fa-triangle-exclamation" style="color: #ff4d4d;"></i> QR Code expired. Please close and try again.`;
                }
            }
        }, 1000);
    }

    // Start timer on open
    resetUpiTimer();

    function getBaseDeliveryDetails() {
        return {
            customer_name: 'V-SHINE Customer',
            phone: null,
            address_line: 'Digital Payment Address',
            city: 'Online',
            pin_code: '000000'
        };
    }

    // Build checkout payload, returning a client-side mock order when running statically
    async function createOrderOnServer(paymentMethod, deliveryDetails) {
        const payload = {
            ...deliveryDetails,
            payment_method: paymentMethod,
            items: cart.map((item) => ({
                product_id: item.id || null,
                product_name: item.name,
                quantity: parseInt(item.quantity, 10) || 1,
                unit_price: parseFloat(item.price) || 0
            }))
        };

        if (IS_STATIC || !API_URL) {
            return {
                order_no: 'VS' + Math.floor(100000 + Math.random() * 900000),
                tracking_id: 'IN' + Math.floor(500000000 + Math.random() * 500000000) + 'IN',
                total_amount: cartTotal,
                shipping_address: `${payload.address_line}, ${payload.city} - ${payload.pin_code}`
            };
        }

        const res = await fetch(`${API_URL}/orders`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(payload)
        });
        const data = await res.json();
        if (!res.ok || !data.success) {
            throw new Error(data.message || 'Failed to place order');
        }
        return data.order;
    }

    // Guard against double-submission while an order request is in flight
    async function finalizeOrder(gatewayName, paymentMethod, deliveryDetails, onError) {
        if (orderInProgress) return;
        orderInProgress = true;
        try {
            const order = await createOrderOnServer(paymentMethod, deliveryDetails);
            handlePaymentSuccess(gatewayName, order);
        } catch (error) {
            showToast(error.message || 'Unable to place order right now', 'error');
            orderInProgress = false;
            if (typeof onError === 'function') onError();
        }
    }

    // 3. Card Input Handlers (Digital Simulator updates)
    const cardForm = modal.querySelector('#card-portal-form');
    if (cardForm) {
        const nameInput = cardForm.querySelector('#card-name');
        const numInput = cardForm.querySelector('#card-number');
        const expInput = cardForm.querySelector('#card-expiry');
        const cvvInput = cardForm.querySelector('#card-cvv');

        const simName = modal.querySelector('.sim-holder');
        const simNum = modal.querySelector('.sim-number');
        const simExp = modal.querySelector('.sim-expiry');

        nameInput.addEventListener('input', (e) => {
            simName.innerText = e.target.value.toUpperCase() || 'CARDHOLDER NAME';
        });

        numInput.addEventListener('input', (e) => {
            // Add spaces automatically for clean format
            let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            let formatted = '';
            for (let i = 0; i < value.length; i++) {
                if (i > 0 && i % 4 === 0) formatted += ' ';
                formatted += value[i];
            }
            e.target.value = formatted;
            simNum.innerText = formatted || '•••• •••• •••• ••••';
        });

        expInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s+/g, '').replace(/[^0-9]/gi, '');
            if (value.length > 2) {
                e.target.value = value.substring(0,2) + '/' + value.substring(2,4);
            } else {
                e.target.value = value;
            }
            simExp.innerText = e.target.value || 'MM/YY';
        });

        cardForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = cardForm.querySelector('.pay-btn');
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Processing Secure Payment...`;

            const deliveryDetails = {
                customer_name: (nameInput.value || '').trim() || 'Card User',
                ...getBaseDeliveryDetails()
            };
            await finalizeOrder('Credit Card Portal', 'card', deliveryDetails, () => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `<i class="fa-solid fa-shield-halved"></i> Pay ₹${cartTotal.toFixed(2)} Securely`;
            });
        });
    }

    // 4. COD Form Handler
    const codForm = modal.querySelector('#cod-portal-form');
    if (codForm) {
        codForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const submitBtn = codForm.querySelector('.pay-btn');
            submitBtn.disabled = true;
            submitBtn.innerHTML = `<i class="fa-solid fa-spinner fa-spin"></i> Registering Order...`;

            const deliveryDetails = {
                customer_name: 'Cash on Delivery Customer',
                phone: (modal.querySelector('#cod-phone')?.value || '').trim(),
                address_line: (modal.querySelector('#cod-address')?.value || '').trim(),
                city: (modal.querySelector('#cod-city')?.value || '').trim(),
                pin_code: (modal.querySelector('#cod-pin')?.value || '').trim()
            };
            await finalizeOrder('Cash on Delivery', 'cod', deliveryDetails, () => {
                submitBtn.disabled = false;
                submitBtn.innerHTML = `<i class="fa-solid fa-box-open"></i> Place Cash on Delivery Order`;
            });
        });
    }

    // ── Success state handling ──
    /**
     * Replaces the checkout modal contents with a printable invoice and clears the cart.
     */
    function handlePaymentSuccess(gateway, orderData = null) {
        clearInterval(upiTimerInterval);
        
        // Generate premium order invoice details
        const orderNumber = orderData?.order_no || ('VS' + Math.floor(100000 + Math.random() * 900000));
        const trackingCode = orderData?.tracking_id || ('IN' + Math.floor(500000000 + Math.random() * 500000000) + 'IN');
        const finalTotal = Number(orderData?.total_amount || cartTotal);
        const shippingAddress = orderData?.shipping_address || 'B-102, Sector 63, Noida, UP, 201301';
        const today = new Date().toLocaleDateString('en-IN', { year: 'numeric', month: 'long', day: 'numeric' });
        
        // Particle Confetti Burst Simulation
        triggerConfettiEffect();

        // Render high-fidelity invoice state directly inside the modal
        modal.innerHTML = `
            <div class="checkout-modal-container success-modal glass" data-aos="zoom-in">
                <div class="success-banner">
                    <div class="success-icon"><i class="fa-solid fa-circle-check"></i></div>
                    <h2>Order Confirmed!</h2>
                    <p>Thank you for shopping with V-SHINE! Your purchase has been finalized via <strong>${gateway}</strong>.</p>
                </div>
                
                <div class="invoice-container">
                    <div class="invoice-header">
                        <div>
                            <h3>V-SHINE E-COMMERCE</h3>
                            <p>B-102, Sector 63, Noida, UP, 201301</p>
                        </div>
                        <div style="text-align: right;">
                            <h4>RECEIPT / INVOICE</h4>
                            <p><strong>Date:</strong> ${today}</p>
                            <p><strong>Order No:</strong> ${orderNumber}</p>
                        </div>
                    </div>
                    
                    <div class="invoice-details">
                        <table>
                            <thead>
                                <tr>
                                    <th>Item</th>
                                    <th>Price</th>
                                    <th>Qty</th>
                                    <th>Subtotal</th>
                                </tr>
                            </thead>
                            <tbody>
                                ${cart.map(item => `
                                    <tr>
                                        <td>${item.brand} - ${item.name}</td>
                                        <td>₹${item.price.toFixed(2)}</td>
                                        <td>${item.quantity}</td>
                                        <td>₹${(item.price * item.quantity).toFixed(2)}</td>
                                    </tr>
                                `).join('')}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colspan="3" style="text-align: right; font-weight: 700;">Grand Total:</td>
                                    <td style="font-weight: 800; color: var(--primary-color);">₹${finalTotal.toFixed(2)}</td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                    
                    <div class="invoice-tracking">
                        <p><i class="fa-solid fa-house"></i> <strong>Delivery To:</strong> ${shippingAddress}</p>
                        <p><i class="fa-solid fa-truck-ramp-box"></i> <strong>Shipping Partner:</strong> Delhivery Express</p>
                        <p><i class="fa-solid fa-location-dot"></i> <strong>Tracking ID:</strong> <span>${trackingCode}</span> (Updates within 24 hours)</p>
                    </div>
                </div>

                <div class="success-actions">
                    <button class="invoice-btn normal" onclick="window.print()"><i class="fa-solid fa-print"></i> Print Invoice</button>
                    <button class="done-btn normal"><i class="fa-solid fa-house-chimney"></i> Back to Shopping</button>
                </div>
            </div>
        `;

        // Clear local storage cart state
        cart = [];
        localStorage.setItem('V-SHINE-CART', JSON.stringify(cart));
        updateCartCount();

        // Bind back-to-shopping button
        const doneBtn = modal.querySelector('.done-btn');
        doneBtn.addEventListener('click', () => {
            modal.classList.remove('active');
            document.body.style.overflow = '';
            // If on cart page, navigate back to index/shop
            if (window.location.pathname.includes('cart.html')) {
                window.location.href = 'shop.html';
            }
        });
    }
}

// ── Particle Confetti Effect ────────────────────────────────────────────────
/**
 * Spawns 100 temporary falling confetti elements upon successful order confirmation.
 */
function triggerConfettiEffect() {
    for (let i = 0; i < 100; i++) {
        const piece = document.createElement('div');
        piece.className = 'confetti-piece';
        piece.style.left = Math.random() * 100 + 'vw';
        piece.style.backgroundColor = ['#088178', '#2fbba7', '#ff4d4d', '#ffb800', '#ab47bc'][Math.floor(Math.random() * 5)];
        piece.style.transform = `scale(${Math.random() * 0.8 + 0.4}) rotate(${Math.random() * 360}deg)`;
        piece.style.animationDelay = Math.random() * 0.6 + 's';
        piece.style.animationDuration = Math.random() * 1.5 + 1.5 + 's';
        document.body.appendChild(piece);
        
        // Remove after animation completes
        setTimeout(() => piece.remove(), 3000);
    }
}

// ── Main Init — runs when DOM is fully ready ──────────────────────────────────
function init() {
    // ── AOS ──
    if (typeof AOS !== 'undefined') {
        AOS.init({ duration: 1000, easing: 'ease-in-out', once: true, mirror: false });
    }

    // ── Mobile Menu ──
    const bar = document.getElementById('bar');
    const nav = document.getElementById('navbar');
    const closeBtn = document.getElementById('close');
    if (bar) bar.addEventListener('click', () => nav.classList.add('active'));
    if (closeBtn) closeBtn.addEventListener('click', () => nav.classList.remove('active'));

    // ── Dark Mode ──
    const themeToggle = document.getElementById('theme-toggle');
    const savedTheme = localStorage.getItem('theme');
    if (savedTheme) {
        document.documentElement.setAttribute('data-theme', savedTheme);
        if (savedTheme === 'dark' && themeToggle) {
            const icon = themeToggle.querySelector('i');
            if (icon) icon.classList.replace('fa-moon', 'fa-sun');
        }
    }
    if (themeToggle) {
        themeToggle.addEventListener('click', () => {
            const current = document.documentElement.getAttribute('data-theme');
            const next = current === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', next);
            localStorage.setItem('theme', next);
            const icon = themeToggle.querySelector('i');
            if (icon) {
                icon.classList.replace(
                    next === 'dark' ? 'fa-moon' : 'fa-sun',
                    next === 'dark' ? 'fa-sun' : 'fa-moon'
                );
            }
        });
    }

    // ── Scroll Progress, Back to Top & Header Glass ──
    const backToTop = document.getElementById('back-to-top');
    const scrollProgress = document.getElementById('scroll-progress');
    const header = document.getElementById('header');

    window.addEventListener('scroll', () => {
        const scrollY = window.pageYOffset;
        const totalHeight = document.documentElement.scrollHeight - window.innerHeight;
        const progress = totalHeight > 0 ? (scrollY / totalHeight) * 100 : 0;
        if (scrollProgress) scrollProgress.style.width = progress + '%';
        if (backToTop) backToTop.classList.toggle('active', scrollY > 300);
        // Deepen glassmorphic header on scroll
        if (header) header.classList.toggle('scrolled', scrollY > 50);
    });
    if (backToTop) {
        backToTop.addEventListener('click', () => window.scrollTo({ top: 0, behavior: 'smooth' }));
    }

    // ── Scroll-driven Parallax (rAF-based) ──
    (function initParallax() {
        const parallaxEls = document.querySelectorAll('[data-parallax-speed]');
        if (!parallaxEls.length) return;

        let lastScrollY = window.pageYOffset;
        let ticking = false;

        function applyParallax() {
            const scrollY = window.pageYOffset;
            parallaxEls.forEach(el => {
                const speed = parseFloat(el.dataset.parallaxSpeed) || 0.2;
                el.style.transform = `translateY(${scrollY * speed}px)`;
            });
            ticking = false;
        }

        window.addEventListener('scroll', () => {
            if (!ticking) {
                requestAnimationFrame(applyParallax);
                ticking = true;
            }
        }, { passive: true });
    })();

    // ── Vanilla Tilt (on any pre-existing .pro cards) — enhanced config ──
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll('.pro'), {
            max: 18,
            speed: 300,
            glare: true,
            'max-glare': 0.25,
            scale: 1.04,
            perspective: 800,
            transition: true,
            easing: 'cubic-bezier(.03,.98,.52,.99)',
        });
    }

    // ── Cart click events (delegated) ──
    document.body.addEventListener('click', (e) => {
        // Add to cart via bag icon
        const bagBtn = e.target.closest('.bag');
        if (bagBtn) {
            e.preventDefault();
            e.stopPropagation();
            const targetId = parseInt(bagBtn.dataset.id);
            const product = globalProducts.find(p => p.id === targetId);
            if (product) {
                addToCart({
                    id: product.id,
                    name: product.name,
                    price: product.price,
                    image: product.image,
                    brand: product.brand,
                    quantity: 1
                });
            }
            return;
        }

        // Remove item from cart page
        const removeBtn = e.target.closest('.remove-item');
        if (removeBtn) {
            e.preventDefault();
            cart.splice(parseInt(removeBtn.dataset.index), 1);
            localStorage.setItem('V-SHINE-CART', JSON.stringify(cart));
            renderCart();
            updateCartCount();
            showToast('Item removed from cart');
            return;
        }

        // Click on product card → go to product detail page
        const proCard = e.target.closest('.pro');
        if (proCard && !e.target.closest('.bag')) {
            const targetId = parseInt(proCard.dataset.id);
            if (targetId) {
                window.location.href = `sproduct.html?id=${targetId}`;
            } else if (!window.location.pathname.includes('sproduct.html')) {
                window.location.href = 'sproduct.html';
            }
        }
    });

    // Cart quantity change
    document.body.addEventListener('change', (e) => {
        if (e.target.classList.contains('item-quantity')) {
            const index = parseInt(e.target.dataset.index);
            const newQty = parseInt(e.target.value);
            if (newQty > 0) {
                cart[index].quantity = newQty;
                localStorage.setItem('V-SHINE-CART', JSON.stringify(cart));
                renderCart();
                updateCartCount();
            }
        }
    });

    // ── Newsletter form ──
    const newsletterBtn = document.getElementById('newsletter-btn');
    const newsletterEmail = document.getElementById('newsletter-email');
    if (newsletterBtn && newsletterEmail) {
        newsletterBtn.addEventListener('click', async (e) => {
            e.preventDefault();
            const email = newsletterEmail.value.trim();
            if (!email || !email.includes('@')) {
                showToast('Please enter a valid email address', 'error');
                return;
            }
            if (IS_STATIC || !API_URL) {
                showToast('Thank you for subscribing to our newsletter!');
                newsletterEmail.value = '';
                return;
            }
            try {
                const res = await fetch(`${API_URL}/subscribe`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email }),
                });
                const data = await res.json();
                showToast(data.success ? 'Thank you for subscribing!' : (data.message || 'Subscription failed'));
                if (data.success) newsletterEmail.value = '';
            } catch {
                showToast('Thank you for subscribing!');
                newsletterEmail.value = '';
            }
        });
    }

    // ── Contact form ──
    const contactForm = document.getElementById('contact-form');
    if (contactForm) {
        contactForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const payload = {
                name: document.getElementById('contact-name')?.value,
                email: document.getElementById('contact-email')?.value,
                subject: document.getElementById('contact-subject')?.value,
                message: document.getElementById('contact-message')?.value,
            };
            if (IS_STATIC || !API_URL) {
                showToast('Your message has been sent successfully!');
                contactForm.reset();
                return;
            }
            try {
                const res = await fetch(`${API_URL}/contact`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(payload),
                });
                const data = await res.json();
                showToast(data.success ? 'Your message has been sent successfully!' : (data.message || 'Submission failed'));
                if (data.success) contactForm.reset();
            } catch {
                showToast('Your message has been sent successfully!');
                contactForm.reset();
            }
        });
    }

    // ── User Authentication (Login/Register) ──
    // Submits credentials to POST /api/auth/login and stores JWT + user profile in localStorage
    const loginForm = document.getElementById('login-form');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const email = document.getElementById('login-email').value;
            const password = document.getElementById('login-password').value;
            try {
                const res = await fetch(`${API_URL}/auth/login`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ email, password })
                });
                const data = await res.json();
                if (data.success) {
                    localStorage.setItem('VSHINE_JWT', data.token);
                    localStorage.setItem('VSHINE_USER', JSON.stringify(data.user));
                    showToast('Logged in successfully!');
                    setTimeout(() => window.location.href = 'index.html', 1000);
                } else {
                    showToast(data.message || 'Login failed', 'error');
                }
            } catch (err) {
                showToast('API Error during login', 'error');
            }
        });
    }

    // Submits new user details to POST /api/auth/register and redirects to login.html
    const registerForm = document.getElementById('register-form');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const name = document.getElementById('register-name').value;
            const email = document.getElementById('register-email').value;
            const password = document.getElementById('register-password').value;
            try {
                const res = await fetch(`${API_URL}/auth/register`, {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ name, email, password })
                });
                const data = await res.json();
                if (data.success) {
                    showToast('Registration successful! Please login.');
                    setTimeout(() => window.location.href = 'login.html', 1500);
                } else {
                    showToast(data.message || 'Registration failed', 'error');
                }
            } catch (err) {
                showToast('API Error during registration', 'error');
            }
        });
    }

    // ── Update UI if Logged In ──
    function checkAuthUI() {
        const token = localStorage.getItem('VSHINE_JWT');
        const user = JSON.parse(localStorage.getItem('VSHINE_USER') || '{}');
        const navbar = document.getElementById('navbar');
        
        if (token && navbar) {
            // Replace the 'Contact' link with a personalized greeting and logout button,
            // or just add a logout link.
            const existingAuthLink = document.getElementById('auth-nav-link');
            if (!existingAuthLink) {
                const li = document.createElement('li');
                li.id = 'auth-nav-link';
                li.innerHTML = `<a href="#" id="logout-btn"><i class="fa-solid fa-user"></i> ${user.name.split(' ')[0]} (Logout)</a>`;
                // Insert before the bag icon
                const bagLi = document.getElementById('lg-bag');
                if (bagLi) {
                    navbar.insertBefore(li, bagLi);
                }
                
                document.getElementById('logout-btn').addEventListener('click', (e) => {
                    e.preventDefault();
                    localStorage.removeItem('VSHINE_JWT');
                    localStorage.removeItem('VSHINE_USER');
                    showToast('Logged out successfully!');
                    setTimeout(() => window.location.reload(), 1000);
                });
            }
        } else if (!token && navbar) {
            const existingAuthLink = document.getElementById('auth-nav-link');
            if (!existingAuthLink) {
                const li = document.createElement('li');
                li.id = 'auth-nav-link';
                li.innerHTML = `<a href="login.html">Login</a>`;
                const bagLi = document.getElementById('lg-bag');
                if (bagLi) {
                    navbar.insertBefore(li, bagLi);
                }
            }
        }
    }
    
    checkAuthUI();

    // ── Load state trackers ──
    updateCartCount();
    renderCart();
    setupCheckoutEngine();
    setupFooterReveal();

    // ── Initialize Global 3D Interactions ──
    if (typeof VanillaTilt !== 'undefined') {
        VanillaTilt.init(document.querySelectorAll('.bento-item, .fe-box, .blog-box, #about-head img'), {
            max: 15,
            speed: 400,
            glare: true,
            'max-glare': 0.2,
            scale: 1.02,
            perspective: 1000,
        });
    }

    // ── Theme Toggle Logic ──
    const themeToggleBtn = document.getElementById('theme-toggle');
    if (themeToggleBtn) {
        const themeIcon = themeToggleBtn.querySelector('i');
        
        // Check saved theme
        const savedTheme = localStorage.getItem('vshine-theme');
        if (savedTheme === 'dark') {
            document.documentElement.setAttribute('data-theme', 'dark');
            if (themeIcon) themeIcon.classList.replace('fa-moon', 'fa-sun');
        }

        themeToggleBtn.addEventListener('click', (e) => {
            e.preventDefault();
            const currentTheme = document.documentElement.getAttribute('data-theme');
            if (currentTheme === 'dark') {
                document.documentElement.removeAttribute('data-theme');
                localStorage.setItem('vshine-theme', 'light');
                if (themeIcon) themeIcon.classList.replace('fa-sun', 'fa-moon');
            } else {
                document.documentElement.setAttribute('data-theme', 'dark');
                localStorage.setItem('vshine-theme', 'dark');
                if (themeIcon) themeIcon.classList.replace('fa-moon', 'fa-sun');
            }
        });
    }

    // ── Load products dynamically ──
    fetchProducts();
}

// ── Bold Footer Reveal (Curtain Effect) ──────────────────────────────────────
/**
 * Wraps page content above a fixed z-index: 1 footer so scrolling past the bottom
 * reveals the footer like a curtain.
 */
function setupFooterReveal() {
    const footer = document.querySelector('footer');
    if (!footer) return;
    if (document.getElementById('curtain-reveal-wrapper')) return;

    // Wrap body content in a styled container
    const wrapper = document.createElement('div');
    wrapper.id = 'curtain-reveal-wrapper';
    wrapper.style.backgroundColor = getComputedStyle(document.body).backgroundColor;
    wrapper.style.position = 'relative';
    wrapper.style.zIndex = '2';
    wrapper.style.minHeight = '100vh';

    const childrenToMove = Array.from(document.body.children).filter(child => {
        return child.tagName !== 'FOOTER' && 
               child.tagName !== 'SCRIPT' && 
               child.id !== 'scroll-progress' &&
               !child.classList.contains('toast') &&
               child.id !== 'checkout-modal';
    });

    childrenToMove.forEach(child => wrapper.appendChild(child));
    document.body.insertBefore(wrapper, document.body.firstChild);
    
    // Position footer fixed behind the wrapper
    footer.style.position = 'fixed';
    footer.style.bottom = '0';
    footer.style.left = '0';
    footer.style.width = '100%';
    footer.style.zIndex = '1';

    document.body.style.backgroundColor = 'transparent';

    function adjustMargin() {
        wrapper.style.marginBottom = `${footer.offsetHeight}px`;
    }

    window.addEventListener('resize', adjustMargin);
    setTimeout(adjustMargin, 200);
}

// ── Safe entry point ─────────────────────────────────────────────────────────
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
