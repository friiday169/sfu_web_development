/* ================= КАТАЛОГ ================= */
const CATALOG = {
    "Верхняя одежда": {
        "Куртка зимняя": { price: 8990, sizes: { S: 3, M: 5, L: 2, XL: 1 } },
        "Пальто классическое": { price: 12490, sizes: { S: 2, M: 4, L: 3 } },
        "Плащ демисезонный": { price: 6790, sizes: { M: 6, L: 4, XL: 2 } }
    },
    "Футболки": {
        "Basic Cotton": { price: 1290, sizes: { XS: 10, S: 12, M: 15, L: 8, XL: 5 } },
        "Oversize Print": { price: 1790, sizes: { S: 7, M: 9, L: 6 } },
        "Sport Dry-Fit": { price: 1490, sizes: { S: 5, M: 5, L: 5, XL: 4 } }
    },
    "Джинсы": {
        "Slim Fit": { price: 4590, sizes: { "28": 4, "30": 6, "32": 5, "34": 3 } },
        "Regular Straight": { price: 4990, sizes: { "30": 5, "32": 7, "34": 4, "36": 2 } },
        "Mom Jeans": { price: 5290, sizes: { "26": 3, "28": 4, "30": 3 } }
    },
    "Платья": {
        "Платье-миди": { price: 5490, sizes: { XS: 3, S: 5, M: 4, L: 2 } },
        "Вечернее платье": { price: 9990, sizes: { XS: 2, S: 3, M: 2 } }
    }
};

/* ================= ГОРОДА ДОСТАВКИ ================= */
const DELIVERY_CITIES = [
    'Красноярск',
    'Новосибирск',
    'Кемерово',
    'Новокузнецк',
    'Абакан',
    'Ачинск',
    'Канск',
    'Минусинск',
    'Барнаул',
    'Томск'
];

/* ================= DOM ================= */
const $ = (id) => document.getElementById(id);

const categorySel = $('category');
const modelSel = $('model');
const sizeSel = $('size');
const qtyInput = $('quantity');
const stockHint = $('stockHint');
const unitPriceEl = $('unitPrice');
const addBtn = $('addBtn');

const cartEmpty = $('cartEmpty');
const cartWrap = $('cartWrap');
const cartList = $('cartList');
const cartTotalEl = $('cartTotal');
const payTotalEl = $('payTotal');

const citySel = $('city');
const cityHint = $('cityHint');
const dateInput = $('date');
const timeSel = $('time');
const dateHint = $('dateHint');
const timeHint = $('timeHint');

const form = $('orderForm');
const msg = $('formMessage');

let cart = []; // { id, category, model, size, qty, price }

/* ================= ЗАПОЛНЕНИЕ SELECT ================= */
function fillSelect(sel, items, placeholder) {
    sel.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = placeholder;
    sel.appendChild(ph);
    items.forEach(({ value, label }) => {
        const o = document.createElement('option');
        o.value = value;
        o.textContent = label;
        sel.appendChild(o);
    });
}

/* --- категории --- */
fillSelect(categorySel,
    Object.keys(CATALOG).map(c => ({ value: c, label: c })),
    '— выберите категорию —');

/* --- города --- */
fillSelect(citySel,
    DELIVERY_CITIES.map(c => ({ value: c, label: c })),
    '— выберите город —');
cityHint.textContent =
    'Доставка возможна только в города: ' + DELIVERY_CITIES.join(', ') + '.';

/* ================= КАСКАД товара ================= */
categorySel.addEventListener('change', () => {
    const cat = categorySel.value;
    modelSel.disabled = true;
    sizeSel.disabled = true;
    qtyInput.disabled = true;
    addBtn.disabled = true;
    unitPriceEl.textContent = '—';
    stockHint.textContent = '';

    if (!cat) {
        fillSelect(modelSel, [], '— сначала выберите категорию —');
        fillSelect(sizeSel, [], '— сначала выберите модель —');
        return;
    }
    const models = Object.keys(CATALOG[cat]);
    fillSelect(modelSel,
        models.map(m => ({ value: m, label: m })),
        '— выберите модель —');
    modelSel.disabled = false;
    fillSelect(sizeSel, [], '— сначала выберите модель —');
});

modelSel.addEventListener('change', () => {
    sizeSel.disabled = true;
    qtyInput.disabled = true;
    addBtn.disabled = true;
    unitPriceEl.textContent = '—';
    stockHint.textContent = '';

    const cat = categorySel.value;
    const model = modelSel.value;
    if (!model) {
        fillSelect(sizeSel, [], '— сначала выберите модель —');
        return;
    }
    const info = CATALOG[cat][model];
    unitPriceEl.textContent = info.price.toLocaleString('ru-RU') + ' ₽';

    const sizes = Object.keys(info.sizes).map(s => ({
        value: s,
        label: `${s} (в наличии ${info.sizes[s]} шт.)`
    }));
    fillSelect(sizeSel, sizes, '— выберите размер —');
    sizeSel.disabled = false;
});

