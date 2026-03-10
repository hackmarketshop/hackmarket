"""
HACK MARKET Telegram Bot
=======================
Bot de ventas automatizado para @shoponline_io
Permite a los clientes ver productos, agregar al carrito y hacer pedidos.

SETUP:
1. Habla con @BotFather en Telegram y crea un bot con /newbot
2. Copia el TOKEN que te da y pégalo en BOT_TOKEN abajo
3. Pon tu CHAT_ID de Telegram en OWNER_CHAT_ID (para recibir notificaciones de pedidos)
   - Para obtener tu chat_id envía un mensaje a @userinfobot
4. Instala dependencias: pip install python-telegram-bot
5. Ejecuta: python bot.py
"""

import logging
from telegram import Update, InlineKeyboardButton, InlineKeyboardMarkup
from telegram.ext import (
    Application, CommandHandler, CallbackQueryHandler,
    MessageHandler, filters, ContextTypes, ConversationHandler
)

# ============================================================
# CONFIGURACIÓN - CAMBIA ESTOS VALORES
# ============================================================
BOT_TOKEN = "8069567255:AAFm0HnXawmCkEdKkg3w8-MlEzCr5A-1KOg"  # Token de @BotFather
OWNER_CHAT_ID = "7292275424"          # Tu chat_id para recibir pedidos
# ============================================================

logging.basicConfig(
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s',
    level=logging.INFO
)
logger = logging.getLogger(__name__)

# ============================================================
# CATÁLOGO DE PRODUCTOS
# ============================================================
PRODUCTS = {
    1:  {"name": "🗂️ COMBOLIST + CONFIG",               "price": 30,  "desc": "Software profesional para generar y gestionar combolists de alta calidad. Rápido, seguro y eficiente."},
    2:  {"name": "📶 HACK WIFI (Contraseñas)",            "price": 35,  "desc": "Herramientas avanzadas para auditoría de seguridad inalámbrica y recuperación de redes."},
    3:  {"name": "📞 DIALER (Suplantación de Número)",    "price": 50,  "desc": "Solución VoIP profesional para suplantación de identidad de llamadas y acceso a redes globales."},
    4:  {"name": "🎬 COMBOLIST + CONFIG NETFLIX",           "price": 15,  "desc": "Config profesional para crear cuentas premium de Netflix usando BINs específicos. Rápido, confiable y actualizado."},
    5:  {"name": "💳 CC GENERATOR / CHECKER",             "price": 20,  "desc": "Software privado de generación y verificación de tarjetas de crédito con BINs específicos."},
    6:  {"name": "💎 BINS PREMIUM — SHEIN / ALIEXPRESS / TEMU",  "price": 20,  "desc": "Acceso exclusivo a canal premium de BINs para compras en Shein, AliExpress y Temu. Compra productos físicos de forma fácil y con alta efectividad."},
    7:  {"name": "🌐 PROXY SCRAPER + VALIDADOR LIVE",     "price": 30,  "desc": "Scraper de proxies rápido con validador en vivo. Soporta múltiples protocolos."},
    8:  {"name": "🛒 10 PÁGINAS CC PREMIUM + REFUND",     "price": 10,  "desc": "Lista curada de 10 tiendas premium para comprar CC con soporte de reembolso mundial."},
    9:  {"name": "🔍 BOT OSINT BASES DE DATOS",           "price": 20,  "desc": "Potente herramienta OSINT para inteligencia y búsqueda en bases de datos exclusivas."},
    10: {"name": "📧 CONFIG HOTMAIL INBOXER",             "price": 20,  "desc": "Configuración profesional para inboxing masivo en Hotmail/Outlook. Alta tasa de entrega y bypass de filtros."},
    11: {"name": "🎯 CONFIG SILVER BULLET 2026 - SILVER", "price": 30,  "desc": "Incluye PayPal, Netflix, Spotify, Instagram, TikTok, Amazon Prime, HBO y más. Configuración premium."},
    12: {"name": "⚡ CC CHECKER CONFIG FULL CAPTURE",    "price": 30,  "desc": "Configuración avanzada con captura completa de datos (BIN, Tipo, País, Banco, etc.)."},
}

