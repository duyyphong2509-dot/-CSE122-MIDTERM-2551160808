const products = [
  { id: 1, name: "Laptop Pro 14", desc: "Hiệu năng mạnh mẽ, thiết kế mỏng nhẹ.", price: 16990000, img: "assets/images/item-01.jpg" },
  { id: 2, name: "Smartphone Pro", desc: "Camera 48 MP, màn hình sắc nét.", price: 21990000, img: "assets/images/item-02.jpg" },
  { id: 3, name: "Tai nghe Wireless", desc: "Âm thanh chất lượng, chống ồn tốt.", price: 2990000, img: "assets/images/item-03.jpg" }
];

let cart = [];

const catalogEl = document.querySelector("#catalog");
const cartBodyEl = document.querySelector("#cartBody");
const cartEmptyEl = document.querySelector("#cartEmpty");
const cartCountEl = document.querySelector("#cartCount");
const cartTotalEl = document.querySelector("#cartTotal");
const clearCartBtn = document.querySelector("#clearCart");
const formEl = document.querySelector("#contact");
const nameInput = document.querySelector("#fullName");
const statusEl = document.querySelector("#formStatus");

function formatVnd(value) {
  return Number(value).toLocaleString("vi-VN") + " đ";
}

function getCartTotal() {
  return cart.reduce((sum, item) => sum + item.price * item.qty, 0);
}

function getCartCount() {
  return cart.reduce((sum, item) => sum + item.qty, 0);
}

function addItem(product) {
  const existing = cart.find((item) => item.id === product.id);
  if (existing) {
    existing.qty += 1;
  } else {
    cart.push({ id: product.id, name: product.name, price: product.price, img: product.img, qty: 1 });
  }
  renderCart();
}

function updateQty(id, delta) {
  const item = cart.find((row) => row.id === id);
  if (!item) return;
  const next = item.qty + delta;
  if (next < 1) return;
  item.qty = next;
  renderCart();
}

function removeItem(id) {
  cart = cart.filter((row) => row.id !== id);
  renderCart();
}

function renderCatalog() {
  const cards = products.map((product) => {
    const col = document.createElement("div");
    col.className = "col";

    const card = document.createElement("div");
    card.className = "card h-100 shadow-sm border-0";

    const img = document.createElement("img");
    img.src = product.img;
    img.alt = product.name;
    img.className = "card-img-top p-3";

    const body = document.createElement("div");
    body.className = "card-body d-flex flex-column";

    const title = document.createElement("h3");
    title.className = "h5 card-title fw-bold";
    title.textContent = product.name;

    const desc = document.createElement("p");
    desc.className = "card-text text-secondary small";
    desc.textContent = product.desc;

    const price = document.createElement("p");
    price.className = "fw-bold text-brand mt-auto mb-3";
    price.textContent = formatVnd(product.price);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-brand w-100";
    btn.textContent = "Thêm vào giỏ";
    btn.addEventListener("click", () => addItem(product));

    body.append(title, desc, price, btn);
    card.append(img, body);
    col.append(card);
    return col;
  });

  catalogEl.replaceChildren(...cards);
}

function renderCart() {
  cartCountEl.textContent = getCartCount();
  cartTotalEl.textContent = formatVnd(getCartTotal());
  cartEmptyEl.classList.toggle("d-none", cart.length > 0);

  const rows = cart.map((item) => {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    const thumb = document.createElement("img");
    thumb.src = item.img;
    thumb.alt = item.name;
    thumb.className = "cart-thumb me-2";
    const nameText = document.createElement("span");
    nameText.textContent = item.name;
    tdName.append(thumb, nameText);

    const tdPrice = document.createElement("td");
    tdPrice.className = "text-end";
    tdPrice.textContent = formatVnd(item.price);

    const tdQty = document.createElement("td");
    tdQty.className = "text-center";

    const minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.className = "btn btn-sm btn-outline-secondary me-1";
    minusBtn.textContent = "−";
    minusBtn.disabled = item.qty <= 1;
    minusBtn.addEventListener("click", () => updateQty(item.id, -1));

    const qtyLabel = document.createElement("span");
    qtyLabel.textContent = item.qty;

    const plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.className = "btn btn-sm btn-outline-secondary ms-1";
    plusBtn.textContent = "+";
    plusBtn.addEventListener("click", () => updateQty(item.id, 1));

    tdQty.append(minusBtn, qtyLabel, plusBtn);

    const tdSub = document.createElement("td");
    tdSub.className = "text-end fw-semibold";
    tdSub.textContent = formatVnd(item.price * item.qty);

    const tdDel = document.createElement("td");
    tdDel.className = "text-end";
    const delBtn = document.createElement("button");
    delBtn.type = "button";
    delBtn.className = "btn btn-sm btn-outline-danger";
    delBtn.textContent = "Xóa";
    delBtn.addEventListener("click", () => removeItem(item.id));
    tdDel.append(delBtn);

    tr.append(tdName, tdPrice, tdQty, tdSub, tdDel);
    return tr;
  });

  cartBodyEl.replaceChildren(...rows);
}

clearCartBtn.addEventListener("click", () => {
  cart = [];
  renderCart();
});

formEl.addEventListener("submit", (event) => {
  event.preventDefault();
  formEl.classList.add("was-validated");

  const hasName = nameInput.value.trim().length > 0;
  nameInput.setCustomValidity(hasName ? "" : "invalid");

  if (!formEl.checkValidity()) {
    statusEl.textContent = "Kiểm tra lại họ tên, email và số điện thoại 10 chữ số.";
    statusEl.className = "small mt-2 text-danger";
    return;
  }

  if (cart.length === 0) {
    statusEl.textContent = "Giỏ hàng đang trống.";
    statusEl.className = "small mt-2 text-danger";
    return;
  }

  statusEl.textContent = `Đặt hàng thành công cho ${nameInput.value.trim()} (${formatVnd(getCartTotal())}).`;
  statusEl.className = "small mt-2 text-success";
  formEl.reset();
  formEl.classList.remove("was-validated");
});

renderCatalog();
renderCart();