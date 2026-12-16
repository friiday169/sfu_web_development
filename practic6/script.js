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

const fullnameInput = $('fullname');
const phoneInput = $('phone');
const emailInput = $('email');
const addressInput = $('address');
const agreeInput = $('agree');

const form = $('orderForm');
const msg = $('formMessage');

const resultSection = $('result');
const resultBody = $('resultBody');
const newOrderBtn = $('newOrderBtn');

let cart = []; // { id, category, model, size, qty, price }

/* ================= УТИЛИТЫ ВАЛИДАЦИИ ================= */
function setError(el, message) {
    el.classList.add('invalid');
    // ищем/создаём <small class="error-msg"> после поля
    let err = el.parentElement.querySelector('.error-msg');
    if (!err) {
        err = document.createElement('small');
        err.className = 'error-msg';
        el.parentElement.appendChild(err);
    }
    err.textContent = message;
}

function clearError(el) {
    el.classList.remove('invalid');
    const err = el.parentElement.querySelector('.error-msg');
    if (err) err.textContent = '';
}

function clearAllErrors() {
    document.querySelectorAll('.invalid').forEach(el => el.classList.remove('invalid'));
    document.querySelectorAll('.error-msg').forEach(el => el.textContent = '');
}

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

fillSelect(categorySel,
    Object.keys(CATALOG).map(c => ({ value: c, label: c })),
    '— выберите категорию —');

fillSelect(citySel,
    DELIVERY_CITIES.map(c => ({ value: c, label: c })),
    '— выберите город —');
cityHint.textContent =
    'Доставка возможна только в города: ' + DELIVERY_CITIES.join(', ') + '.';

