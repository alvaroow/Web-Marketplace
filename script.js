// Data produk
const products = [
    { id: 1, name: 'Kemeja Casual', price: 250000, emoji: '👔' },
    { id: 2, name: 'Dress Elegant', price: 350000, emoji: '👗' },
    { id: 3, name: 'Jaket Denim', price: 450000, emoji: '🧥' },
    { id: 4, name: 'Celana Jeans', price: 300000, emoji: '👖' },
    { id: 5, name: 'Sepatu Sneakers', price: 500000, emoji: '👟' },
    { id: 6, name: 'Tas Ransel', price: 400000, emoji: '🎒' },
    { id: 7, name: 'Topi Baseball', price: 150000, emoji: '🧢' },
    { id: 8, name: 'Kaos Polos', price: 120000, emoji: '👕' }
];

// State management (menggunakan Local Storage)
let cart = JSON.parse(localStorage.getItem('cart')) || [];
let orders = JSON.parse(localStorage.getItem('orders')) || [];
let selectedPayment = null;

// Format currency
function formatCurrency(amount) {
    return 'Rp ' + amount.toLocaleString('id-ID');
}

// Render products
function renderProducts() {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = products.map(product => `
        <div class="product-card">
            <div class="product-image">${product.emoji}</div>
            <div class="product-info">
                <div class="product-name">${product.name}</div>
                <div class="product-price">${formatCurrency(product.price)}</div>
                <button class="add-to-cart-btn" onclick="addToCart(${product.id})">
                    Tambah ke Keranjang
                </button>
            </div>
        </div>
    `).join('');
}

// Add to cart
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.quantity++;
    } else {
        cart.push({ ...product, quantity: 1 });
    }

    saveCart();
    updateCartBadge();
    alert('Produk berhasil ditambahkan ke keranjang!');
}

// Update cart badge
function updateCartBadge() {
    const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
    document.getElementById('cartBadge').textContent = totalItems;
}