sizeSel.addEventListener('change', () => {
    const cat = categorySel.value;
    const model = modelSel.value;
    const size = sizeSel.value;

    if (!size) {
        qtyInput.disabled = true;
        addBtn.disabled = true;
        stockHint.textContent = '';
        return;
    }
    const stock = CATALOG[cat][model].sizes[size];
    qtyInput.disabled = false;
    qtyInput.max = stock;
    qtyInput.value = 1;
    stockHint.textContent = `Доступно: ${stock} шт.`;
    addBtn.disabled = false;
});

/* ================= ДОБАВЛЕНИЕ В КОРЗИНУ ================= */
addBtn.addEventListener('click', () => {
    const cat = categorySel.value;
    const model = modelSel.value;
    const size = sizeSel.value;
    const qty = parseInt(qtyInput.value, 10);

    if (!cat || !model || !size) return;
    if (!qty || qty < 1) {
        alert('Укажите корректное количество');
        return;
    }

    const available = CATALOG[cat][model].sizes[size];

    const existing = cart.find(
        i => i.category === cat && i.model === model && i.size === size
    );
    const already = existing ? existing.qty : 0;

    if (qty + already > available) {
        alert(`На складе только ${available} шт. (в корзине уже ${already})`);
        return;
    }

    const price = CATALOG[cat][model].price;

    if (existing) {
        existing.qty += qty;
    } else {
        cart.push({
            id: Date.now() + Math.random(),
            category: cat, model, size, qty, price
        });
    }

    renderCart();

    sizeSel.value = '';
    qtyInput.value = 1;
    qtyInput.disabled = true;
    addBtn.disabled = true;
    stockHint.textContent = '';
});

/* ================= ОТРИСОВКА КОРЗИНЫ ================= */
function renderCart() {
    cartEmpty.hidden = cart.length > 0;
    cartWrap.hidden = cart.length === 0;

    cartList.innerHTML = '';
    let total = 0;

    cart.forEach(item => {
        const sum = item.price * item.qty;
        total += sum;

        const row = document.createElement('div');
        row.className = 'cart-row';
        row.innerHTML = `
      <div class="cell-model">
        <div class="model-name">${item.model}</div>
        <div class="model-meta">${item.category}</div>
      </div>
      <div class="cell-size"></div>
      <div class="cell-qty">${item.qty} шт.</div>
      <div class="cell-sum">${sum.toLocaleString('ru-RU')} ₽</div>
      <div class="cell-rm">
        <button type="button" class="remove-btn" title="Удалить">×</button>
      </div>
    `;
        // на мобильных в cell-size выводим размер + кол-во + цену
        row.querySelector('.cell-size').textContent =
            `${item.size} · ${item.qty} шт. · ${item.price.toLocaleString('ru-RU')} ₽/шт.`;

        row.querySelector('.remove-btn').addEventListener('click', () => {
            cart = cart.filter(i => i.id !== item.id);
            renderCart();
        });

        cartList.appendChild(row);
    });

    const fmt = total.toLocaleString('ru-RU') + ' ₽';
    cartTotalEl.textContent = fmt;
    payTotalEl.textContent = fmt;
}

/* ================= МАСКА ТЕЛЕФОНА ================= */
const phone = $('phone');
phone.addEventListener('input', () => {
    let d = phone.value.replace(/\D/g, '').slice(0, 11);
    if (d.startsWith('8')) d = '7' + d.slice(1);
    let r = '+7';
    if (d.length > 1) r += ' (' + d.slice(1, 4);
    if (d.length >= 5) r += ') ' + d.slice(4, 7);
    if (d.length >= 8) r += '-' + d.slice(7, 9);
    if (d.length >= 10) r += '-' + d.slice(9, 11);
    phone.value = r;
});

/* ================= ДАТА И ВРЕМЯ ДОСТАВКИ ================= */
const WORK_START = 8;  
const WORK_END = 20; 
const MIN_LEAD_HRS = 8;  