/* ================= КАСКАД товара ================= */
categorySel.addEventListener('change', () => {
    clearError(categorySel);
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
    clearError(modelSel);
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
    clearError(sizeSel);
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
phoneInput.addEventListener('input', () => {
    clearError(phoneInput);
    let d = phoneInput.value.replace(/\D/g, '').slice(0, 11);
    if (d.startsWith('8')) d = '7' + d.slice(1);
    let r = '+7';
    if (d.length > 1) r += ' (' + d.slice(1, 4);
    if (d.length >= 5) r += ') ' + d.slice(4, 7);
    if (d.length >= 8) r += '-' + d.slice(7, 9);
    if (d.length >= 10) r += '-' + d.slice(9, 11);
    phoneInput.value = r;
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
    clearError(dateInput);
    clearError(timeSel);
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

/* ================= СНЯТИЕ ОШИБОК ПРИ ВВОДЕ ================= */
[fullnameInput, addressInput, emailInput].forEach(el => {
    el.addEventListener('input', () => clearError(el));
});
citySel.addEventListener('change', () => clearError(citySel));
timeSel.addEventListener('change', () => clearError(timeSel));
agreeInput.addEventListener('change', () => clearError(agreeInput));

/* ================= ОБРАБОТКА ОТПРАВКИ ================= */
form.addEventListener('submit', (e) => {
    e.preventDefault();
    clearAllErrors();
    msg.className = 'message';
    msg.textContent = '';

    let firstInvalid = null;
    const markInvalid = (el, message) => {
        setError(el, message);
        if (!firstInvalid) firstInvalid = el;
    };

    // --- корзина ---
    if (cart.length === 0) {
        show('Сначала добавьте товар в корзину', 'error');
        addBtn.classList.add('invalid');
        return;
    } else {
        addBtn.classList.remove('invalid');
    }

    // --- город ---
    if (!citySel.value) {
        markInvalid(citySel, 'Выберите город доставки');
    } else if (!DELIVERY_CITIES.includes(citySel.value)) {
        markInvalid(citySel, 'Доставка в этот город недоступна');
    }

    // --- адрес ---
    const address = addressInput.value.trim();
    if (!address) {
        markInvalid(addressInput, 'Укажите адрес доставки');
    } else if (address.length < 5) {
        markInvalid(addressInput, 'Адрес слишком короткий (минимум 5 символов)');
    }

    // --- дата ---
    if (!dateInput.value) {
        markInvalid(dateInput, 'Выберите дату доставки');
    } else {
        const [y, m, d] = dateInput.value.split('-').map(Number);
        const chosen = new Date(y, m - 1, d);
        const now = new Date();
        const minDate = startOfDay(
            new Date(now.getTime() + MIN_LEAD_HRS * 60 * 60 * 1000)
        );
        if (chosen < minDate) {
            markInvalid(dateInput,
                `Минимум ${MIN_LEAD_HRS} ч. до доставки — выберите более позднюю дату`);
        }
    }

    // --- время ---
    if (!timeSel.value) {
        markInvalid(timeSel, 'Выберите время доставки');
    }

    // --- имя ---
    const fullname = fullnameInput.value.trim();
    if (!fullname) {
        markInvalid(fullnameInput, 'Введите имя и фамилию');
    } else if (!/^[А-Яа-яЁёA-Za-z\s-]{2,60}$/.test(fullname)) {
        markInvalid(fullnameInput,
            'Только буквы, пробел и дефис (2–60 символов)');
    } else if (fullname.replace(/\s/g, '').length < 2) {
        markInvalid(fullnameInput, 'Слишком короткое имя');
    }

    // --- телефон ---
    const phoneDigits = phoneInput.value.replace(/\D/g, '');
    if (!phoneInput.value.trim()) {
        markInvalid(phoneInput, 'Введите телефон');
    } else if (phoneDigits.length !== 11 || !phoneDigits.startsWith('7')) {
        markInvalid(phoneInput, 'Формат: +7 (XXX) XXX-XX-XX');
    }

    // --- e-mail ---
    const email = emailInput.value.trim();
    if (!email) {
        markInvalid(emailInput, 'Введите e-mail');
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email)) {
        markInvalid(emailInput, 'Некорректный e-mail (пример: name@mail.ru)');
    }

    // --- согласие ---
    if (!agreeInput.checked) {
        markInvalid(agreeInput, 'Подтвердите согласие с правилами');
    }

    // если есть ошибки — фокусируем первое проблемное поле и выходим
    if (firstInvalid) {
        show('Исправьте ошибки в форме', 'error');
        firstInvalid.focus();
        firstInvalid.scrollIntoView({ behavior: 'smooth', block: 'center' });
        return;
    }

    // ================= ВЫВОДИМ ДАННЫЕ =================
    const total = cart.reduce((s, i) => s + i.price * i.qty, 0);
    const paymentMap = { card: 'Картой онлайн', sbp: 'СБП', cash: 'При получении' };
    const payment = paymentMap[form.payment.value] || '—';
    const comment = $('comment').value.trim();

    const itemsHtml = cart.map(item => `
    <div class="result-line">
      <span>${item.model} (${item.category}) · ${item.size} · ${item.qty} шт. ×
        ${item.price.toLocaleString('ru-RU')} ₽</span>
      <strong>${(item.price * item.qty).toLocaleString('ru-RU')} ₽</strong>
    </div>
  `).join('');

    resultBody.innerHTML = `
    <div class="result-block">
      <h3>Товары</h3>
      ${itemsHtml}
      <div class="result-total">Итого: ${total.toLocaleString('ru-RU')} ₽</div>
    </div>
    <div class="result-block">
      <h3>Доставка</h3>
      <p><strong>Город:</strong> ${citySel.value}</p>
      <p><strong>Адрес:</strong> ${address}</p>
      <p><strong>Дата:</strong> ${dateInput.value}</p>
      <p><strong>Время:</strong> ${timeSel.value}</p>
    </div>
    <div class="result-block">
      <h3>Получатель</h3>
      <p><strong>Имя:</strong> ${fullname}</p>
      <p><strong>Телефон:</strong> ${phoneInput.value}</p>
      <p><strong>E-mail:</strong> ${email}</p>
    </div>
    <div class="result-block">
      <h3>Оплата</h3>
      <p><strong>Способ:</strong> ${payment}</p>
      ${comment ? `<p><strong>Комментарий:</strong> ${comment}</p>` : ''}
      <div class="result-total">К оплате: ${total.toLocaleString('ru-RU')} ₽</div>
    </div>
  `;

    resultSection.hidden = false;
    resultSection.scrollIntoView({ behavior: 'smooth', block: 'start' });

    // ================= ОЧИСТКА ФОРМЫ =================
    cart = [];
    renderCart();
    form.reset();
    clearAllErrors();

    // сброс каскада товаров
    modelSel.disabled = true;
    sizeSel.disabled = true;
    qtyInput.disabled = true;
    addBtn.disabled = true;
    unitPriceEl.textContent = '—';
    stockHint.textContent = '';
    fillSelect(modelSel, [], '— сначала выберите категорию —');
    fillSelect(sizeSel, [], '— сначала выберите модель —');

    // пересчёт даты/времени
    initDeliveryDateTime();
});

/* ================= НОВЫЙ ЗАКАЗ ================= */
newOrderBtn.addEventListener('click', () => {
    resultSection.hidden = true;
    resultBody.innerHTML = '';
    msg.className = 'message';
    msg.textContent = '';
    window.scrollTo({ top: 0, behavior: 'smooth' });
});

function show(text, type) {
    msg.textContent = text;
    msg.className = 'message ' + type;
    return false;
}

/* начальная отрисовка корзины */
renderCart();

/* ============================================================
   ЛР6 — Доработка формы заказа одежды (обработка ошибок)
   ------------------------------------------------------------
   Что добавлено:
   1. Проверка обязательных полей: корзина, город, адрес,
      дата, время, имя, телефон, e-mail, чекбокс согласия.
   2. Проверка корректности значений:
      - имя: только буквы/пробел/дефис, 2–60 символов;
      - телефон: 11 цифр, начинается с 7, маска +7 (XXX) XXX-XX-XX;
      - e-mail: регулярное выражение;
      - адрес: минимум 5 символов;
      - город: только из списка DELIVERY_CITIES (10 городов);
      - дата: не раньше чем через 8 ч от текущего момента;
      - время: слоты 08:00–20:00 по часу;
      - количество: в пределах остатка на складе.
   3. Отображение ошибок: класс .invalid на поле +
      <small class="error-msg"> с текстом; снятие ошибки при вводе;
      фокус и скролл к первому проблемному полю.
   4. Вывод данных: блок #result с карточками
      «Товары / Доставка / Получатель / Оплата» и итогом.
   5. Очистка формы: form.reset(), обнуление корзины,
      сброс каскада, пересчёт даты/времени, снятие ошибок.
   6. Адаптивность сохранена: label на десктопе,
      placeholder на мобильных (≤ 640px).
   ============================================================ */