// Render cart
function renderCart() {
    const cartItems = document.getElementById('cartItems');
    const cartSummary = document.getElementById('cartSummary');

    if (cart.length === 0) {
        cartItems.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">🛒</div>
                <h3>Keranjang Kosong</h3>
                <p>Belum ada produk di keranjang Anda</p>
            </div>
        `;
        cartSummary.innerHTML = '';
        return;
    }

    cartItems.innerHTML = cart.map(item => `
        <div class="cart-item">
            <div class="cart-item-info">
                <div class="cart-item-name">${item.emoji} ${item.name}</div>
                <div class="product-price">${formatCurrency(item.price)}</div>
            </div>
            <div class="cart-item-controls">
                <button class="qty-btn" onclick="updateQuantity(${item.id}, -1)">-</button>
                <span class="qty-display">${item.quantity}</span>
                <button class="qty-btn" onclick="updateQuantity(${item.id}, 1)">+</button>
                <button class="remove-btn" onclick="removeFromCart(${item.id})">Hapus</button>
            </div>
        </div>
    `).join('');

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const shipping = 20000;
    const total = subtotal + shipping;

    cartSummary.innerHTML = `
        <div class="cart-summary">
            <div class="summary-row">
                <span>Subtotal:</span>
                <span>${formatCurrency(subtotal)}</span>
            </div>
            <div class="summary-row">
                <span>Ongkir:</span>
                <span>${formatCurrency(shipping)}</span>
            </div>
            <div class="summary-row summary-total">
                <span>Total:</span>
                <span>${formatCurrency(total)}</span>
            </div>
            <button class="checkout-btn" onclick="openPaymentModal()">Checkout</button>
        </div>
    `;
}

// Update quantity
function updateQuantity(productId, change) {
    const item = cart.find(i => i.id === productId);
    if (item) {
        item.quantity += change;
        if (item.quantity <= 0) {
            removeFromCart(productId);
        } else {
            saveCart();
            renderCart();
            updateCartBadge();
        }
    }
}

// Remove from cart
function removeFromCart(productId) {
    cart = cart.filter(item => item.id !== productId);
    saveCart();
    renderCart();
    updateCartBadge();
}

// Save cart to Local Storage
function saveCart() {
    localStorage.setItem('cart', JSON.stringify(cart));
}

// Open payment modal
function openPaymentModal() {
    if (cart.length === 0) {
        alert('Keranjang Anda kosong!');
        return;
    }

    const modal = document.getElementById('paymentModal');
    const methods = document.getElementById('paymentMethods');
    
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 20000;

    methods.innerHTML = `
        <div class="payment-method" onclick="selectPayment('qris')">
            <div class="payment-method-header">
                <span class="payment-icon">📱</span>
                <div>
                    <h3>QRIS</h3>
                    <p>Bayar dengan Scan QR Code</p>
                </div>
            </div>
        </div>
        <div class="payment-method" onclick="selectPayment('dana')">
            <div class="payment-method-header">
                <span class="payment-icon">💳</span>
                <div>
                    <h3>DANA</h3>
                    <p>Bayar dengan E-Wallet DANA</p>
                </div>
            </div>
        </div>
        <div class="payment-method" onclick="selectPayment('cod')">
            <div class="payment-method-header">
                <span class="payment-icon">💵</span>
                <div>
                    <h3>Cash on Delivery (COD)</h3>
                    <p>Bayar saat barang diterima</p>
                </div>
            </div>
        </div>
        <div id="paymentDetails"></div>
    `;

    modal.classList.add('active');
}

// Close payment modal
function closePaymentModal() {
    document.getElementById('paymentModal').classList.remove('active');
    selectedPayment = null;
}

// Select payment
function selectPayment(method) {
    selectedPayment = method;
    const methods = document.querySelectorAll('.payment-method');
    methods.forEach(m => m.classList.remove('selected'));
    event.currentTarget.classList.add('selected');

    const details = document.getElementById('paymentDetails');
    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 20000;

    if (method === 'qris') {
        details.innerHTML = `
            <div style="margin-top: 1rem; padding: 1rem; background: #ecf0f1; border-radius: 8px;">
                <h4 style="margin-bottom: 1rem;">Scan QR Code untuk Pembayaran</h4>
                <div class="qr-code">QR CODE<br>${formatCurrency(total)}</div>
                <p style="text-align: center; color: #666;">Scan dengan aplikasi pembayaran Anda</p>
            </div>
            <button class="confirm-payment-btn" onclick="confirmPayment()">Konfirmasi Pembayaran</button>
        `;
    } else if (method === 'dana') {
        details.innerHTML = `
            <div style="margin-top: 1rem; padding: 1rem; background: #ecf0f1; border-radius: 8px;">
                <h4 style="margin-bottom: 1rem;">Pembayaran DANA</h4>
                <p>Total Pembayaran: <strong>${formatCurrency(total)}</strong></p>
                <p style="margin-top: 1rem; color: #666;">Anda akan diarahkan ke aplikasi DANA untuk menyelesaikan pembayaran</p>
            </div>
            <button class="confirm-payment-btn" onclick="confirmPayment()">Bayar dengan DANA</button>
        `;
    } else if (method === 'cod') {
        details.innerHTML = `
            <div style="margin-top: 1rem; padding: 1rem; background: #ecf0f1; border-radius: 8px;">
                <h4 style="margin-bottom: 1rem;">Cash on Delivery (COD)</h4>
                <p>Total Pembayaran: <strong>${formatCurrency(total)}</strong></p>
                <p style="margin-top: 1rem; color: #666;">Siapkan uang pas saat barang diterima</p>
            </div>
            <button class="confirm-payment-btn" onclick="confirmPayment()">Konfirmasi Pesanan</button>
        `;
    }
}

// Confirm payment
function confirmPayment() {
    if (!selectedPayment) {
        alert('Pilih metode pembayaran terlebih dahulu!');
        return;
    }

    const subtotal = cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
    const total = subtotal + 20000;

    const order = {
        id: 'ORD' + Date.now(),
        date: new Date().toLocaleString('id-ID'),
        items: [...cart],
        subtotal: subtotal,
        shipping: 20000,
        total: total,
        payment: selectedPayment,
        status: 'completed'
    };

    orders.unshift(order);
    localStorage.setItem('orders', JSON.stringify(orders));

    cart = [];
    saveCart();
    updateCartBadge();

    closePaymentModal();
    alert('Pesanan berhasil! Terima kasih telah berbelanja.');
    showSection('orders');
}

// Render orders
function renderOrders() {
    const ordersHeader = document.getElementById('ordersHeader');
    const ordersList = document.getElementById('ordersList');

    if (orders.length === 0) {
        ordersHeader.innerHTML = '';
        ordersList.innerHTML = `
            <div class="empty-state">
                <div class="empty-state-icon">📦</div>
                <h3>Belum Ada Pesanan</h3>
                <p>Riwayat pesanan Anda akan muncul di sini</p>
            </div>
        `;
        return;
    }

    // Tampilkan tombol Hapus Semua Riwayat jika ada pesanan
    ordersHeader.innerHTML = `
        <button class="clear-all-btn" onclick="clearAllOrders()">🗑️ Hapus Semua Riwayat</button>
    `;

    ordersList.innerHTML = orders.map((order, index) => `
        <div class="order-card">
            <div class="order-header">
                <div>
                    <div class="order-id">${order.id}</div>
                    <div style="color: #666; font-size: 0.9rem;">${order.date}</div>
                </div>
                <span class="order-status status-completed">Selesai</span>
            </div>
            <div class="order-items">
                ${order.items.map(item => `
                    <div class="order-item">
                        <span>${item.emoji} ${item.name} x${item.quantity}</span>
                        <span>${formatCurrency(item.price * item.quantity)}</span>
                    </div>
                `).join('')}
            </div>
            <div style="border-top: 2px solid #ecf0f1; padding-top: 1rem; margin-top: 1rem;">
                <div class="order-item">
                    <span>Subtotal:</span>
                    <span>${formatCurrency(order.subtotal)}</span>
                </div>
                <div class="order-item">
                    <span>Ongkir:</span>
                    <span>${formatCurrency(order.shipping)}</span>
                </div>
                <div class="order-item" style="font-weight: bold; color: #2c3e50;">
                    <span>Total:</span>
                    <span>${formatCurrency(order.total)}</span>
                </div>
                <div class="order-item" style="margin-top: 0.5rem;">
                    <span>Metode Pembayaran:</span>
                    <span style="text-transform: uppercase;">${order.payment}</span>
                </div>
            </div>
            <div class="order-actions">
                <button class="delete-order-btn" onclick="deleteOrder(${index})">🗑️ Hapus Pesanan</button>
            </div>
        </div>
    `).join('');
}

// Delete single order
function deleteOrder(index) {
    if (confirm('Apakah Anda yakin ingin menghapus pesanan ini?')) {
        orders.splice(index, 1);
        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
    }
}

// Clear all orders
function clearAllOrders() {
    if (confirm('Apakah Anda yakin ingin menghapus SEMUA riwayat pesanan? Tindakan ini tidak dapat dibatalkan.')) {
        orders = [];
        localStorage.setItem('orders', JSON.stringify(orders));
        renderOrders();
    }
}

// Show section
function showSection(sectionName) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionName).classList.add('active');

    if (sectionName === 'cart') {
        renderCart();
    } else if (sectionName === 'orders') {
        renderOrders();
    }
}

// Initialize on page load
renderProducts();
updateCartBadge();