CRYPTO_WALLETS = {
    "Bitcoin (BTC)":    "1KUpRdQi9QYEJiXKcNkKyfE6RKJJeJ4Jyb",
    "Ethereum (ETH)":   "0xb8d6d8980295b8a921314c9e6dfb4b353bba0ab1",
    "USDT (TRC20)":     "TDxuWCtzC4qY6uHqxuBqgMmUviWyWe5dqt",
}

# ============================================================
# ESTADOS DEL CARRITO (almacenado por user_id)
# ============================================================
user_carts = {}   # { user_id: { product_id: qty } }
user_data_ext = {}  # { user_id: { "name": str, "contact": str } }

def get_cart(user_id):
    return user_carts.get(user_id, {})

def get_cart_total(user_id):
    cart = get_cart(user_id)
    return sum(PRODUCTS[pid]["price"] * qty for pid, qty in cart.items())

def get_cart_text(user_id):
    cart = get_cart(user_id)
    if not cart:
        return "🛒 Tu carrito está vacío."
    lines = ["🛒 *Tu Pedido:*\n"]
    total = 0
    for pid, qty in cart.items():
        p = PRODUCTS[pid]
        subtotal = p["price"] * qty
        total += subtotal
        lines.append(f"• {p['name']}\n  {qty} x ${p['price']} = *${subtotal} USD*")
    lines.append(f"\n💵 *TOTAL: ${total} USD*")
    return "\n".join(lines)

# ============================================================
# KEYBOARDS (menús inline)
# ============================================================
def main_menu_keyboard():
    return InlineKeyboardMarkup([
        [InlineKeyboardButton("🛍️ Ver Productos",     callback_data="show_products")],
        [InlineKeyboardButton("🛒 Ver Carrito",        callback_data="view_cart")],
        [InlineKeyboardButton("💰 Métodos de Pago",   callback_data="payment_methods")],
        [InlineKeyboardButton("❓ Cómo Funciona",     callback_data="how_it_works")],
        [InlineKeyboardButton("👤 Contactar Vendedor", url="https://t.me/shoponline_io")],
    ])

def products_keyboard(page=0):
    """Keybard paginada de productos (5 por página)."""
    items_per_page = 5
    product_ids = list(PRODUCTS.keys())
    start = page * items_per_page
    end = start + items_per_page
    page_items = product_ids[start:end]

    buttons = []
    for pid in page_items:
        p = PRODUCTS[pid]
        buttons.append([InlineKeyboardButton(
            f"{p['name']} — ${p['price']} USD",
            callback_data=f"product_{pid}"
        )])

    nav = []
    if page > 0:
        nav.append(InlineKeyboardButton("⬅️ Anterior", callback_data=f"products_page_{page-1}"))
    if end < len(product_ids):
        nav.append(InlineKeyboardButton("Siguiente ➡️", callback_data=f"products_page_{page+1}"))
    if nav:
        buttons.append(nav)

    buttons.append([InlineKeyboardButton("🏠 Menú Principal", callback_data="main_menu")])
    return InlineKeyboardMarkup(buttons)

def product_detail_keyboard(pid, qty=1):
    return InlineKeyboardMarkup([
        [
            InlineKeyboardButton("➖", callback_data=f"qty_down_{pid}"),
            InlineKeyboardButton(f"  {qty}  ", callback_data=f"qty_show_{pid}"),
            InlineKeyboardButton("➕", callback_data=f"qty_up_{pid}"),
        ],
        [InlineKeyboardButton(f"🛒 Agregar al Carrito", callback_data=f"add_cart_{pid}_{qty}")],
        [InlineKeyboardButton("⬅️ Volver a Productos", callback_data="show_products")],
        [InlineKeyboardButton("🏠 Menú Principal",     callback_data="main_menu")],
    ])

def cart_keyboard(has_items=True):
    buttons = []
    if has_items:
        buttons.append([InlineKeyboardButton("💳 Hacer Pedido / Checkout",  callback_data="checkout")])
        buttons.append([InlineKeyboardButton("🗑️ Vaciar Carrito",          callback_data="clear_cart")])
    buttons.append([InlineKeyboardButton("🛍️ Seguir Comprando",           callback_data="show_products")])
    buttons.append([InlineKeyboardButton("🏠 Menú Principal",             callback_data="main_menu")])
    return InlineKeyboardMarkup(buttons)

