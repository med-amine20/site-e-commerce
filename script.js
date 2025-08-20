// ========================
// Gestion des produits
// ========================

let products = JSON.parse(localStorage.getItem("products")) || [
  { id: 1, name: "T-shirt", price: 20, image: "https://via.placeholder.com/150" },
  { id: 2, name: "Chaussures", price: 50, image: "https://via.placeholder.com/150" },
  { id: 3, name: "Casquette", price: 15, image: "https://via.placeholder.com/150" }
];

localStorage.setItem("products", JSON.stringify(products));

let cart = JSON.parse(localStorage.getItem("cart")) || [];

// Affichage des produits sur la page index.html
function displayProducts() {
  const productList = document.getElementById("product-list");
  if(!productList) return;

  productList.innerHTML = "";
  products.forEach(product => {
    const div = document.createElement("div");
    div.className = "product";
    div.innerHTML = `
      <img src="${product.image}" alt="${product.name}" width="150">
      <h3>${product.name}</h3>
      <p>Prix : ${product.price} DNT</p>
      <button onclick="addToCart(${product.id})">Ajouter au panier</button>
    `;
    productList.appendChild(div);
  });
}

// Ajouter au panier
function addToCart(id) {
  const product = products.find(p => p.id === id);
  const cartItem = cart.find(p => p.id === id);

  if(cartItem) {
    cartItem.quantity += 1;
  } else {
    cart.push({...product, quantity: 1});
  }

  localStorage.setItem("cart", JSON.stringify(cart));
  updateCartCount();
  alert(`${product.name} ajouté au panier !`);
}

// Mettre à jour compteur panier
function updateCartCount() {
  const cartCount = document.getElementById("cart-count");
  if(!cartCount) return;

  const total = cart.reduce((sum, item) => sum + item.quantity, 0);
  cartCount.textContent = total;
}

// ========================
// Gestion du panier
// ========================

function displayCart() {
  const cartTable = document.querySelector("#cart-table tbody");
  const cartTotal = document.getElementById("cart-total");
  if(!cartTable || !cartTotal) return;

  cartTable.innerHTML = "";
  let total = 0;
  cart.forEach(item => {
    const row = document.createElement("tr");
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    row.innerHTML = `
      <td>${item.name}<br><img src="${item.image}" alt="${item.name}" width="60"></td>
      <td>${item.price} €</td>
      <td><input type="number" min="1" value="${item.quantity}" onchange="updateQuantity(${item.id}, this.value)"></td>
      <td>${itemTotal} €</td>
      <td><button class="delete" onclick="removeFromCart(${item.id})">Supprimer</button></td>
    `;
    cartTable.appendChild(row);
  });
  cartTotal.textContent = `Total : ${total} €`;
  updateCartCount();
}