function startOfDay(d) {
    return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function toISODate(d) {
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    return `${y}-${m}-${day}`;
}

function buildSlotsForDate(dateObj, now) {
    const slots = [];
    const minStart = new Date(now.getTime() + MIN_LEAD_HRS * 60 * 60 * 1000);

    for (let h = WORK_START; h < WORK_END; h++) {
        const slotStart = new Date(
            dateObj.getFullYear(), dateObj.getMonth(), dateObj.getDate(),
            h, 0, 0, 0
        );
        if (slotStart.getTime() < minStart.getTime()) continue;

        const label =
            `${String(h).padStart(2, '0')}:00–${String(h + 1).padStart(2, '0')}:00`;
        slots.push({ start: slotStart, label });
    }
    return slots;
}

function initDeliveryDateTime() {
    const now = new Date();
    const today = startOfDay(now);
    const todaySlots = buildSlotsForDate(today, now);

    let minDate = today;
    if (todaySlots.length === 0) {
        minDate = new Date(today);
        minDate.setDate(minDate.getDate() + 1);
        dateHint.textContent =
            'Сегодня свободных слотов нет — доступна доставка с завтрашнего дня';
    } else {
        dateHint.textContent =
            `Рабочее время: ${WORK_START}:00–${WORK_END}:00, минимальный заказ — за ${MIN_LEAD_HRS} ч.`;
    }

    dateInput.min = toISODate(minDate);
    dateInput.value = '';

    timeSel.innerHTML = '';
    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = '— сначала выберите дату —';
    timeSel.appendChild(ph);
    timeSel.disabled = true;
    timeHint.textContent = '';
}

function refreshTimeSlots() {
    timeSel.innerHTML = '';
    timeHint.textContent = '';

    if (!dateInput.value) {
        const ph = document.createElement('option');
        ph.value = '';
        ph.textContent = '— сначала выберите дату —';
        timeSel.appendChild(ph);
        timeSel.disabled = true;
        return;
    }

    const [y, m, d] = dateInput.value.split('-').map(Number);
    const chosen = new Date(y, m - 1, d);

    const now = new Date();
    const minDate = startOfDay(
        new Date(now.getTime() + MIN_LEAD_HRS * 60 * 60 * 1000)
    );

    if (chosen < minDate) {
        dateInput.value = '';
        const ph = document.createElement('option');
        ph.value = '';
        ph.textContent = '— сначала выберите дату —';
        timeSel.appendChild(ph);
        timeSel.disabled = true;
        timeHint.textContent = `Слишком рано: минимум ${MIN_LEAD_HRS} ч. до доставки`;
        return;
    }

    const slots = buildSlotsForDate(chosen, now);

    if (slots.length === 0) {
        const ph = document.createElement('option');
        ph.value = '';
        ph.textContent = '— нет свободных слотов —';
        timeSel.appendChild(ph);
        timeSel.disabled = true;
        timeHint.textContent = 'На эту дату нет слотов. Выберите другую дату.';
        return;
    }

    const ph = document.createElement('option');
    ph.value = '';
    ph.textContent = '— выберите время —';
    timeSel.appendChild(ph);

    slots.forEach(s => {
        const o = document.createElement('option');
        o.value = s.label;
        o.textContent = s.label;
        timeSel.appendChild(o);
    });

    timeSel.disabled = false;
    timeHint.textContent =
        `Слотов доступно: ${slots.length}. Рабочее время ${WORK_START}:00–${WORK_END}:00.`;
}

dateInput.addEventListener('change', refreshTimeSlots);
initDeliveryDateTime();

/* ================= ОТПРАВКА ================= */
form.addEventListener('submit', (e) => {
    e.preventDefault();
    msg.className = 'message';

    if (cart.length === 0) return show('Сначала добавьте товар в корзину', 'error');

    const city = citySel.value;
    const address = $('address').value.trim();
    const date = dateInput.value;
    const timeVal = timeSel.value;
    const fullname = $('fullname').value.trim();
    const phoneVal = phone.value.trim();
    const email = $('email').value.trim();
    const agree = $('agree').checked;

    if (!city) return show('Выберите город доставки из списка', 'error');
    if (!DELIVERY_CITIES.includes(city))
        return show('Доставка в этот город недоступна', 'error');
    if (!address) return show('Укажите адрес', 'error');
    if (!date) return show('Выберите дату доставки', 'error');
    if (!timeVal) return show('Выберите время доставки', 'error');
    if (!fullname) return show('Введите имя и фамилию', 'error');
    if (phoneVal.replace(/\D/g, '').length !== 11)
        return show('Введите корректный телефон', 'error');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
        return show('Введите корректный e-mail', 'error');
    if (!agree) return show('Подтвердите согласие с правилами', 'error');

    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    show(
        `Заказ на сумму ${total.toLocaleString('ru-RU')} ₽ оформлен! ` +
        `Доставка в ${city}: ${date}, ${timeVal}. Спасибо 🎉`,
        'success'
    );

    // очистка формы
    cart = [];
    renderCart();
    form.reset();

    // восстановить каскад товаров
    modelSel.disabled = true;
    sizeSel.disabled = true;
    qtyInput.disabled = true;
    addBtn.disabled = true;
    unitPriceEl.textContent = '—';
    stockHint.textContent = '';
    fillSelect(modelSel, [], '— сначала выберите категорию —');
    fillSelect(sizeSel, [], '— сначала выберите модель —');

    // пересчитать дату/время относительно текущего момента
    initDeliveryDateTime();
});

function show(text, type) {
    msg.textContent = text;
    msg.className = 'message ' + type;
    return false;
}

/* начальная отрисовка корзины */
renderCart();