def payment_keyboard():
    buttons = []
    for crypto_name in CRYPTO_WALLETS:
        buttons.append([InlineKeyboardButton(
            f"📋 Copiar {crypto_name}",
            callback_data=f"pay_{crypto_name}"
        )])
    buttons.append([InlineKeyboardButton("🏠 Menú Principal", callback_data="main_menu")])
    return InlineKeyboardMarkup(buttons)

def checkout_keyboard():
    return InlineKeyboardMarkup([
        [InlineKeyboardButton("💰 Ver Métodos de Pago",     callback_data="payment_methods")],
        [InlineKeyboardButton("✅ Confirmar y Enviar Pedido", callback_data="confirm_order")],
        [InlineKeyboardButton("⬅️ Volver al Carrito",        callback_data="view_cart")],
    ])

def back_to_main():
    return InlineKeyboardMarkup([[InlineKeyboardButton("🏠 Menú Principal", callback_data="main_menu")]])

# ============================================================
# HANDLERS PRINCIPALES
# ============================================================
async def start(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user = update.effective_user
    # Inicializar carrito si no existe
    if user.id not in user_carts:
        user_carts[user.id] = {}

    welcome_text = (
        f"👁️ *Bienvenido a HACK MARKET, {user.first_name}!*\n\n"
        "🌐 El mercado premium más exclusivo.\n"
        "Aquí puedes explorar todos nuestros productos y realizar tu pedido de forma rápida y segura.\n\n"
        "💚 Todos los pagos son en *criptomonedas* (BTC, ETH, USDT)\n"
        "📦 La entrega se realiza de forma *digital e inmediata* tras confirmar el pago\n\n"
        "¿Qué deseas hacer?"
    )

    if update.message:
        await update.message.reply_text(welcome_text, parse_mode="Markdown", reply_markup=main_menu_keyboard())
    else:
        await update.callback_query.edit_message_text(welcome_text, parse_mode="Markdown", reply_markup=main_menu_keyboard())


async def button_handler(update: Update, context: ContextTypes.DEFAULT_TYPE):
    query = update.callback_query
    await query.answer()
    data = query.data
    user_id = query.from_user.id

    # Inicializar carrito si no existe
    if user_id not in user_carts:
        user_carts[user_id] = {}

    # ---------- MAIN MENU ----------
    if data == "main_menu":
        await start(update, context)

    # ---------- SHOW PRODUCTS ----------
    elif data.startswith("show_products") or data.startswith("products_page_"):
        page = 0
        if data.startswith("products_page_"):
            page = int(data.split("_")[-1])

        total_pages = -(-len(PRODUCTS) // 5)  # ceil division
        text = (
            f"🛍️ *CATÁLOGO DE PRODUCTOS*\n"
            f"Página {page + 1} de {total_pages}\n\n"
            "Selecciona un producto para ver los detalles y agregarlo al carrito:"
        )
        await query.edit_message_text(text, parse_mode="Markdown", reply_markup=products_keyboard(page))

    # ---------- PRODUCT DETAIL ----------
    elif data.startswith("product_"):
        pid = int(data.split("_")[1])
        p = PRODUCTS[pid]
        # Guardar cantidad temporal en context
        context.user_data[f"qty_{pid}"] = context.user_data.get(f"qty_{pid}", 1)
        qty = context.user_data[f"qty_{pid}"]

        text = (
            f"*{p['name']}*\n\n"
            f"📝 {p['desc']}\n\n"
            f"💵 Precio: *${p['price']} USD* por unidad\n\n"
            f"Selecciona la cantidad y agrega al carrito:"
        )
        await query.edit_message_text(text, parse_mode="Markdown", reply_markup=product_detail_keyboard(pid, qty))

    # ---------- QUANTITY CONTROLS ----------
    elif data.startswith("qty_up_"):
        pid = int(data.split("_")[2])
        current = context.user_data.get(f"qty_{pid}", 1)
        context.user_data[f"qty_{pid}"] = min(current + 1, 10)
        qty = context.user_data[f"qty_{pid}"]
        p = PRODUCTS[pid]
        text = (
            f"*{p['name']}*\n\n"
            f"📝 {p['desc']}\n\n"
            f"💵 Precio: *${p['price']} USD* por unidad\n"
            f"💰 Subtotal: *${p['price'] * qty} USD*\n\n"
            "Selecciona la cantidad y agrega al carrito:"
        )
        await query.edit_message_text(text, parse_mode="Markdown", reply_markup=product_detail_keyboard(pid, qty))

    elif data.startswith("qty_down_"):
        pid = int(data.split("_")[2])
        current = context.user_data.get(f"qty_{pid}", 1)
        context.user_data[f"qty_{pid}"] = max(current - 1, 1)
        qty = context.user_data[f"qty_{pid}"]
        p = PRODUCTS[pid]
        text = (
            f"*{p['name']}*\n\n"
            f"📝 {p['desc']}\n\n"
            f"💵 Precio: *${p['price']} USD* por unidad\n"
            f"💰 Subtotal: *${p['price'] * qty} USD*\n\n"
            "Selecciona la cantidad y agrega al carrito:"
        )
        await query.edit_message_text(text, parse_mode="Markdown", reply_markup=product_detail_keyboard(pid, qty))

    # ---------- ADD TO CART ----------
    elif data.startswith("add_cart_"):
        parts = data.split("_")
        pid = int(parts[2])
        qty = int(parts[3])
        p = PRODUCTS[pid]

        if pid in user_carts[user_id]:
            user_carts[user_id][pid] += qty
        else:
            user_carts[user_id][pid] = qty

        # Resetear cantidad temporal
        context.user_data[f"qty_{pid}"] = 1

        total_items = sum(user_carts[user_id].values())
        text = (
            f"✅ *¡Agregado al carrito!*\n\n"
            f"• {p['name']} x{qty}\n"
            f"• Subtotal: ${p['price'] * qty} USD\n\n"
            f"🛒 Tienes *{total_items} item(s)* en tu carrito.\n"
            f"💵 Total actual: *${get_cart_total(user_id)} USD*"
        )
        await query.edit_message_text(
            text, parse_mode="Markdown",
            reply_markup=InlineKeyboardMarkup([
                [InlineKeyboardButton("🛒 Ver Carrito",        callback_data="view_cart")],
                [InlineKeyboardButton("🛍️ Seguir Comprando",  callback_data="show_products")],
                [InlineKeyboardButton("🏠 Menú Principal",    callback_data="main_menu")],
            ])
        )

    # ---------- VIEW CART ----------
    elif data == "view_cart":
        cart = get_cart(user_id)
        cart_text = get_cart_text(user_id)
        has_items = len(cart) > 0
        await query.edit_message_text(cart_text, parse_mode="Markdown", reply_markup=cart_keyboard(has_items))

    # ---------- CLEAR CART ----------
    elif data == "clear_cart":
        user_carts[user_id] = {}
        await query.edit_message_text(
            "🗑️ *Carrito vaciado.*\n\nPuedes seguir explorando nuestros productos.",
            parse_mode="Markdown",
            reply_markup=cart_keyboard(False)
        )

    # ---------- CHECKOUT ----------
    elif data == "checkout":
        cart = get_cart(user_id)
        if not cart:
            await query.edit_message_text(
                "⚠️ Tu carrito está vacío. Agrega productos antes de hacer el pedido.",
                reply_markup=cart_keyboard(False)
            )
            return

        cart_text = get_cart_text(user_id)
        total = get_cart_total(user_id)
        text = (
            f"📋 *RESUMEN DE TU PEDIDO*\n\n"
            f"{cart_text}\n\n"
            f"━━━━━━━━━━━━━━━━━━\n"
            f"📌 *Pasos para completar tu pedido:*\n"
            f"1️⃣ Anota el total: *${total} USD*\n"
            f"2️⃣ Elige tu criptomoneda preferida\n"
            f"3️⃣ Envía el pago a la wallet correspondiente\n"
            f"4️⃣ Confirma el pedido y enviaremos tu comprobante\n\n"
            f"📞 Un agente te contactará para coordinar la entrega."
        )
        await query.edit_message_text(text, parse_mode="Markdown", reply_markup=checkout_keyboard())

    # ---------- CONFIRM ORDER ----------
    elif data == "confirm_order":
        cart = get_cart(user_id)
        if not cart:
            await query.edit_message_text("⚠️ Tu carrito está vacío.", reply_markup=back_to_main())
            return

        user = query.from_user
        cart_text = get_cart_text(user_id)
        total = get_cart_total(user_id)

        # Notificar al dueño
        owner_message = (
            f"🔔 *NUEVO PEDIDO RECIBIDO*\n\n"
            f"👤 Cliente: {user.full_name}\n"
            f"🆔 Username: @{user.username or 'Sin username'}\n"
            f"🔑 Chat ID: `{user_id}`\n\n"
            f"{cart_text}\n\n"
            f"💵 *TOTAL: ${total} USD*\n\n"
            f"📩 Responde al cliente: [Abrir chat](tg://user?id={user_id})"
        )

        try:
            await context.bot.send_message(
                chat_id=OWNER_CHAT_ID,
                text=owner_message,
                parse_mode="Markdown"
            )
        except Exception as e:
            logger.error(f"Error al notificar al dueño: {e}")

        # Confirmar al cliente
        client_message = (
            f"✅ *¡Pedido Confirmado!*\n\n"
            f"{cart_text}\n\n"
            f"📌 *Próximos pasos:*\n"
            f"• Realiza el pago en criptomonedas\n"
            f"• Un agente de *@shoponline_io* te contactará\n"
            f"• La entrega es *digital e inmediata* tras verificar el pago\n\n"
            f"¿Necesitas las wallets de pago?"
        )
        await query.edit_message_text(
            client_message,
            parse_mode="Markdown",
            reply_markup=InlineKeyboardMarkup([
                [InlineKeyboardButton("💰 Ver Wallets de Pago",     callback_data="payment_methods")],
                [InlineKeyboardButton("👤 Contactar @shoponline_io", url="https://t.me/shoponline_io")],
                [InlineKeyboardButton("🏠 Nuevo Pedido",            callback_data="main_menu")],
            ])
        )
        # Limpiar carrito
        user_carts[user_id] = {}

    # ---------- PAYMENT METHODS ----------
    elif data == "payment_methods":
        text = (
            "💰 *MÉTODOS DE PAGO*\n\n"
            "Aceptamos las siguientes criptomonedas:\n\n"
            "🟠 *Bitcoin (BTC)*\n"
            f"`1KUpRdQi9QYEJiXKcNkKyfE6RKJJeJ4Jyb`\n\n"
            "🔵 *Ethereum (ETH)* — Red ERC20\n"
            f"`0xb8d6d8980295b8a921314c9e6dfb4b353bba0ab1`\n\n"
            "🟢 *USDT* — Red TRC20\n"
            f"`TDxuWCtzC4qY6uHqxuBqgMmUviWyWe5dqt`\n\n"
            "📌 _Copia la wallet, envía el pago exacto y contáctanos con el comprobante._"
        )
        await query.edit_message_text(
            text, parse_mode="Markdown",
            reply_markup=InlineKeyboardMarkup([
                [InlineKeyboardButton("✅ Ya pagué — Hacer Pedido",   callback_data="checkout")],
                [InlineKeyboardButton("👤 Enviar comprobante",        url="https://t.me/shoponline_io")],
                [InlineKeyboardButton("🏠 Menú Principal",           callback_data="main_menu")],
            ])
        )

    # ---------- HOW IT WORKS ----------
    elif data == "how_it_works":
        text = (
            "❓ *¿CÓMO FUNCIONA?*\n\n"
            "1️⃣ *Explora el catálogo* y selecciona los productos que necesitas.\n\n"
            "2️⃣ *Agrega al carrito* con la cantidad que desees.\n\n"
            "3️⃣ *Revisa tu carrito* y confirma el pedido.\n\n"
            "4️⃣ *Realiza el pago* en BTC, ETH o USDT a la wallet correspondiente.\n\n"
            "5️⃣ *Envía el comprobante* a @shoponline_io junto con tu pedido.\n\n"
            "6️⃣ *Recibe tu producto* de forma digital en minutos.\n\n"
            "━━━━━━━━━━━━━━━━━━\n"
            "🔒 Todos los productos son 100% digitales.\n"
            "⚡ Entrega inmediata tras verificación del pago.\n"
            "💬 Soporte disponible en @shoponline_io"
        )
        await query.edit_message_text(text, parse_mode="Markdown", reply_markup=back_to_main())


# ============================================================
# COMANDOS DE TEXTO
# ============================================================
async def menu_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await start(update, context)

async def catalog_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    text = "🛍️ *CATÁLOGO DE PRODUCTOS*\n\nSelecciona un producto:"
    await update.message.reply_text(text, parse_mode="Markdown", reply_markup=products_keyboard(0))

async def cart_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    user_id = update.effective_user.id
    if user_id not in user_carts:
        user_carts[user_id] = {}
    cart = get_cart(user_id)
    cart_text = get_cart_text(user_id)
    has_items = len(cart) > 0
    await update.message.reply_text(cart_text, parse_mode="Markdown", reply_markup=cart_keyboard(has_items))

async def pay_command(update: Update, context: ContextTypes.DEFAULT_TYPE):
    text = (
        "💰 *MÉTODOS DE PAGO*\n\n"
        "🟠 *Bitcoin (BTC)*\n`1KUpRdQi9QYEJiXKcNkKyfE6RKJJeJ4Jyb`\n\n"
        "🔵 *Ethereum (ETH)* — ERC20\n`0xb8d6d8980295b8a921314c9e6dfb4b353bba0ab1`\n\n"
        "🟢 *USDT* — TRC20\n`TDxuWCtzC4qY6uHqxuBqgMmUviWyWe5dqt`"
    )
    await update.message.reply_text(text, parse_mode="Markdown", reply_markup=back_to_main())

async def unknown_message(update: Update, context: ContextTypes.DEFAULT_TYPE):
    await update.message.reply_text(
        "👋 ¡Hola! Usa el menú para explorar los productos.\nEscribe /start para comenzar.",
        reply_markup=main_menu_keyboard()
    )

# ============================================================
# MAIN
# ============================================================
import asyncio

async def main():
    if BOT_TOKEN == "TU_TOKEN_AQUI":
        print("[ERROR] No has configurado BOT_TOKEN.")
        print("   1. Habla con @BotFather en Telegram")
        print("   2. Crea un bot con /newbot")
        print("   3. Copia el token y reemplaza 'TU_TOKEN_AQUI' en este archivo")
        return

    if OWNER_CHAT_ID == "TU_CHAT_ID_AQUI":
        print("[AVISO] No has configurado OWNER_CHAT_ID.")
        print("   No recibiras notificaciones de pedidos.")
        print("   Envia un mensaje a @userinfobot para obtener tu chat_id")

    app = Application.builder().token(BOT_TOKEN).build()

    # Comandos
    app.add_handler(CommandHandler("start",    start))
    app.add_handler(CommandHandler("menu",     menu_command))
    app.add_handler(CommandHandler("catalogo", catalog_command))
    app.add_handler(CommandHandler("carrito",  cart_command))
    app.add_handler(CommandHandler("pagar",    pay_command))

    # Botones inline
    app.add_handler(CallbackQueryHandler(button_handler))

    # Mensajes desconocidos
    app.add_handler(MessageHandler(filters.TEXT & ~filters.COMMAND, unknown_message))

    print("[OK] HACK MARKET Bot iniciado correctamente.")
    print("   Busca tu bot en Telegram y escribe /start")
    print("   Presiona Ctrl+C para detener el bot.")

    async with app:
        await app.start()
        await app.updater.start_polling(allowed_updates=Update.ALL_TYPES)
        # Mantener el bot corriendo hasta Ctrl+C
        await asyncio.Event().wait()


if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\n[STOP] Bot detenido por el usuario.")