function removeFromCart(id) {
  cart = cart.filter(item => item.id !== id);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

function updateQuantity(id, qty) {
  const item = cart.find(p => p.id === id);
  if(!item) return;
  item.quantity = parseInt(qty);
  localStorage.setItem("cart", JSON.stringify(cart));
  displayCart();
}

// ========================
// Gestion du checkout
// ========================

function displayCheckout() {
  const checkoutTable = document.querySelector("#checkout-table tbody");
  const checkoutTotal = document.getElementById("checkout-total");
  if(!checkoutTable || !checkoutTotal) return;

  checkoutTable.innerHTML = "";
  let total = 0;
  cart.forEach(item => {
    const row = document.createElement("tr");
    const itemTotal = item.price * item.quantity;
    total += itemTotal;
    row.innerHTML = `
      <td>${item.name}</td>
      <td>${item.price} €</td>
      <td>${item.quantity}</td>
      <td>${itemTotal} €</td>
    `;
    checkoutTable.appendChild(row);
  });
  checkoutTotal.textContent = `Total : ${total} €`;
}

function checkout(formId) {
  const form = document.getElementById(formId);
  if(!form) return;

  form.addEventListener("submit", function(e){
    e.preventDefault();
    if(cart.length === 0){
      alert("Votre panier est vide !");
      return;
    }

    const name = form.querySelector("#name").value;
    const email = form.querySelector("#email").value;
    const address = form.querySelector("#address").value;

    alert(`Merci ${name} !\nVotre commande a été validée.\nTotal : ${cart.reduce((sum, item) => sum + item.price*item.quantity,0)} €\nAdresse : ${address}`);
    
    cart = [];
    localStorage.setItem("cart", JSON.stringify(cart));
    displayCheckout();
  });
}

// ========================
// Gestion utilisateurs
// ========================

function signup(formId, messageId) {
  const form = document.getElementById(formId);
  const messageDiv = document.getElementById(messageId);
  if(!form || !messageDiv) return;

  form.addEventListener("submit", function(e){
    e.preventDefault();
    const username = form.querySelector("#username").value.trim();
    const email = form.querySelector("#email").value.trim();
    const password = form.querySelector("#password").value.trim();

    if(password.length < 6){
      messageDiv.textContent = "Le mot de passe doit contenir au moins 6 caractères.";
      messageDiv.className = "error";
      return;
    }

    const users = JSON.parse(localStorage.getItem("users") || "[]");
    if(users.some(u => u.email === email)){
      messageDiv.textContent = "Cet email est déjà utilisé.";
      messageDiv.className = "error";
      return;
    }

    users.push({username,email,password});
    localStorage.setItem("users", JSON.stringify(users));

    messageDiv.textContent = "Compte créé avec succès ! Redirection...";
    messageDiv.className = "success";

    setTimeout(()=>{ window.location.href="login.html"; }, 1500);
  });
}

function login(formId, messageId) {
  const form = document.getElementById(formId);
  const messageDiv = document.getElementById(messageId);
  if(!form || !messageDiv) return;

  form.addEventListener("submit", function(e){
    e.preventDefault();
    const email = form.querySelector("#email").value.trim();
    const password = form.querySelector("#password").value.trim();
    const users = JSON.parse(localStorage.getItem("users") || "[]");
    const user = users.find(u => u.email===email && u.password===password);

    if(user){
      localStorage.setItem("currentUser", JSON.stringify(user));
      if(user.email==="admin@site.com"){
        messageDiv.textContent = `Bienvenue Admin ${user.username} !`;
        messageDiv.className = "success";
        setTimeout(()=>{ window.location.href="admin.html"; },1500);
      } else {
        messageDiv.textContent = `Bienvenue ${user.username} !`;
        messageDiv.className = "success";
        setTimeout(()=>{ window.location.href="index.html"; },1500);
      }
    } else {
      messageDiv.textContent = "Email ou mot de passe incorrect !";
      messageDiv.className = "error";
    }
  });
}

// ========================
// Initialisation globale
// ========================

document.addEventListener("DOMContentLoaded", function(){
  displayProducts();
  updateCartCount();
  displayCart();
  displayCheckout();
});


const searchBar = document.getElementById("search-bar");

function displayProducts(filter="") {
  const products = JSON.parse(localStorage.getItem("products") || "[]");
  const productList = document.getElementById("product-list");
  productList.innerHTML = "";

  const filtered = products.filter(p => p.name.toLowerCase().includes(filter.toLowerCase()));

  filtered.forEach(p => {
    const div = document.createElement("div");
    div.className = "product";
    div.innerHTML = `<img src="${p.image}" alt="${p.name}">
                     <h3>${p.name}</h3>
                     <p>${p.price} €</p>
                     <button onclick="addToCart(${p.id})">Ajouter au Panier</button>`;
    productList.appendChild(div);
  });
}

// Au chargement
displayProducts();

// Filtrage au moment de la saisie
searchBar.addEventListener("input", (e) => {
  displayProducts(e.target.value);
});
