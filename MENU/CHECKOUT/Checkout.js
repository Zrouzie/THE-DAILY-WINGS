document.addEventListener("DOMContentLoaded", () => {
  const MESSENGER_USERNAME = "https://www.facebook.com/profile.php?id=61583331066350";

  let cart = JSON.parse(localStorage.getItem("checkoutCart")) || [];

  const form = document.getElementById("checkoutForm");
  const addressStack = document.getElementById("addressStack");
  const textarea = document.getElementById("orderMessageText");
  const statusBadge = document.getElementById("orderStatusBadge");
  const helperText = document.getElementById("orderHelperText");
  const actionButtons = document.getElementById("orderActionButtons");
  const copyBtn = document.getElementById("copyOrderBtn");
  const sendBtn = document.getElementById("sendOrderBtn");

  if (!form || !textarea) return;

  sendBtn.href = `https://www.facebook.com/profile.php?id=61583331066350`;

  function getValue(name) {
    const field = form.elements[name];
    return field ? field.value.trim() : "";
  }

  function getRadioValue(name) {
    return form.querySelector(`input[name="${name}"]:checked`)?.value || "";
  }

  function getRadioLabel(name) {
    const checked = form.querySelector(`input[name="${name}"]:checked`);
    if (!checked) return "";
    return checked.closest("label")?.querySelector("span")?.textContent?.trim() || checked.value;
  }

  function calculateTotal() {
    let total = 0;
    for (let i = 0; i < cart.length; i++) {
      total += cart[i].price * cart[i].quantity;
    }
    return total;
  }

  function getTotalText() {
    return "₱" + calculateTotal().toLocaleString();
  }

  function displayTotal() {
    document.getElementById("checkoutTotal").textContent = getTotalText();
  }

  // 1. Validate strictly 11 digits starting with 09
  function isValidMobile(value) {
    return /^09\d{9}$/.test(value);
  }

  function getOrderDetails() {
    let orderDetails = [];

    for (let i = 0; i < cart.length; i++) {
      let product = cart[i];
      let subtotal = product.price * product.quantity;
      let flavorText = product.flavors.join(", ");
      if (flavorText === "") {
        flavorText = "None";
      }
      orderDetails.push(
        (i + 1) + ". " +
        product.quantity + "x " +
        product.name
      );
      orderDetails.push("   Flavors: " + flavorText);
      orderDetails.push(
        "   Subtotal: ₱" + subtotal.toLocaleString()
      );
      orderDetails.push("");
    }
    if (cart.length === 0) {
      return "No orders added.";
    }
    return orderDetails.join("\n");
  }

  function updateOrderMessage() {
    const firstName = getValue("first_name");
    const lastName = getValue("last_name");
    const mobile = getValue("mobile_number");

    const province = getValue("province");
    const city = getValue("city");
    const barangay = getValue("barangay");
    const street = getValue("street");
    const postal = getValue("postal");

    const deliveryMode = getRadioValue("delivery_mode");
    const deliveryLabel = getRadioLabel("delivery_mode");
    const paymentLabel = getRadioLabel("payment_mode");
    const totalText = getTotalText();

    const isDelivery = deliveryMode === "delivery";

    if (addressStack) {
      addressStack.classList.toggle("is-pickup", !isDelivery);
    }

    const missing = [];
    if (!firstName) missing.push("First Name");
    if (!lastName) missing.push("Last Name");
    if (!mobile) {
    missing.push("Mobile Number");
    } else if (!isValidMobile(mobile)) {
    missing.push("Valid Mobile Number (09XXXXXXXXX)");
    } 
    if (cart.length === 0) {
      missing.push("At least one order");
    }
    if (!deliveryMode) {
      missing.push("Delivery Mode");
    }
    if (!getRadioValue("payment_mode")) {
      missing.push("Payment Method");
    }

    if (isDelivery) {
      if (!province) missing.push("Province/Region");
      if (!city) missing.push("City/Municipality");
      if (!barangay) missing.push("Barangay");
      if (!street) missing.push("Number/Street Name");
    }

    const isComplete = missing.length === 0;

    let addressLine = "Address: N/A (Pick Up)";
    if (isDelivery) {
      const addressParts = [street, barangay, city, province, postal].filter(Boolean);
      addressLine = `Address: ${addressParts.length ? addressParts.join(", ") : "[Not provided]"}`;
    }

    const fullName = [firstName, lastName].filter(Boolean).join(" ") || "[Not provided]";
    const messageLines = [
      "Hello The Daily Wings! Here is my order form:",
      "",
      "===== CONTACT DETAILS =====",
      `Name: ${fullName}`,
      `Mobile Number: ${mobile || "[Not provided]"}`,
      "",
      "===== ORDER DETAILS =====",
      getOrderDetails(),
      "",
      "===== DELIVERY DETAILS =====",
      `Delivery Mode: ${deliveryLabel || "[Not selected]"}`,
      addressLine,
      "",
      "===== PAYMENT DETAILS =====",
      `Payment Method: ${paymentLabel || "[Not selected]"}`,
      `Total Food Amount: ${totalText}`,
      isDelivery
        ? "Shipping Fee: To be confirmed"
        : "Shipping Fee: N/A (Pick Up)",
      "",
    ];

    textarea.value = messageLines.join("\n");

    actionButtons.hidden = !isComplete;

    if (isComplete) {
      statusBadge.textContent = "Complete";
      statusBadge.classList.add("is-complete");
      helperText.textContent =
        "Your order message is ready! Click Copy Message, then click Send Order Form to paste it in Messenger.";
    } else {
      statusBadge.textContent = "Incomplete";
      statusBadge.classList.remove("is-complete");
      helperText.textContent = `Missing required fields: ${missing.join(", ")}.`;
    }

    return { isComplete, missing };
  }

  async function copyMessageToClipboard() {
    try {
      await navigator.clipboard.writeText(textarea.value);
      return true;
    } catch {
      textarea.focus();
      textarea.select();
      const success = document.execCommand("copy");
      window.getSelection()?.removeAllRanges();
      return success;
    }
  }

  copyBtn.addEventListener("click", async () => {
    const copied = await copyMessageToClipboard();
    if (copied) {
      copyBtn.textContent = "Copied!";
      setTimeout(() => {
        copyBtn.textContent = "Copy Message";
      }, 1800);
    }
  });

  sendBtn.addEventListener("click", async () => {
    await copyMessageToClipboard();
  });

  form.addEventListener("submit", (e) => {
    e.preventDefault();
    const { isComplete, missing } = updateOrderMessage();

    if (!isComplete) {
      const firstEmpty = Array.from(form.querySelectorAll("input[type='text'], input[type='tel']")).find(
        (input) => !input.value.trim()
      );
      firstEmpty?.focus();
      helperText.textContent = `Please complete: ${missing.join(", ")}.`;
      return;
    }

    document.getElementById("orderMessagePanel")?.scrollIntoView({
      behavior: "smooth",
      block: "nearest"
    });
  });

  form.addEventListener("input", updateOrderMessage);
  form.addEventListener("change", updateOrderMessage);
  form.elements["mobile_number"]?.addEventListener("input", (e) => {
  e.target.value = e.target.value.replace(/\D/g, "").slice(0, 11);
});

  displayTotal();
  updateOrderMessage();
});