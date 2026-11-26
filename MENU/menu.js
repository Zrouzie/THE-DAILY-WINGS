let cart = JSON.parse(localStorage.getItem("cart")) || [];
let items = document.querySelectorAll('input[name="item"]');
let flavors = document.querySelectorAll('input[name="flavor"]');
let flavorLimit = 0;

function updateSubtotal() {
    let selectedItem=
    document.querySelector('input[name="item"]:checked');

    let subtotal=0;
    if(selectedItem) {
        subtotal=Number(selectedItem.dataset.price);
        }
    
    document.getElementById("subtotal").textContent=subtotal;
}

for (let i=0; i<items.length; i++) {
    items[i].addEventListener("change", function() {
        flavorLimit=Number(items[i].dataset.flavors);
        for (let j=0; j<flavors.length; j++) {
            flavors[j].checked=false;
        }
        if (flavorLimit===flavors.length) {
            for (let j=0; j<flavors.length; j++) {
                flavors[j].checked=true;
            }
        }

        updateFlavorOptions();
        updateSubtotal();
    })
};

function updateFlavorOptions() {
    let selectedFlavors=document.querySelectorAll('input[name="flavor"]:checked');
    let selectedCount=selectedFlavors.length;
    let instruction=document.getElementById("flavorInstruction");
    let selectedItem=document.querySelector('input[name="item"]:checked');
    
    if (!selectedItem) {
        instruction.textContent="Select a product first.";
    } else if (flavorLimit===0) {
        instruction.textContent="No flavor needed."
    } else {
        instruction.textContent= selectedCount +"/"+flavorLimit+"flavors selected";
    }

    for (let i=0; i<flavors.length; i++) {
        if (flavorLimit===0) {
            flavors[i].disabled=true;
        } else if (flavorLimit===flavors.length) {
            flavors[i].disabled=true;
        } else if (selectedCount>=flavorLimit && !flavors[i].checked) {
            flavors[i].disabled=true;
        } else {
            flavors[i].disabled=false
        }
    }
}

for (let i=0; i<flavors.length;i++) {
    flavors[i].addEventListener("change", function() {
        updateFlavorOptions();
    });
}

document.getElementById("orderForm").addEventListener("submit", function(event) {
    event.preventDefault();

    let selectedItem = document.querySelector('input[name="item"]:checked');
    let selectedFlavors = document.querySelectorAll('input[name="flavor"]:checked');
    let qty = 1;

    // Check if product is selected
    if (!selectedItem) {
        Swal.fire({
            icon: "warning",
            title: "Incomplete Order!",
            text: "Please select a product first.",
            confirmButtonText: "Okay!",
            confirmButtonColor: "#092132",
            background: "#ffffff",
            color: "#092132"
        });
        return;
    }

    // Check if correct number of flavors is selected
    if (selectedFlavors.length !== flavorLimit) {
        Swal.fire({
            icon: "warning",
            title: "Incomplete Flavors!",
            text: "Please select exactly " + flavorLimit + " flavor(s)!",
            confirmButtonText: "Got it!",
            confirmButtonColor: "#092132",
            background: "#ffffff",
            color: "#092132"
        });
        return;
    }

    // Store selected flavors
    let chosenFlavors = [];

    for (let i = 0; i < selectedFlavors.length; i++) {
        chosenFlavors.push(selectedFlavors[i].value);
    }

    // Create product object
    let product = {
        name: selectedItem.value,
        price: Number(selectedItem.dataset.price),
        quantity: qty,
        flavors: chosenFlavors
    };

    cart.push(product);

    saveCart();
    displayCart();
    updateSubtotal();

    // Success alert
    Swal.fire({
        icon: "success",
        title: "Added to Cart!",
        text: "Your order has been successfully added.",
        confirmButtonText: "Continue Shopping",
        confirmButtonColor: "#092132",
        background: "#ffffff",
        color: "#092132"
    });
});

function saveCart() {
    localStorage.setItem("cart", JSON.stringify(cart));
}

function displayCart() {
    let orderItems = document.getElementById("orderItems");
    let grandTotal = 0;
    let totalItems = 0;
    orderItems.innerHTML = "";

    for (let i = 0; i < cart.length; i++) {
        let product = cart[i];
        let subtotal = product.price * product.quantity;grandTotal += subtotal;totalItems += product.quantity;
        let flavorText = product.flavors.join(", ");

        if (flavorText === "") {
            flavorText = "None";
        }

        let row = document.createElement("div");
        let details = document.createElement("p");

        details.textContent =
            product.name + " - ₱" + subtotal;

        let flavorDetails = document.createElement("p");
        flavorDetails.textContent = "Flavors: " + flavorText;
        row.appendChild(details);
        row.appendChild(flavorDetails);


        let minus = document.createElement("button");
        minus.type = "button";
        minus.textContent = "-";
        minus.className="quantity-btn"
        minus.addEventListener("click", function() {
            changeQuantity(i, -1);
        });

        let quantity= document.createElement("span");
        quantity.textContent=product.quantity;
        quantity.className="quantity-value";

        let plus = document.createElement("button");
        plus.type = "button";
        plus.textContent = "+";
        plus.className="quantity-btn"
        plus.addEventListener("click", function() {
            changeQuantity(i, 1);
        });


        let remove = document.createElement("button");
        remove.type = "button";
        remove.textContent = "Remove";
        remove.className="remove-btn";
        remove.addEventListener("click", function() {
            removeOrder(i);
        });


        row.appendChild(minus);
        row.appendChild(quantity);
        row.appendChild(plus);
        row.appendChild(remove);
        row.appendChild(document.createElement("hr"));
        orderItems.appendChild(row);
    }

    if (cart.length === 0) {
        orderItems.textContent = "No orders added yet.";
    }

    document.getElementById("grandTotal").textContent = grandTotal;
    document.getElementById("orderCount").textContent = totalItems;
}

function changeQuantity(index, amount) {
    cart[index].quantity += amount;

    if (cart[index].quantity <= 0) {
        cart.splice(index, 1);
    }

    saveCart();
    displayCart();
}

function removeOrder(index) {
    cart.splice(index, 1);
    saveCart();
    displayCart();
}

document.getElementById("confirmOrder").addEventListener("click", function() {
    if (cart.length === 0) {
    Swal.fire({
        icon: "warning",
        title: "Your Cart is Empty!",
        text: "Please add an order before proceeding to checkout.",
        confirmButtonText: "Okay!",
        confirmButtonColor: "#092132",
        background: "#ffffff",
        color: "#092132"
    });
    return;
}

    localStorage.setItem("checkoutCart", JSON.stringify(cart));

    cart = [];
    saveCart();
    displayCart();

    window.location.href = "CHECKOUT/Checkout.html";
});

let initialItem =
    document.querySelector('input[name="item"]:checked');

if (initialItem) {
    initialItem.dispatchEvent(new Event("change"));
} else {
    updateFlavorOptions();
    updateSubtotal();
}
displayCart ()