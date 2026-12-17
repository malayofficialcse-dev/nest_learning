const button = document.querySelector("#pay-button");
const result = document.querySelector("#result");

if (window.location.protocol === "file:") {
  button.disabled = true;
  showResult("For checkout, start the server with `npm run dev` in razorpay-test, then open http://localhost:5000.", true);
}

function showResult(message, isError = false) {
  result.textContent = message;
  result.hidden = false;
  result.classList.toggle("error", isError);
}

button.addEventListener("click", async () => {
  if (window.location.protocol === "file:") return;
  button.disabled = true;
  button.querySelector("span").textContent = "Creating secure order…";
  result.hidden = true;

  try {
    const response = await fetch("/api/payments/create-order", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items: [{ productId: "studio-headphones", quantity: 1 }] }),
    });
    const payload = await response.json();
    if (!response.ok || !payload.success) throw new Error(payload.message || "Could not create order");
    if (!window.Razorpay) throw new Error("Razorpay Checkout did not load. Check your connection and retry.");

    const order = payload.data;
    const checkout = new Razorpay({
      key: order.key,
      amount: order.amount,
      currency: order.currency,
      name: "Checkout Lab",
      description: "Studio headphones · learning demo",
      order_id: order.razorpayOrderId,
      prefill: { name: "Razorpay Demo", email: "demo@razorpay.test" },
      theme: { color: "#23694e" },
      handler: async (payment) => {
        showResult("Payment received. Verifying the signature with your server…");
        try {
          const verifyResponse = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(payment),
          });
          const verified = await verifyResponse.json();
          if (!verifyResponse.ok || !verified.success) throw new Error(verified.message || "Verification failed");
          showResult(`Payment verified ✓  Order ${verified.orderId} is ${verified.status.toLowerCase()}.`);
        } catch (error) {
          showResult(`${error.message}. Check the webhook or server log if payment completed.`, true);
        }
      },
      modal: { ondismiss: () => showResult("Checkout closed. No payment was confirmed.", true) },
    });
    checkout.on("payment.failed", (event) => showResult(event.error.description || "Payment failed. Try again.", true));
    checkout.open();
  } catch (error) {
    showResult(error.message, true);
  } finally {
    button.disabled = false;
    button.querySelector("span").textContent = "Continue to payment";
  }
});
