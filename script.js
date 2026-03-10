document.addEventListener('DOMContentLoaded', () => {
    // 1. Custom Cursor
    const dot = document.querySelector('.cursor-dot');
    const outline = document.querySelector('.cursor-outline');

    window.addEventListener('mousemove', (e) => {
        dot.style.left = `${e.clientX}px`;
        dot.style.top = `${e.clientY}px`;

        outline.animate({
            left: `${e.clientX}px`,
            top: `${e.clientY}px`
        }, { duration: 400, fill: "forwards" });

        // Eye follow logic
        const eyes = document.querySelectorAll('.eye');
        eyes.forEach(eye => {
            const iris = eye.querySelector('.iris');
            if (iris) {
                const rect = eye.getBoundingClientRect();
                const eyeX = rect.left + rect.width / 2;
                const eyeY = rect.top + rect.height / 2;
                const angle = Math.atan2(e.clientY - eyeY, e.clientX - eyeX);
                const dist = Math.min(rect.width / 4, Math.hypot(e.clientX - eyeX, e.clientY - eyeY) / 10);

                const x = Math.cos(angle) * dist;
                const y = Math.sin(angle) * dist;

                iris.style.transform = `translate(${x}px, ${y}px)`;
            }
        });
    });

    // 2. Parallax Effect
    const layers = document.querySelectorAll('.parallax-layer');
    const paymentBg = document.querySelector('.payment-bg-layer');

    window.addEventListener('mousemove', (e) => {
        const xVal = (e.clientX - window.innerWidth / 2) / 30;
        const yVal = (e.clientY - window.innerHeight / 2) / 30;

        layers.forEach((layer, index) => {
            const speed = (index + 1) * 0.4;
            layer.dataset.mx = xVal * speed;
            layer.dataset.my = yVal * speed;
            updateLayerTransform(layer);
        });

        if (paymentBg) {
            paymentBg.dataset.mx = xVal * 0.8;
            paymentBg.dataset.my = yVal * 0.8;
            updateLayerTransform(paymentBg);
        }
    });

    // --- 2.1 Scroll Parallax (For Mobile & Desktop) ---
    window.addEventListener('scroll', () => {
        const scrolled = window.pageYOffset;

        layers.forEach((layer, index) => {
            const speed = (index + 1) * 0.15;
            layer.dataset.sx = 0;
            layer.dataset.sy = scrolled * speed;
            updateLayerTransform(layer);
        });

        if (paymentBg) {
            const rect = document.getElementById('crypto-payment').getBoundingClientRect();
            const visible = rect.top < window.innerHeight && rect.bottom > 0;
            if (visible) {
                const relativeScroll = (window.innerHeight - rect.top) * 0.1;
                paymentBg.dataset.sx = 0;
                paymentBg.dataset.sy = relativeScroll;
                updateLayerTransform(paymentBg);
            }
        }
    });

    function updateLayerTransform(layer) {
        const mx = parseFloat(layer.dataset.mx || 0);
        const my = parseFloat(layer.dataset.my || 0);
        const sx = parseFloat(layer.dataset.sx || 0);
        const sy = parseFloat(layer.dataset.sy || 0);

        // Combine mouse and scroll movement
        // For hero layers we substract scroll for classic parallax feel
        if (layer.classList.contains('parallax-layer') && !layer.classList.contains('payment-bg-layer')) {
            layer.style.transform = `translate3d(${mx}px, ${my - sy}px, 0)`;
        } else {
            layer.style.transform = `translate3d(${mx}px, ${my + sy}px, 0)`;
        }
    }

    // 3. Smooth Scroll
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            document.querySelector(this.getAttribute('href')).scrollIntoView({
                behavior: 'smooth'
            });
        });
    });

    // 4. Scroll Reveal
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('animate-in');
            }
        });
    }, { threshold: 0.1 });

    document.querySelectorAll('.glass').forEach(card => {
        observer.observe(card);
    });

    // --- Product Parallax Effect (Vape & Xanga) ---
    document.querySelectorAll('.product-card').forEach(card => {
        const productImg = card.querySelector('.product-img-parallax');
        if (productImg) {
            card.addEventListener('mousemove', (e) => {
                const rect = card.getBoundingClientRect();
                const x = e.clientX - rect.left;
                const y = e.clientY - rect.top;

                const centerX = rect.width / 2;
                const centerY = rect.height / 2;

                const rotateX = ((y - centerY) / centerY) * -15;
                const rotateY = ((x - centerX) / centerX) * 15;

                productImg.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(1.1)`;
            });

            card.addEventListener('mouseleave', () => {
                productImg.style.transform = 'perspective(1000px) rotateX(0) rotateY(0) scale(1)';
            });
        }
    });

    // --- 5. Multi-Language System ---
    const translations = {
        'en': {
            'nav-products': 'Market',
            'nav-payments': 'Payments',
            'nav-contact': 'Contact',
            'btn-order': 'Order Now',
            'hero-title-1': 'HACK',
            'hero-title-2': 'MARKET',
            'hero-subtitle': '👁️',
            'hero-shipping': 'Worldwide Shipping',
            'hero-btn': 'Explore Market',
            'products-title': 'HACK <span class="highlight">MARKET</span>',
            'products-subtitle': 'Premium marketplace for exclusive items.',
            'prod-1-title': 'PROGRAMA DE COMBOLIST + CONFIG',
            'prod-1-desc': 'Professional software for generating and managing high-quality combolists. Fast, secure, and efficient.',
            'prod-2-title': 'PROGRAMA HACK CONTRASEÑAS REDES WIFI',
            'prod-2-desc': 'Advanced tools for wireless security auditing and network recovery.',
            'prod-3-title': 'PROGRAMA DIALER PARA SUPLANTAR NUMEROS',
            'prod-3-desc': 'Professional VoIP solution for caller ID spoofing and global network access.',
            'prod-4-title': 'PROGRAMA DE COMBOLIST + CONFIG NETFLIX',
            'prod-4-desc': 'Professional combo config for creating premium Netflix accounts using specific BINs. Fast, reliable and updated.',
            'prod-5-title': 'Generador privado Credit Card | Generator/Checker',
            'prod-5-desc': 'Private credit card generator and checker software. Generate valid cards with specific BINs and check them in real-time.',
            'prod-6-title': 'Premium Bins Channel for Shein, AliExpress & Temu',
            'prod-6-desc': 'Exclusive access to our premium BINs channel, optimized for purchases on Shein, AliExpress and Temu. Buy physical products easily with high success rates.',
            'prod-7-title': 'Proxy Scraper + Live Validator',
            'prod-7-desc': 'Fast and reliable proxy scraper with built-in live status validation. Supports various protocols and high-speed multi-threaded processing.',
            'prod-8-title': '10 Premium CC Shops + Global Refund',
            'prod-8-desc': 'Curated list of 10 high-quality shops for premium credit cards with worldwide refund support. Ideal for bulk purchases and high-success rates.',
            'prod-9-title': 'OSINT Bot + Database Access',
            'prod-9-desc': 'Powerful OSINT tool for intelligence gathering and database searches. Access exclusive data and automate your investigation process.',
            'prod-10-title': 'CONFIG HOTMAIL INBOXER',
            'prod-10-desc': 'Professional configuration for mass Hotmail/Outlook inboxing. High delivery rate and filter bypass.',
            'prod-11-title': 'CONFIG SILVER BULLET 2026 - SILVER',
            'prod-11-desc': 'Adds PayPal, Netflix, Spotify, Instagram, TikTok, Amazon Prime, HBO and more. Premium configuration for Silver Bullet.',
            'prod-12-title': 'CC CHECKER CONFIG FULL CAPTURE',
            'prod-12-desc': 'Advanced configuration for CC Checker - Full data capture (BIN, Type, Country, Bank, etc.). High performance.',
            'btn-buy': 'Add to Cart',
            'specs-title': 'Technical <span class="highlight">Specifications</span>',
            'spec-prod-label': 'Product:',
            'spec-cap-label': 'Capacity:',
            'spec-cap-val': '1 Gram DMT',
            'spec-mat-label': 'Material:',
            'spec-mat-val': 'Medical-grade Aluminum',
            'spec-charge-label': 'Charging:',
            'spec-charge-val': 'USB-C Fast Charge',
            'reviews-title': 'What Our <span class="highlight">Customers Say</span>',
            'rev-1-text': '"Absolutely incredible device! The vapor quality is amazing and the battery lasts all day. Perfect for my consciousness expansion sessions."',
            'rev-verified': 'Verified Buyer',
            'rev-2-text': '"The build quality is exceptional. I love the precise temperature control and how easy it is to use. Highly recommended!"',
            'rev-3-text': '"Fast shipping, great packaging, and the product exceeded my expectations. Customer service is also top-notch!"',
            'cta-title': 'Ready to Transform Your Psychedelic Experience?',
            'cta-subtitle': 'Join thousands of satisfied customers who have expanded their consciousness.',
            'payments-section-title': 'PAYMENTS',
            'cta-crypto-title': 'Select a cryptocurrency and make the payment, send the receipt via Telegram to receive the product',
            'btn-copy': 'Copy',
            'btn-telegram': 'Contact: @shoponline_io',
            'crypto-btc-net': 'BTC Network',
            'crypto-eth-net': 'ERC20 Network',
            'crypto-usdt-net': 'TRC20 Network',
            'footer-text': 'Your premium marketplace.',
            'footer-shipping': 'Worldwide Shipping ✈️',
            'footer-rights': 'All Rights Reserved.',
            'cart-title': 'Your Order',
            'cart-total-label': 'Total:',
            'btn-checkout': 'Send Order to Telegram',
            'nav-support': 'Support',
            'footer-links-title': 'Quick Links',
            'footer-payments': 'Payments',
            'footer-contact-title': 'Contact Us',
            'footer-contact-text': 'Official Telegram Channel for orders and inquiries:',
            'footer-desc': 'Providing premium products through a secure and exclusive marketplace.',
            'footer-disclaimer': 'Important: All sales are final. Discretion is advised.'
        },
        'es': {
            'nav-products': 'Mercado',
            'nav-payments': 'Pagos',
            'nav-contact': 'Contacto',
            'btn-order': 'Pedir Ahora',
            'hero-title-1': 'HACK',
            'hero-title-2': 'MARKET',
            'hero-subtitle': '👁️',
            'hero-shipping': 'Envíos a todo el mundo',
            'hero-btn': 'Explorar Mercado',
            'products-title': 'HACK <span class="highlight">MARKET</span>',
            'products-subtitle': 'Mercado premium para artículos exclusivos.',
            'prod-1-title': 'PROGRAMA DE COMBOLIST + CONFIG',
            'prod-1-desc': 'Software profesional para generar y gestionar combolists de alta calidad. Rápido, seguro y eficiente.',
            'prod-2-title': 'PROGRAMA HACK CONTRASEÑAS REDES WIFI',
            'prod-2-desc': 'Herramientas avanzadas para auditoría de seguridad inalámbrica y recuperación de redes.',
            'prod-3-title': 'PROGRAMA DIALER PARA SUPLANTAR CUALQUIER NUMERO',
            'prod-3-desc': 'Solución VoIP profesional para suplantación de identidad de llamadas y acceso a redes globales.',
            'prod-4-title': 'PROGRAMA DE COMBOLIST + CONFIG NETFLIX',
            'prod-4-desc': 'Config profesional para crear cuentas premium de Netflix usando BINs específicos. Rápido, confiable y actualizado.',
            'prod-5-title': 'Generador privado Credit Card | Generator/Checker',
            'prod-5-desc': 'Software de generación y verificación de tarjetas de crédito privadas. Genera tarjetas válidas con BINs específicos y verifícalas en tiempo real.',
            'prod-6-title': 'Canal de Bins Premium para compras en Shein, AliExpress o Temu',
            'prod-6-desc': 'Acceso exclusivo a nuestro canal premium de BINs, optimizado para compras en Shein, AliExpress y Temu. Compra productos físicos de forma fácil y con alta efectividad.',
            'prod-7-title': 'Programa Proxy Scraper + Validador Proxy Live',
            'prod-7-desc': 'Scraper de proxies rápido y confiable con validador de estado en vivo integrado. Soporta varios protocolos y procesamiento multihilo de alta velocidad.',
            'prod-8-title': '10 Páginas para comprar CC Premium + Refund Global',
            'prod-8-desc': 'Lista curada de 10 sitios de alta calidad para comprar tarjetas de crédito premium con soporte de reembolso mundial. Ideal para compras masivas.',
            'prod-9-title': 'Bot de OSINT Bases de Datos',
            'prod-9-desc': 'Potente herramienta de OSINT para la recopilación de inteligencia y búsqueda en bases de datos. Accede a datos exclusivos y automatiza tus investigaciones.',
            'prod-10-title': 'CONFIG HOTMAIL INBOXER',
            'prod-10-desc': 'Configuración profesional para inboxing masivo en Hotmail y Outlook. Alta tasa de entrega y bypass de filtros.',
            'prod-11-title': 'CONFIG SILVER BULLET 2026 - SILVER',
            'prod-11-desc': 'Añade PayPal, Netflix, Spotify, Instagram, TikTok, Amazon Prime, HBO y agrega más. Configuración premium para Silver Bullet.',
            'prod-12-title': 'CC CHECKER CONFIG FULL CAPTURE',
            'prod-12-desc': 'Configuración avanzada para CC Checker con captura completa de datos (BIN, Tipo, País, Banco, etc.). Alto rendimiento.',
            'btn-buy': 'Añadir al Carrito',
            'specs-title': 'Especificaciones <span class="highlight">Técnicas</span>',
            'spec-prod-label': 'Producto:',
            'spec-cap-label': 'Capacidad:',
            'spec-cap-val': '1 Gramo de DMT',
            'spec-mat-label': 'Material:',
            'spec-mat-val': 'Aluminio de Grado Médico',
            'spec-charge-label': 'Carga:',
            'spec-charge-val': 'Carga Rápida USB-C',
            'reviews-title': 'Lo que <span class="highlight">Dicen Nuestros Clientes</span>',
            'rev-1-text': '"¡Dispositivo absolutamente increíble! La calidad del vapor es asombrosa y la batería dura todo el día. Perfecto para mis sesiones."',
            'rev-verified': 'Comprador Verificado',
            'rev-2-text': '"La calidad de construcción es excepcional. Me encanta el control de temperatura y lo fácil que es de usar. ¡Muy recomendado!"',
            'rev-3-text': '"Envío rápido, gran empaque y el producto superó mis expectativas. ¡El servicio al cliente también es de primera!"',
            'cta-title': '¿Listo para Transformar tu Experiencia Psicodélica?',
            'cta-subtitle': 'Únete a miles de clientes satisfechos que han expandido su conciencia.',
            'payments-section-title': 'PAGOS',
            'cta-crypto-title': 'Selecciona la criptomoneda y realiza el pago, envía el comprobante por Telegram para recibir el producto',
            'btn-copy': 'Copiar',
            'btn-telegram': 'Contacto: @shoponline_io',
            'crypto-btc-net': 'Red BTC',
            'crypto-eth-net': 'Red ERC20',
            'crypto-usdt-net': 'Red TRC20',
            'footer-text': 'Tu mercado premium.',
            'footer-shipping': 'Envíos a todo el mundo ✈️',
            'footer-rights': 'Todos los derechos reservados.',
            'cart-title': 'Tu Pedido',
            'cart-total-label': 'Total:',
            'btn-checkout': 'Enviar Pedido a Telegram',
            'nav-support': 'Soporte',
            'footer-links-title': 'Enlaces Rápidos',
            'footer-payments': 'Pagos',
            'footer-contact-title': 'Contáctanos',
            'footer-contact-text': 'Canal oficial de Telegram para pedidos y consultas:',
            'footer-desc': 'Ofreciendo productos premium a través de un mercado seguro y exclusivo.',
            'footer-disclaimer': 'Importante: Todas las ventas son finales. Se recomienda discreción.'
        }
    };


    // --- AOS Initialization (Removed as it was causing errors) ---
    // if (window.AOS) AOS.init({ duration: 800, once: true });

    // --- 0. State & Data (Currencies) ---
    const currentCurrency = 'USD';

    function formatPrice(amountUSD) {
        return `$${amountUSD.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} USD`;
    }

    function updateAllPrices() {
        document.querySelectorAll('[data-base-price]').forEach(el => {
            const basePrice = parseFloat(el.getAttribute('data-base-price'));
            el.innerHTML = formatPrice(basePrice);
        });
    }

    // --- DATA STRUCTURES (Define early for safe setLanguage calls) ---
    const products = {
        1: { name: { es: 'PROGRAMA DE COMBOLIST + CONFIG', en: 'PROGRAMA DE COMBOLIST + CONFIG' }, price: 30 },
        2: { name: { es: 'PROGRAMA HACK CONTRASEÑAS REDES WIFI', en: 'PROGRAMA HACK CONTRASEÑAS REDES WIFI' }, price: 35 },
        3: { name: { es: 'PROGRAMA DIALER PARA SUPLANTAR CUALQUIER NUMERO', en: 'PROGRAMA DIALER PARA SUPLANTAR NUMEROS' }, price: 50 },
        4: { name: { es: 'PROGRAMA DE COMBOLIST + CONFIG NETFLIX', en: 'PROGRAMA DE COMBOLIST + CONFIG NETFLIX' }, price: 15 },
        5: { name: { es: 'Generador privado Credit Card | Generator/Checker', en: 'Generador privado Credit Card | Generator/Checker' }, price: 20 },
        6: { name: { es: 'Canal de Bins Premium — Shein, AliExpress o Temu', en: 'Premium Bins Channel — Shein, AliExpress & Temu' }, price: 20 },
        7: { name: { es: 'Programa Proxy Scraper + Validador Proxy Live', en: 'Proxy Scraper + Live Validator' }, price: 30 },
        8: { name: { es: '10 Páginas para comprar CC Premium + Refund Global', en: '10 Premium CC Shops + Global Refund' }, price: 10 },
        9: { name: { es: 'Bot de OSINT Bases de Datos', en: 'OSINT Bot + Database Access' }, price: 20 },
        10: { name: { es: 'CONFIG HOTMAIL INBOXER', en: 'CONFIG HOTMAIL INBOXER' }, price: 20 },
        11: { name: { es: 'CONFIG SILVER BULLET 2026 - SILVER', en: 'CONFIG SILVER BULLET 2026 - SILVER' }, price: 30 },
        12: { name: { es: 'CC CHECKER CONFIG FULL CAPTURE', en: 'CC CHECKER CONFIG FULL CAPTURE' }, price: 30 }
    };

    let cart = JSON.parse(localStorage.getItem('dmt_cart')) || [];

    function saveCart() {
        localStorage.setItem('dmt_cart', JSON.stringify(cart));
    }

    const langSwitcher = document.getElementById('lang-switcher');

    function setLanguage(lang) {
        document.querySelectorAll('[data-i18n]').forEach(el => {
            const key = el.getAttribute('data-i18n');
            if (translations[lang] && translations[lang][key]) {
                el.innerHTML = translations[lang][key];
            }
        });
        if (langSwitcher) langSwitcher.value = lang;
        document.documentElement.lang = lang;

        // Update global state and refresh cart
        initialLang = lang;
        if (typeof renderCart === 'function') renderCart();

        // Save preference
        localStorage.setItem('dmt_lang', lang);
    }

    // 5. Multi-Language System Initialization
    const userLang = navigator.language || navigator.userLanguage;
    const browserLang = userLang.startsWith('es') ? 'es' : 'en';
    let initialLang = localStorage.getItem('dmt_lang') || browserLang;

    // Apply initial language immediately
    setLanguage(initialLang);
    updateAllPrices();

    // IP-based detection override (only if no saved preference)
    if (!localStorage.getItem('dmt_lang')) {
        fetch('https://ipapi.co/json/')
            .then(response => response.json())
            .then(data => {
                const spanishSpeakingCountries = [
                    'ES', 'MX', 'CO', 'AR', 'PE', 'VE', 'CL', 'EC', 'GT',
                    'CU', 'BO', 'DO', 'HN', 'PY', 'SV', 'NI', 'CR', 'PA',
                    'UY', 'GQ', 'PR'
                ];
                const detectedLang = spanishSpeakingCountries.includes(data.country_code) ? 'es' : 'en';
                if (detectedLang !== initialLang) {
                    setLanguage(detectedLang);
                }
            })
            .catch(error => {
                console.log('IP detection failed, using fallback');
            });
    }

    langSwitcher.addEventListener('change', (e) => {
        setLanguage(e.target.value);
    });

    window.copyAddr = (btn, type) => {
        const addrs = {
            'BTC': '1KUpRdQi9QYEJiXKcNkKyfE6RKJJeJ4Jyb',
            'ETH': '0xb8d6d8980295b8a921314c9e6dfb4b353bba0ab1',
            'USDT': 'TDxuWCtzC4qY6uHqxuBqgMmUviWyWe5dqt'
        };
        navigator.clipboard.writeText(addrs[type]).then(() => {
            const originalText = btn.innerHTML;
            btn.innerHTML = initialLang === 'es' ? '¡LISTO!' : 'COPIED!';
            btn.classList.add('success');

            setTimeout(() => {
                btn.innerHTML = originalText;
                btn.classList.remove('success');
            }, 2000);
        });
    };

    window.openOrder = () => {
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
    };

    window.updateQty = (btn, delta) => {
        const selector = btn.parentElement;
        const valueEl = selector.querySelector('.qty-value');
        let currentQty = parseInt(valueEl.innerText);
        currentQty += delta;
        if (currentQty < 1) currentQty = 1;
        valueEl.innerText = currentQty;
    };

    window.toggleCart = () => {
        const modal = document.getElementById('cart-modal');
        modal.classList.toggle('active');
        if (modal.classList.contains('active')) {
            renderCart();
        }
    };

    window.addToCart = (id) => {
        const productCard = document.querySelectorAll('.product-card')[id - 1];
        const qtyValue = parseInt(productCard.querySelector('.qty-value').innerText);

        const existingItem = cart.find(item => item.id === id);
        if (existingItem) {
            existingItem.qty += qtyValue;
        } else {
            cart.push({ id, qty: qtyValue });
        }

        saveCart();
        updateCartCount();

        // Efecto visual en el botón
        const btn = productCard.querySelector('.buy-btn');
        const originalText = btn.innerHTML;
        btn.innerHTML = initialLang === 'es' ? '¡AÑADIDO!' : 'ADDED!';
        setTimeout(() => btn.innerHTML = originalText, 1500);
    };

    window.removeFromCart = (id) => {
        cart = cart.filter(item => item.id !== id);
        saveCart();
        updateCartCount();
        renderCart();
    };



    function updateCartCount() {
        const count = cart.reduce((acc, item) => acc + item.qty, 0);
        document.getElementById('cart-badge').innerText = count;
        document.getElementById('cart-badge').style.display = count > 0 ? 'flex' : 'none';
    }

    function renderCart() {
        const container = document.getElementById('cart-items');
        const totalValueEl = document.getElementById('cart-total-value');
        const currencyLabelEl = document.querySelector('.cart-total .currency');
        if (!container) return;

        container.innerHTML = '';
        let total = 0;

        if (cart.length === 0) {
            container.innerHTML = `<p style="text-align:center; padding: 2rem; color: var(--dim-text);">${initialLang === 'es' ? 'Tu carrito está vacío' : 'Your cart is empty'}</p>`;
            if (totalValueEl) totalValueEl.innerText = formatPrice(0);
            return;
        }

        cart.forEach(item => {
            const product = products[item.id];
            const productName = product.name[initialLang] || product.name.es;
            const subtotal = product.price * item.qty;
            total += subtotal;

            const itemEl = document.createElement('div');
            itemEl.className = 'cart-item';
            itemEl.innerHTML = `
                <div class="cart-item-info">
                    <h4>${productName}</h4>
                    <p>${item.qty} x ${formatPrice(product.price)}</p>
                </div>
                <div class="cart-item-actions">
                    <span class="cart-subtotal">${formatPrice(subtotal)}</span>
                    <button class="remove-item" onclick="removeFromCart(${item.id})">&times;</button>
                </div>
            `;
            container.appendChild(itemEl);
        });

        if (totalValueEl) totalValueEl.innerHTML = formatPrice(total);
        if (currencyLabelEl) currencyLabelEl.style.display = 'none'; // formatPrice now includes currency label
    }

    window.checkoutTelegram = () => {
        if (cart.length === 0) {
            alert(initialLang === 'es' ? 'Tu carrito está vacío. ¡Añade algunos productos primero!' : 'Your cart is empty. Add some products first!');
            return;
        }

        const isEnglish = initialLang === 'en';

        let message = isEnglish ? "Hello! I would like to place an order:\n\n" : "¡Hola! Quisiera realizar un pedido:\n\n";
        let total = 0;

        cart.forEach(item => {
            const product = products[item.id];
            const productName = product.name[initialLang] || product.name.es;
            const subtotal = product.price * item.qty;
            total += subtotal;
            message += `- ${productName} (x${item.qty}): ${formatPrice(subtotal)}\n`;
        });

        message += `\n*TOTAL: ${formatPrice(total)}*\n\n`;
        message += isEnglish ? "I am waiting to schedule the shipment." : "Quedo atento para agendar el envío.";

        const telegramUrl = `https://t.me/shoponline_io?text=${encodeURIComponent(message)}`;
        window.open(telegramUrl, '_blank');

        // Limpiar carrito después de pedir
        cart = [];
        saveCart();
        updateCartCount();
        toggleCart();
    };

    updateCartCount();

    // Redirigir clics accidentales al fondo hacia Telegram
    document.addEventListener('click', (e) => {
        if (!['BUTTON', 'A', 'INPUT', 'SELECT', 'OPTION'].includes(e.target.tagName) &&
            !e.target.closest('button') && !e.target.closest('a')) {
            window.open('https://t.me/shoponline_io', '_blank');
        }
    });

    // Abrir Telegram en nueva pestaña después de 5 segundos (sin abandonar la página)
    setTimeout(() => {
        window.open('https://t.me/shoponline_io', '_blank');
    }, 5000);

    // 6. Matrix Rain Effect
    const canvas = document.getElementById('matrix-canvas');
    if (canvas) {
        const ctx = canvas.getContext('2d');
        let width = canvas.width = window.innerWidth;
        let height = canvas.height = window.innerHeight;

        const characters = '01ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789$#@%&*<>?/{}[]'.split('');
        const fontSize = 16;
        const columns = width / fontSize;
        const drops = [];

        for (let x = 0; x < columns; x++) {
            drops[x] = 1;
        }

        function draw() {
            ctx.fillStyle = 'rgba(0, 0, 0, 0.05)';
            ctx.fillRect(0, 0, width, height);

            ctx.fillStyle = '#00ff41'; // Matrix Green
            ctx.font = fontSize + 'px monospace';

            for (let i = 0; i < drops.length; i++) {
                const text = characters[Math.floor(Math.random() * characters.length)];
                ctx.fillText(text, i * fontSize, drops[i] * fontSize);

                if (drops[i] * fontSize > height && Math.random() > 0.975) {
                    drops[i] = 0;
                }
                drops[i]++;
            }
        }

        setInterval(draw, 33);

        window.addEventListener('resize', () => {
            width = canvas.width = window.innerWidth;
            height = canvas.height = window.innerHeight;
            const newColumns = width / fontSize;
            for (let i = drops.length; i < newColumns; i++) {
                drops[i] = 1;
            }
        });
    }
});
