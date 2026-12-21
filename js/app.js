// 1. Dữ liệu sản phẩm và DOM
const products = [
  { id: 1, name: "Laptop Pro 14", desc: "Hiệu năng mạnh mẽ, thiết kế mỏng nhẹ.", price: 16990000, img: "assets/images/item-01.jpg" },
  { id: 2, name: "Smartphone Pro", desc: "Camera 48 MP, màn hình sắc nét.", price: 21990000, img: "assets/images/item-02.jpg" },
  { id: 3, name: "Tai nghe Wireless", desc: "Âm thanh chất lượng, chống ồn tốt.", price: 2990000, img: "assets/images/item-03.jpg" }
];

let cart = [];

const catalogEl = document.getElementById("catalog");
const cartBodyEl = document.getElementById("cartBody");
const emptyCartEl = document.getElementById("emptyCart");
const cartCountEl = document.getElementById("cartCount");
const cartTotalEl = document.getElementById("cartTotal");
const clearCartBtn = document.getElementById("clearCart");
const orderForm = document.getElementById("orderForm");
const formStatusEl = document.getElementById("formStatus");

const money = (n) => n.toLocaleString("vi-VN") + " đ";

// 2. Render danh mục bằng createElement + textContent
function renderCatalog() {
  catalogEl.textContent = "";

  products.forEach((p) => {
    const col = document.createElement("div");
    col.className = "col";

    const card = document.createElement("div");
    card.className = "card product-card h-100";

    const img = document.createElement("img");
    img.src = p.img;
    img.alt = p.name;
    img.className = "card-img-top product-img";

    const body = document.createElement("div");
    body.className = "card-body d-flex flex-column";

    const title = document.createElement("h3");
    title.className = "h5 fw-bold card-title";
    title.textContent = p.name;

    const desc = document.createElement("p");
    desc.className = "card-text small text-muted flex-grow-1";
    desc.textContent = p.desc;

    const price = document.createElement("p");
    price.className = "price fs-5 mb-3";
    price.textContent = money(p.price);

    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "btn btn-brand text-white w-100 py-2 fw-semibold";
    btn.textContent = "+ Thêm vào giỏ";
    btn.addEventListener("click", () => addToCart(p.id));

    body.append(title, desc, price, btn);
    card.append(img, body);
    col.append(card);
    catalogEl.append(col);
  });
}

// 3. Giỏ hàng: thêm, tăng/giảm số lượng, xóa dòng, xóa giỏ, gộp reduce
function addToCart(id) {
  const found = cart.find((item) => item.id === id);
  if (found) {
    found.qty += 1;
  } else {
    const prod = products.find((p) => p.id === id);
    if (!prod) return;
    cart.push({ id: prod.id, name: prod.name, price: prod.price, img: prod.img, qty: 1 });
  }
  renderCart();
}

function updateQty(id, delta) {
  const found = cart.find((item) => item.id === id);
  if (!found) return;
  found.qty = Math.max(1, found.qty + delta);
  renderCart();
}

function removeItem(id) {
  cart = cart.filter((item) => item.id !== id);
  renderCart();
}

clearCartBtn.addEventListener("click", () => {
  cart = [];
  renderCart();
});

function renderCart() {
  cartBodyEl.textContent = "";
  emptyCartEl.style.display = cart.length === 0 ? "block" : "none";

  cart.forEach((item) => {
    const tr = document.createElement("tr");

    const tdName = document.createElement("td");
    tdName.className = "fw-semibold";
    const thumb = document.createElement("img");
    thumb.src = item.img;
    thumb.alt = item.name;
    thumb.className = "cart-thumb";
    const nameSpan = document.createElement("span");
    nameSpan.textContent = item.name;
    tdName.append(thumb, nameSpan);

    const tdPrice = document.createElement("td");
    tdPrice.className = "small text-muted";
    tdPrice.textContent = money(item.price);

    const tdQty = document.createElement("td");
    tdQty.className = "text-center";
    const group = document.createElement("div");
    group.className = "btn-group btn-group-sm";

    const btnMinus = document.createElement("button");
    btnMinus.type = "button";
    btnMinus.className = "btn btn-outline-secondary";
    btnMinus.textContent = "−";
    btnMinus.addEventListener("click", () => updateQty(item.id, -1));

    const qtySpan = document.createElement("span");
    qtySpan.className = "btn btn-light disabled";
    qtySpan.textContent = String(item.qty);

    const btnPlus = document.createElement("button");
    btnPlus.type = "button";
    btnPlus.className = "btn btn-outline-secondary";
    btnPlus.textContent = "+";
    btnPlus.addEventListener("click", () => updateQty(item.id, 1));

    group.append(btnMinus, qtySpan, btnPlus);
    tdQty.append(group);

    const tdSub = document.createElement("td");
    tdSub.className = "price small";
    tdSub.textContent = money(item.price * item.qty);

    const tdDel = document.createElement("td");
    tdDel.className = "text-end";
    const btnDel = document.createElement("button");
    btnDel.type = "button";
    btnDel.className = "btn btn-link text-danger btn-sm text-decoration-none p-0";
    btnDel.textContent = "Xóa";
    btnDel.addEventListener("click", () => removeItem(item.id));
    tdDel.append(btnDel);

    tr.append(tdName, tdPrice, tdQty, tdSub, tdDel);
    cartBodyEl.append(tr);
  });

  const total = cart.reduce(
    (acc, item) => ({
      qty: acc.qty + item.qty,
      money: acc.money + item.price * item.qty
    }),
    { qty: 0, money: 0 }
  );

  cartCountEl.textContent = String(total.qty);
  cartTotalEl.textContent = money(total.money);
}

// 4. Kiểm tra form đặt hàng
orderForm.addEventListener("submit", (e) => {
  e.preventDefault();

  const name = document.getElementById("contactName").value.trim();
  const emailInput = document.getElementById("contactEmail");
  const email = emailInput.value.trim();
  const phone = document.getElementById("contactPhone").value.trim();

  if (cart.length === 0) {
    setStatus("Giỏ hàng đang trống.", "text-danger");
    return;
  }
  if (!name) {
    setStatus("Vui lòng nhập họ và tên.", "text-danger");
    return;
  }
  if (!emailInput.checkValidity() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    setStatus("Email không hợp lệ.", "text-danger");
    return;
  }
  if (!/^\d{10}$/.test(phone)) {
    setStatus("Số điện thoại phải gồm đúng 10 chữ số.", "text-danger");
    return;
  }

  setStatus(`Đặt hàng thành công cho ${name}.`, "text-success");
  orderForm.reset();
});

function setStatus(msg, cls) {
  formStatusEl.textContent = msg;
  formStatusEl.className = `mt-3 mb-0 fw-semibold ${cls}`;
}

renderCatalog();
renderCart();