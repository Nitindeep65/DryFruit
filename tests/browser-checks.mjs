// Uses the running test site in the installed Chrome, as a shopper on a phone and as the admin.
import { createHmac } from "node:crypto";
import { chromium } from "playwright-core";
import { ADMIN, ALICE, RAZORPAY_SECRET, createReport } from "./helpers.mjs";

const PHONE = { width: 390, height: 844 };
const DESKTOP = { width: 1280, height: 850 };

export async function runBrowserChecks({ base, services }) {
  const report = createReport("browser");
  const { check } = report;
  const browser = await chromium.launch({ channel: "chrome", headless: true });

  /** Runs one visitor's steps in a clean browser. Errors on the page count as a failure. */
  async function visitor(name, viewport, steps, options) {
    const context = await browser.newContext({ viewport, ...options });
    context.setDefaultTimeout(12_000);
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (error) => errors.push(error.message.slice(0, 150)));
    try {
      await steps(page, context);
      check(`${name}: no errors on the pages`, errors.length === 0, errors);
    } catch (error) {
      check(`${name}: stopped`, false, `${page.url()} ${error.message}`);
    } finally {
      await context.close();
    }
  }

  const products = (await (await fetch(`${base}/api/products`)).json()).products.filter((p) => !p.slug.startsWith("t-"));

  const signIn = async (context) =>
    context.addInitScript((token) => localStorage.setItem("test-token", token), await services.token(ALICE));

  /** One line of a saved cart, with any price, as an old browser might have it. */
  const cartLine = (product, variant, { price, quantity }) => ({
    product: { id: `product-${product.id}`, slug: product.slug, name: product.name, images: [], category: product.category, variants: [] },
    variant: { id: `variant-${variant.id}`, sku: variant.sku, weight: variant.weight, weightUnit: variant.weightUnit, price, inStock: true },
    quantity,
    subscriptionInterval: null,
  });

  async function saveCart(page, items) {
    await page.goto(`${base}/terms`);
    await page.evaluate(
      (cart) => localStorage.setItem("cart-storage", cart),
      JSON.stringify({ state: { items, isOpen: false }, version: 0 })
    );
  }

  /** Fills in the address. Everything is on one page, so the next press can be the one that pays. */
  async function fillCheckout(page) {
    await page.goto(`${base}/checkout`);
    const fields = {
      "Rahul Sharma": "Alice A",
      "98765 43210": "9876500001",
      "House no., Street, Area": "12 Test Road",
      Mumbai: "Pune",
      400001: "411001",
    };
    for (const [placeholder, value] of Object.entries(fields)) {
      await page.getByPlaceholder(placeholder, { exact: true }).fill(value);
    }
    await page.getByRole("combobox", { name: "State" }).click();
    await page.getByRole("option", { name: "Maharashtra" }).click();
    await payButton(page).waitFor();
  }
  const cartItems = (page) => page.evaluate(() => JSON.parse(localStorage.getItem("cart-storage")).state.items);
  const payButton = (page) => page.getByRole("button", { name: /^(pay ₹|place cod)/i });

  /**
   * A pretend Razorpay window. Set `plan` to what happens after it opens, one step a second:
   * "pays", "is declined", "closes", "stays open", "pays unseen" (the page is not told) or "waits for the bank".
   */
  async function razorpayWindow(context) {
    const razorpay = { plan: ["pays"], payments: [], ordersOpened: [] };
    await context.route("https://checkout.razorpay.com/**", (route) =>
      route.fulfill({
        contentType: "text/javascript",
        body: `window.Razorpay = function (options) {
          const listeners = {};
          this.on = (name, listener) => { listeners[name] = listener; };
          this.open = async () => {
            for (const step of await window.razorpayOpened(options.order_id)) {
              const happened = await window.razorpayStep(options.order_id, options.amount, step);
              if (happened.declined) listeners["payment.failed"]({ error: { description: "Card declined", reason: "by the bank" } });
              if (happened.closed) options.modal.ondismiss();
              if (happened.paid) options.handler(happened.paid);
              await new Promise((resolve) => setTimeout(resolve, 1000));
            }
          };
        }`,
      })
    );
    await context.exposeFunction("razorpayOpened", (order) => {
      razorpay.ordersOpened.push(order);
      return razorpay.plan;
    });
    await context.exposeFunction("razorpayStep", (order, amount, step) => {
      if (step === "stays open") return {};
      if (step === "closes") return { closed: true };
      if (step === "is declined") return { declined: true };
      const payment = services.pay(order, amount, step === "waits for the bank" ? "created" : "authorized");
      razorpay.payments.push(payment);
      if (step !== "pays") return {};
      const signature = createHmac("sha256", RAZORPAY_SECRET).update(`${order}|${payment.id}`).digest("hex");
      return { paid: { razorpay_order_id: order, razorpay_payment_id: payment.id, razorpay_signature: signature } };
    });
    return razorpay;
  }

  const product = products.find((p) => p.variants.some((v) => v.inStock && v.price >= 40000));
  const variant = product.variants.find((v) => v.inStock && v.price >= 40000);

  const buys = visitor("shopper buys", PHONE, async (page, context) => {
    await signIn(context);
    await razorpayWindow(context);

    const goods = (variant.price / 100) * 3; // over ₹999, so shipping is free and VALLEY10 works
    const rupees = (amount) => `₹${amount.toLocaleString()}`;
    const line = cartLine(product, variant, { price: 3, quantity: 2 });
    // Suggestions used to save the same pack under other ids.
    const oldLine = cartLine({ ...product, id: "" }, { ...variant, id: "", sku: "SKU-1" }, { price: 3, quantity: 1 });
    await saveCart(page, [oldLine, line]);
    await fillCheckout(page);
    await payButton(page).click();
    await page.getByText(/Prices in your cart have changed/).first().waitFor();
    check("a cart with an old price is refused, and the new total shown", (await page.locator("body").innerText()).includes(rupees(goods)));
    const refreshed = await cartItems(page);
    check("two lines for the same pack become one", refreshed.length === 1 && refreshed[0].quantity === 3, refreshed);

    const coupon = page.getByPlaceholder("Enter coupon code");
    await page.getByText("Have a coupon code?").click();
    await coupon.fill("nope");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByText("Invalid coupon code").waitFor();
    await coupon.fill("valley10");
    await coupon.press("Enter");
    await page.getByText("VALLEY10 Applied!").waitFor();
    const total = goods - Math.round(goods / 10);
    await payButton(page).filter({ hasText: rupees(total) }).click();

    await page.getByText("Order Receipt").waitFor();
    const receipt = await page.locator("body").innerText();
    const number = receipt.match(/VN-[2-9A-Z]{10}/)[0];
    check("the receipt shows the coupon and the address", receipt.includes("DISCOUNT (VALLEY10)") && /12 test road/i.test(receipt), receipt);
    const { order } = await (await fetch(`${base}/api/orders/track?orderNumber=${number}`)).json();
    const kept = await page.evaluate(() => Object.keys(localStorage).filter((name) => name.startsWith("valleynuts-address")));
    check("an address is not remembered unless it was asked for", kept.length === 0, kept);
    check("the order is paid at the right price", order.paymentStatus === "completed" && order.total === total * 100, order);

    // The next person on the same computer, without leaving the page.
    await page.getByRole("button", { name: "Essential Only" }).click(); // the cookie banner covers the end of the page
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.getByText("Sign in to checkout").waitFor();
    await page.getByRole("button", { name: "Continue with Google" }).click();
    await page.getByText("Your cart is empty").waitFor();
    const nextPerson = await page.locator("body").innerText();
    check("the next person to sign in does not see the last receipt", !nextPerson.includes(number) && !/12 test road/i.test(nextPerson));

    await page.clock.install(); // to skip the 10 seconds between two checks for new orders
    await page.goto(`${base}/account?tab=orders`); // Alice again
    const listed = page.getByText(number).first();
    await listed.waitFor();
    const held = [];
    await page.route("**/api/orders/user", (route) => held.push(route));
    await Promise.all([page.waitForRequest("**/api/orders/user"), page.clock.fastForward(11_000)]);
    await page.waitForTimeout(300);
    check("the orders stay on screen during the next check", await listed.isVisible());
    await held[0].fulfill({ status: 500, json: { success: false, error: "The shop is busy" } });
    await page.getByText("The shop is busy").waitFor();
    check("and when that check fails", await listed.isVisible());
    await page.unroute("**/api/orders/user");
    for (const [tab, text] of [["Settings", "Saved Addresses"], ["Help", "Need help fast?"], ["Profile", "Personal Information"]]) {
      await page.getByRole("button", { name: tab, exact: true }).click();
      await page.getByText(text).first().waitFor();
    }
    check("the account shows the order, and every tab opens", true);

    await page.goto(`${base}/track?order=${number}`);
    await page.getByText("The full address is hidden here").waitFor();
    const tracking = await page.locator("body").innerText();
    check("tracking from a link hides the street", /Pune, Maharashtra/.test(tracking) && !/Test Road|411001/.test(tracking));
  });

  /** A signed-in shopper with one product, about to pay. `orders` collects every order that is made. */
  const oneLine = cartLine(product, variant, { price: variant.price / 100, quantity: 1 });
  const otherProduct = products.find((p) => p !== product && p.variants[0]?.inStock);
  const otherLine = cartLine(otherProduct, otherProduct.variants[0], { price: otherProduct.variants[0].price / 100, quantity: 1 });
  async function readyToPay(page) {
    await saveCart(page, [oneLine]);
    await fillCheckout(page);
  }
  async function chooseCash(page) {
    await page.getByText("Cash on Delivery (COD)").click();
    await page.getByRole("button", { name: /place cod/i }).waitFor();
  }
  const statusOf = async (number) => (await (await fetch(`${base}/api/orders/track?orderNumber=${number}`)).json()).order.orderStatus;
  function countOrders(page) {
    const orders = [];
    page.on("response", async (response) => {
      if (response.url().endsWith("/api/orders/create")) orders.push((await response.json()).orderNumber);
    });
    return orders;
  }
  const warning = (page) => page.getByText("Please do not pay again yet");
  const receipt = (page) => page.getByText("Order Receipt").waitFor();

  const losesConnection = visitor("connection drops while paying", PHONE, async (page, context) => {
    await signIn(context);
    const razorpay = await razorpayWindow(context);
    const orders = countOrders(page);

    await readyToPay(page);
    const offline = /api\/razorpay\/(verify|check)-payment/;
    await page.route(offline, (route) => route.abort());
    await payButton(page).click();
    await warning(page).waitFor();
    const shown = await page.locator("main").innerText();
    check("a lost answer does not offer to pay again", (await payButton(page).count()) === 0 && !/Pay ₹/.test(shown) && shown.includes(razorpay.payments[0].id), shown);

    const stored = await page.evaluate(() => localStorage.getItem("valleynuts-open-order:uid1"));
    check("no name or address is kept for later", stored.includes(orders[0]) && !/Alice|Test Road|98765|example/i.test(stored), stored);
    await saveCart(page, [oneLine, { ...otherLine, quantity: 2 }]); // something is added after paying
    await page.goto(`${base}/checkout`);
    await warning(page).waitFor();
    check("the warning is still there after a reload", true);

    await page.unroute(offline);
    await page.getByRole("button", { name: "Check my payment" }).click();
    await page.getByText("Your payment has arrived").waitFor();
    const left = await cartItems(page);
    check("the payment is found, and only what was added later stays in the cart", left.length === 1 && left[0].product.slug === otherLine.product.slug && left[0].quantity === 2, left);
    check("the page names the paid order", (await page.locator("main").innerText()).includes(orders[0]));
    check("the customer paid once, for one order", orders.length === 1 && razorpay.payments.length === 1, { orders, payments: razorpay.payments });
  });

  const closesWindow = visitor("payment window", PHONE, async (page, context) => {
    await signIn(context);
    const razorpay = await razorpayWindow(context);
    const orders = countOrders(page);

    await readyToPay(page);
    const payAnd = async (plan) => {
      razorpay.plan = plan;
      await payButton(page).click();
    };
    await payAnd(["is declined", "closes"]);
    await page.getByText("Card declined (by the bank)").waitFor();
    await payAnd(["closes"]);
    await page.getByText("You closed the payment window before paying.").waitFor();
    await payAnd(["is declined", "pays"]);
    await receipt(page);
    check("a second try in the same window counts", razorpay.payments[0].status === "captured", razorpay.payments);
    check("every try is for the same order", orders.length === 1 && new Set(razorpay.ordersOpened).size === 1, { orders, opened: razorpay.ordersOpened });

    await readyToPay(page);
    await payAnd(["pays unseen", "closes"]);
    await receipt(page);
    check("a payment that the page never heard of counts", razorpay.payments[1].status === "captured", razorpay.payments[1]);

    await readyToPay(page);
    await payAnd(["closes", "pays unseen"]);
    await page.getByText("You closed the payment window before paying.").waitFor();
    await page.waitForTimeout(1500); // the money arrives now
    await chooseCash(page);
    await payButton(page).click();
    await page.getByText("Your payment has arrived").waitFor();
    check("cash on delivery does not add a second order for paid goods", orders.length === 3 && razorpay.payments[2].status === "captured", { orders, payments: razorpay.payments });

    await readyToPay(page);
    const otherTab = await context.newPage();
    const otherOrders = countOrders(otherTab);
    await fillCheckout(otherTab);
    await page.clock.install(); // to skip the 10 seconds between two checks
    await payAnd(["waits for the bank", "closes"]);
    await warning(page).waitFor();
    check("a payment that waits for the bank does not offer a new order", (await payButton(page).count()) === 0);

    // The address is typed again here, so only the saved open order can stop a second charge.
    await otherTab.bringToFront();
    await payButton(otherTab).click();
    await warning(otherTab).waitFor();
    check("nor does another tab", otherOrders.length === 0, otherOrders);
    await otherTab.close();
    await page.bringToFront();

    razorpay.plan = ["closes"];
    await page.getByRole("button", { name: /I did not pay/ }).click();
    await page.waitForFunction(() => /Check my payment/.test(document.body.innerText));
    check("paying after all stays with the same order", razorpay.ordersOpened.length === 7 && razorpay.ordersOpened[5] === razorpay.ordersOpened[6], razorpay.ordersOpened);
    services.settle(razorpay.payments[3], "authorized");
    await page.clock.fastForward(11_000);
    await receipt(page);
    check("the page notices by itself when the bank answers", orders.length === 4 && razorpay.payments.length === 4, { orders });
  });

  const twoTabs = visitor("two tabs", PHONE, async (page, context) => {
    await signIn(context);
    const razorpay = await razorpayWindow(context);
    const otherTab = await context.newPage();
    const orders = [countOrders(page), countOrders(otherTab)];

    await readyToPay(page);
    await fillCheckout(otherTab);
    razorpay.plan = ["stays open", "stays open", "stays open", "closes"];
    await payButton(page).click();
    await page.waitForResponse("**/api/razorpay/create-order");
    await payButton(otherTab).click();
    await otherTab.getByText("You are already paying in another tab").waitFor();
    check("only one tab can pay at a time", razorpay.ordersOpened.length <= 1 && !orders[1].length, orders);
    await page.getByText("You closed the payment window before paying.").waitFor();

    razorpay.plan = ["pays"];
    await payButton(otherTab).click();
    await receipt(otherTab);
    check("the other tab pays the same order", orders.flat().length === 1 && new Set(razorpay.ordersOpened).size === 1, { orders, opened: razorpay.ordersOpened });
    await page.getByText("Your cart is empty").waitFor();
    check("paid goods leave the cart in every tab", true);
    await otherTab.close();

    await readyToPay(page);
    razorpay.plan = ["closes"];
    await payButton(page).click();
    await page.getByText("You closed the payment window before paying.").waitFor();
    await fillCheckout(page); // loads the page again
    razorpay.plan = ["pays"];
    await payButton(page).click();
    await receipt(page);
    check("after a reload the same order is paid", orders.flat().length === 2 && razorpay.ordersOpened.at(-1) === razorpay.ordersOpened.at(-2), { orders, opened: razorpay.ordersOpened });

    await readyToPay(page);
    razorpay.plan = ["waits for the bank", "closes"];
    await payButton(page).click();
    await warning(page).waitFor();
    const slowTab = await context.newPage();
    await slowTab.route("**/check-payment", (route) => route.abort());
    await slowTab.goto(`${base}/checkout`);
    await warning(slowTab).waitFor();
    services.settle(razorpay.payments.at(-1), "failed");
    await page.getByRole("button", { name: "Check my payment" }).click();
    await payButton(page).waitFor();
    await page.getByPlaceholder("House no., Street, Area").fill("13 Test Road");
    razorpay.plan = ["closes"];
    await payButton(page).click();
    await page.getByText("You closed the payment window before paying.").waitFor();
    await page.waitForTimeout(1100); // the shop repeats its last answer for a second
    await slowTab.unroute("**/check-payment");
    await slowTab.getByRole("button", { name: "Check my payment" }).click();
    await warning(slowTab).waitFor({ state: "detached" });
    const kept = await page.evaluate(() => localStorage.getItem("valleynuts-open-order:uid1"));
    check("a slow tab does not erase the newer order", orders[0].length === 4 && kept?.includes(orders[0][3]), { orders, kept });
  });

  const changesMind = visitor("shopper changes their mind", PHONE, async (page, context) => {
    await signIn(context);
    await context.request.post(`${base}/api/admin/login`, { data: ADMIN });
    const razorpay = await razorpayWindow(context);
    const orders = countOrders(page);
    razorpay.plan = ["closes"];
    const closeWindow = async () => {
      await payButton(page).click();
      await page.getByText("You closed the payment window before paying.").waitFor();
    };

    await readyToPay(page);
    await closeWindow();
    await chooseCash(page);
    const answers = [];
    await page.route("**/api/orders/create", async (route) => {
      answers.push((await (await route.fetch()).json()).orderNumber);
      await route.abort();
    });
    await payButton(page).click();
    await page.getByText("The shop did not answer").waitFor();
    await page.unroute("**/api/orders/create");
    await payButton(page).click();
    await receipt(page);
    check("cash on delivery cancels the unpaid online order", (await statusOf(orders[0])) === "cancelled" && (await statusOf(orders[1])) === "pending", orders);
    check("a lost answer does not order twice", orders.length === 2 && answers.length === 1 && answers[0] === orders[1], { orders, answers });

    await readyToPay(page);
    await chooseCash(page);
    await page.route("**/api/orders/create", async (route) => {
      await route.fetch();
      await route.abort();
    });
    await payButton(page).click();
    await page.getByText("The shop did not answer").waitFor();
    await page.unroute("**/api/orders/create");
    await saveCart(page, [{ ...oneLine, quantity: 3 }]);
    await fillCheckout(page);
    await payButton(page).click();
    await page.getByText("Your earlier order is placed").waitFor();
    const more = await cartItems(page);
    check("a cash order whose answer got lost is kept, and the rest stays in the cart", more.length === 1 && more[0].quantity === 2, more);
    orders.length = 2;

    await readyToPay(page);
    await closeWindow();
    const { orders: listed } = await (await context.request.get(`${base}/api/admin/orders?search=${orders[2]}`)).json();
    await context.request.delete(`${base}/api/admin/orders?orderId=${listed[0].id}`);
    await fillCheckout(page);
    razorpay.plan = ["pays"];
    await payButton(page).click();
    await receipt(page);
    check("an unpaid order that the shop deleted does not block the customer", orders.length === 4 && razorpay.payments.length === 1, orders);
  });

  /** From a product to an order: twice, because the second time must need no typing. */
  const quick = visitor("quick checkout", PHONE, async (page, context) => {
    await signIn(context);
    const orders = countOrders(page);
    const walnuts = products.find(({ slug }) => slug === "kashmiri-walnuts");
    const buyNow = async (address) => {
      await page.goto(`${base}${address}`);
      await page.getByRole("button", { name: /^Buy now/ }).first().click();
      await page.waitForURL(/\/checkout$/);
      await payButton(page).waitFor();
    };
    await buyNow("/product/kashmiri-walnuts?pack=500g");
    let cart = await cartItems(page);
    check("Buy now opens the checkout with the pack that the link names", cart.length === 1 && cart[0].variant.weight === 500 && cart[0].quantity === 1, cart);
    await buyNow("/product/kashmiri-walnuts?pack=500g");
    cart = await cartItems(page);
    check("a second press on Buy now does not double the order", cart.length === 1 && cart[0].quantity === 1, cart);

    // The admin's changes give packs new ids. A cart from before must not get the same pack twice.
    await saveCart(page, cart.map((line) => ({ ...line, quantity: 3, product: { ...line.product, id: "product-old" }, variant: { ...line.variant, id: "variant-old" } })));
    await page.goto(`${base}/product/kashmiri-walnuts?pack=500g`);
    const three = new RegExp(`^Buy now · ₹${((walnuts.variants.find(({ weight }) => weight === 500).price / 100) * 3).toLocaleString("en-IN")}$`);
    await page.getByRole("button", { name: three }).waitFor();
    await page.getByRole("button", { name: three }).click();
    await payButton(page).waitFor();
    cart = await cartItems(page);
    check("Buy now names the price of what is in the cart already, and adds nothing to it", cart.length === 1 && cart[0].quantity === 3, cart);
    await saveCart(page, [{ ...cart[0], quantity: 1 }]);
    await page.goto(`${base}/checkout`);
    await payButton(page).waitFor();

    const button = await payButton(page).boundingBox();
    check("the button that pays is in sight without scrolling", button.y + button.height <= PHONE.height, button);
    await page.getByPlaceholder("98765 43210").fill("098765-00001");
    await page.getByPlaceholder("400001", { exact: true }).fill("411001");
    await page.getByPlaceholder("House no., Street, Area").fill("12 Test Road");
    await page.getByText("Remember this address on this device").click();
    await chooseCash(page);
    await payButton(page).click();
    await receipt(page);
    const { orders: mine } = await (await context.request.get(`${base}/api/orders/user`, { headers: { Authorization: `Bearer ${await services.token(ALICE)}` } })).json();
    const first = mine.find(({ orderNumber }) => orderNumber === orders[0]);
    check("four fields are enough: the name comes from the account, city and state from the PIN code", first?.shippingAddress.city === "Pune" && first.shippingAddress.state === "Maharashtra", first);

    await buyNow("/product/kashmiri-walnuts");
    check("the next time the address is there, and nothing has to be typed", (await page.getByText("12 Test Road").isVisible()) && (await page.getByPlaceholder("House no., Street, Area").count()) === 0);
    await chooseCash(page);
    await payButton(page).click();
    await receipt(page);
    check("and the order goes through", orders.length === 2, orders);

    await saveCart(page, [cartLine(walnuts, walnuts.variants[0], { price: walnuts.variants[0].price / 100, quantity: 2 })]);
    const bar = page.getByRole("region", { name: "Your order so far" });
    await page.goto(`${base}/shop`);
    await bar.waitFor();
    check("the shop shows what is in the cart", /2 items/.test(await bar.innerText()), await bar.innerText());

    await bar.getByRole("button").click();
    const drawer = page.getByRole("dialog");
    await drawer.getByText("Have a coupon code?").click();
    await drawer.getByPlaceholder("Enter coupon code").fill("save50");
    await drawer.getByPlaceholder("Enter coupon code").press("Enter");
    await drawer.getByText("Discount (SAVE50)").waitFor();
    await drawer.getByRole("button", { name: "Close the cart" }).click();
    await bar.getByRole("link", { name: "Checkout" }).click();
    await payButton(page).waitFor();
    check("a coupon from the cart comes along to the checkout", await page.getByText("Discount (SAVE50)").isVisible());

    await page.setViewportSize({ width: 1024, height: 768 });
    await page.goto(`${base}/shop`);
    const boxes = await Promise.all([bar, page.getByRole("region", { name: "Cookies" })].map(async (part) => {
      await part.waitFor();
      await part.evaluate((element) => Promise.all(element.getAnimations().map(({ finished }) => finished)));
      return part.boundingBox();
    }));
    check("the cookie notice does not cover the cart bar", boxes[1].y + boxes[1].height <= boxes[0].y, boxes);
    await page.setViewportSize(PHONE);
    await page.goto(base);
    await page.getByRole("heading", { level: 1 }).waitFor();
    check("the home page has no such bar", (await bar.count()) === 0);
    await page.goto(`${base}/blog`);
    await bar.getByRole("link", { name: "Checkout" }).click();
    await page.waitForURL(/\/checkout$/);
    await page.getByRole("button", { name: "Change the delivery address" }).click();
    check("a remembered address can be changed", (await page.getByPlaceholder("House no., Street, Area").inputValue()) === "12 Test Road");

    const remembered = () => page.evaluate(() => Object.keys(localStorage).filter((name) => name.startsWith("valleynuts-address")).length);
    const before = await remembered();
    await page.getByRole("button", { name: "Sign out" }).click();
    await page.getByText("Sign in to checkout").waitFor();
    check("signing out removes the address from the device", before === 1 && (await remembered()) === 0);
  });

  const soldOut = visitor("product sells out", PHONE, async (page, context) => {
    await signIn(context);
    await context.request.post(`${base}/api/admin/login`, { data: ADMIN });
    const url = `${base}/api/products`;
    const variant = { sku: "t-gone", weight: 250, weightUnit: "g", grade: "premium", price: 600, inStock: true };
    const added = await context.request.post(url, { data: { slug: "t-gone", name: "Gone Nuts", category: "nuts", variants: [variant] } });
    const { product } = await added.json();
    await saveCart(page, [cartLine(product, variant, { price: 600, quantity: 1 })]);
    await fillCheckout(page);
    await context.request.delete(`${url}/t-gone`);
    await payButton(page).click();
    await page.getByText(/no longer available\. We removed it from your cart, and you have not been charged/).waitFor();
    check("a product that sells out during checkout is explained", true);
  });

  const browses = visitor("shopper browses", DESKTOP, async (page) => {
    const [first, second] = products;
    const views = [];
    page.on("request", (request) => {
      if (request.url().endsWith("/api/events/track") && request.postDataJSON().eventType === "view") views.push(request.postDataJSON().productSlug);
    });
    await page.goto(`${base}/product/${second.slug}`);
    await page.getByRole("button", { name: "Accept All" }).click(); // appears after 1.5 seconds
    check("no product view is recorded before cookies are accepted", views.length === 0, views);
    await Promise.all([page.waitForRequest(/api\/events\/track/), page.goto(`${base}/product/${first.slug}`)]);
    check("a product view is recorded after that", views.length === 1 && views[0] === first.slug, views);
    await page.getByRole("button", { name: "Zoom image 1 of 2" }).click();
    await page.getByRole("button", { name: "Close image overlay" }).click();
    await page.getByRole("button", { name: "Close image overlay" }).waitFor({ state: "detached" });
    check("the product photo opens large and closes", true);
    await page.getByRole("button", { name: /add to cart/i }).first().click();
    await page.waitForFunction(() => JSON.parse(localStorage.getItem("cart-storage")).state.items.length === 1);
    check("a product goes into the cart", true);

    // Both start on the shop page, where only the address changes.
    const card = (product) => page.locator(`ul[aria-labelledby=found] a[href="/product/${product.slug}"]`).first();
    const other = products.find((p) => p.category !== "nuts");
    await page.evaluate(() => localStorage.removeItem("cart-storage")); // an open cart covers the header
    await page.goto(`${base}/shop`);
    await card(second).waitFor();
    const searchInHeader = async () => {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.locator("header button:has(.lucide-search)").first().click();
      await page.getByPlaceholder(/Almonds, akhrot/).fill(first.name);
      await page.getByPlaceholder(/Almonds, akhrot/).press("Enter");
      await page.waitForURL(/search=/);
      await card(second).waitFor({ state: "detached" });
    };
    await searchInHeader();
    check("searching from the shop page filters it", await card(first).isVisible());
    await page.getByRole("button", { name: `Remove “${first.name}”` }).first().click();
    await card(second).waitFor();
    await searchInHeader();
    check("the same search works a second time", await card(first).isVisible());

    // A price range that the first product is not in.
    const shownPrice = (first.variants.find((v) => v.inStock) ?? first.variants[0]).price / 100;
    const otherPrice = shownPrice < 500 ? "₹500 – ₹1,000" : "₹200 – ₹500";
    const filterByPrice = async () => {
      await page.getByRole("button", { name: /^Price/ }).click();
      await page.getByRole("checkbox", { name: otherPrice }).click();
      await page.waitForURL(/price=/);
      await page.keyboard.press("Escape");
      await card(first).waitFor({ state: "detached" });
    };
    await page.getByRole("button", { name: "Clear all" }).first().click();
    await card(second).waitFor();
    await filterByPrice();
    await searchInHeader();
    await card(first).waitFor();
    check("a new search clears an old price filter", !page.url().includes("price="));

    await page.goto(`${base}/shop?category=no-such-category`);
    await card(other).waitFor();
    check("a link to an unknown category shows the whole shop", await card(first).isVisible());

    await page.goto(`${base}/shop?category=dried-fruits`);
    await card(other).waitFor();
    const openNuts = async () => {
      await page.locator('header a[href="/shop?category=nuts"]:visible').first().click();
      await page.waitForURL(/category=nuts/);
      await card(other).waitFor({ state: "detached" });
    };
    await openNuts();
    check("a category link from the shop page changes the list", await card(first).isVisible());
    await page.getByRole("button", { name: /^All/ }).first().click();
    await card(other).waitFor();
    await openNuts();
    check("the same category link works a second time", await card(first).isVisible());

    // A slow phone handles both presses at once.
    await page.evaluate(() => {
      [...document.querySelectorAll("button")].find((button) => /^All/.test(button.innerText)).click();
      document.querySelector('header a[href="/shop?category=dried-fruits"]').click();
    });
    await card(first).waitFor({ state: "detached" });
    check("a link pressed right after a filter wins", await card(other).isVisible());

    await openNuts();
    await filterByPrice();
    const shown = () => page.locator('ul[aria-labelledby=found] a[href^="/product/"]').evaluateAll((links) => [...new Set(links.map((link) => link.pathname))]);
    const before = await shown();
    await page.locator('ul[aria-labelledby=found] a[href^="/product/"]:visible').first().click();
    await page.waitForURL(/\/product\//);
    await page.goBack();
    await page.waitForURL(/\/shop/);
    await page.waitForFunction((count) => new Set([...document.querySelectorAll('ul[aria-labelledby=found] a[href^="/product/"]')].map((link) => link.pathname)).size === count, before.length);
    check("Back from a product keeps the price and the category", `${await shown()}` === `${before}` && /category=nuts/.test(page.url()) && /price=/.test(page.url()), { before, url: page.url() });

    await page.locator('footer a[href="/shop"]').first().click();
    await card(other).waitFor();
    check("the plain shop link shows everything again", new URL(page.url()).search === "" && (await card(first).isVisible()) && (await page.getByRole("button", { name: /^Remove / }).count()) === 0);
  });

  /** Our own list, calendar and tick boxes, which took the place of the browser's. */
  const usesControls = visitor("controls", DESKTOP, async (page, context) => {
    await signIn(context);
    await saveCart(page, [oneLine]);
    await page.goto(`${base}/checkout`);
    const state = page.getByRole("combobox", { name: "State", exact: true });
    const chosen = page.locator("input[name=state]");
    await payButton(page).click();
    await page.getByText("Choose your state").waitFor();
    check("a wrong form is not sent, and the first wrong field has the focus", await page.evaluate(() => document.activeElement?.id === "checkout-phone"));
    check("a missing state is shown on its field", (await state.getAttribute("aria-invalid")) === "true" && (await state.getAttribute("aria-describedby")) === "checkout-state-error");

    await state.focus();
    await page.keyboard.press("ArrowDown");
    await page.getByRole("listbox").waitFor();
    for (const key of ["ArrowDown", "ArrowDown", "ArrowDown", "ArrowUp", "Enter"]) await page.keyboard.press(key);
    await page.getByRole("listbox").waitFor({ state: "detached" });
    check("a state is chosen with the arrow keys, and the focus goes back to its field", (await chosen.inputValue()) === "Andhra Pradesh" && (await state.evaluate((field) => field === document.activeElement)), await chosen.inputValue());
    await page.keyboard.press("m"); // opens the list and lands in its search
    await page.waitForFunction(() => document.activeElement?.getAttribute("aria-label") === "Search: State");
    await page.keyboard.type("ahar");
    const found = await page.getByRole("option").allInnerTexts();
    await page.keyboard.press("Enter");
    check("the search finds a state by its first letters", `${found}` === "Maharashtra" && (await chosen.inputValue()) === "Maharashtra", found);
    await state.click();
    const search = page.getByRole("combobox", { name: "Search: State" });
    await search.fill("kash");
    check("and by the start of any word", `${await page.getByRole("option").allInnerTexts()}` === "Jammu & Kashmir");
    await page.keyboard.press("Escape");
    await page.keyboard.type("del");
    check("typing again right after Escape starts a new search", (await search.inputValue()) === "del", await search.inputValue());
    await search.fill("zzz");
    await page.getByText("Nothing matches “zzz”.").waitFor();
    await page.keyboard.press("Escape");
    check("Escape keeps the state", (await chosen.inputValue()) === "Maharashtra");
    await chosen.fill("kl", { force: true }); // as the browser fills in a saved address
    check("a saved address fills the state", (await state.innerText()).trim() === "Kerala" && (await chosen.getAttribute("autocomplete")) === "address-level1", await state.innerText());

    await page.goto(`${base}/gifting?inside=${encodeURIComponent("Walnuts & dates".padEnd(600, "."))}`);
    const inside = page.getByLabel("What should be inside?");
    await page.waitForFunction(() => document.querySelector("#gift-Inside")?.value);
    check("a link fills what should be inside, up to 500 letters", (await inside.inputValue()) === "Walnuts & dates".padEnd(500, "."));
    await page.clock.setFixedTime(new Date("2027-01-30T12:00:00"));
    const date = page.getByRole("combobox", { name: /Needed by/ });
    await date.focus();
    await page.keyboard.press("Enter");
    await page.getByRole("grid", { name: "January 2027" }).waitFor();
    check("a day that has passed cannot be chosen", await page.getByRole("button", { name: /29 January 2027/ }).isDisabled());
    await page.keyboard.press("ArrowUp"); // stays on today
    for (const key of ["ArrowRight", "PageDown", "End"]) await page.keyboard.press(key); // 31 January, 28 February, a Sunday
    await page.keyboard.press("Enter");
    check("a date is chosen with the keyboard", (await date.innerText()).trim() === "28 February 2027" && (await page.locator("input[name=Date]").inputValue()) === "2027-02-28", await date.innerText());
    await date.click();
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    check("and can be taken away again", (await page.locator("input[name=Date]").inputValue()) === "");
  });

  const admin = visitor("admin", DESKTOP, async (page, context) => {
    await context.addCookies([{ name: "adminToken", value: "fake", url: base }]);
    await page.goto(`${base}/admin/orders`);
    await page.waitForURL(/admin\/login/);
    check("an old admin token opens nothing", true);

    await page.getByRole("button", { name: "Sign In" }).click();
    await page.getByText("Write your password.").waitFor();
    check("an empty sign-in form says what is missing", await page.getByText("Write the email address of the admin").isVisible());
    await page.fill("#email", ADMIN.email);
    await page.fill("#password", "wrong-password");
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.getByText("Invalid email or password").waitFor();
    await page.fill("#password", ADMIN.password);
    await page.getByRole("button", { name: "Sign In" }).click();
    await page.waitForURL((url) => url.pathname === "/admin");
    await page.getByText("Total Revenue").first().waitFor();
    check("only the right password opens the dashboard", true);

    // The server checks left orders behind whose money arrived after they were cancelled.
    await page.goto(`${base}/admin/orders`);
    await page.getByRole("button", { name: "Check payments" }).click();
    const reminder = page.getByText(/whether these need a refund: .*VN-/);
    await reminder.waitFor();
    check("the admin can check for payments, and sees what needs a refund", await page.getByText("Paid, check refund").first().isVisible(), await reminder.innerText());

    for (const [url, heading] of [["orders", /Orders/], ["products", /Products/], ["customers", /Customers/], ["cms", /Content/], ["content", /Content/]]) {
      await page.goto(`${base}/admin/${url}`);
      await page.getByRole("heading", { name: heading }).first().waitFor();
    }
    check("the admin pages open", true);

    await page.goto(`${base}/admin/products`);
    const row = page.getByRole("row").filter({ hasText: "Test Pistachios" });
    await page.getByRole("button", { name: "Add Product" }).click();
    const form = page.getByRole("dialog");
    await form.getByRole("button", { name: "Add Product" }).click();
    await form.getByText("Write the name of the product.").waitFor();
    await form.getByLabel("Product Name *").fill("Test Pistachios");
    await form.getByLabel("Price (₹) *").fill("299.50");
    await form.getByRole("button", { name: "Add Product" }).click();
    check("a price must be in whole rupees", await form.getByText("Write whole rupees, for example 299.").isVisible());
    await form.getByLabel("Price (₹) *").fill("₹1,299");
    await form.getByRole("combobox", { name: "Category" }).click();
    await page.getByRole("option", { name: "Seeds" }).click();
    await form.getByRole("button", { name: "Add Product" }).click();
    await row.waitFor();
    check("a product is added with our own fields", /1299/.test(await row.innerText()) && /Seeds/.test(await row.innerText()), await row.innerText());
    const askToDelete = async () => {
      await row.getByRole("button").last().click();
      await page.getByRole("menuitem", { name: "Delete" }).click();
      await page.getByRole("alertdialog", { name: "Delete this product?" }).waitFor();
    };
    const isStored = async () => (await (await page.request.get(`${base}/api/products`)).json()).products.some(({ name }) => name === "Test Pistachios");
    const keep = page.getByRole("button", { name: "Keep it" });
    await askToDelete();
    await page.waitForFunction(() => document.activeElement.textContent === "Keep it");
    await page.keyboard.press("Enter");
    await keep.waitFor({ state: "detached" });
    check("a product stays when “Keep it” is pressed, which has the focus first", (await row.count()) === 1 && (await isStored()));
    await askToDelete();
    await page.getByRole("button", { name: "Delete the product" }).click();
    await row.waitFor({ state: "detached" });
    check("a product is deleted after our own question", !(await isStored()));

    // The menu and the page both ask for the figures, and another visitor may order in between.
    const answers = [];
    page.on("response", (response) => /api\/admin\/analytics\?/.test(response.url()) && answers.push(response.json().catch(() => null)));
    await page.goto(`${base}/admin/analytics`);
    await page.waitForFunction(() => /₹[1-9]/.test(document.querySelector("main")?.innerText ?? ""));
    const main = await page.locator("main").innerText();
    const real = (await Promise.all(answers)).map((answer) => answer?.data).find((data) => data && main.includes(`₹${Math.round(data.overview.totalRevenue).toLocaleString("en-IN")}\n`));
    check("analytics shows the shop's own figures", real?.revenueByDay.length === 30 && real.cityData[0]?.city === "Pune", main.slice(0, 300));
    const [download] = await Promise.all([page.waitForEvent("download"), page.getByRole("button", { name: "Export" }).click()]);
    check("the figures can be exported", download.suggestedFilename() === "valleynuts-sales-30d.csv");

    await page.route("**/api/admin/analytics?*", (route) => route.fulfill({ status: 500, json: { success: false } }));
    await page.reload();
    await page.getByText("Failed to load analytics").first().waitFor();
    check("a failed load shows an error, not invented figures", !/₹[1-9]/.test(await page.locator("main").innerText()));
    await page.unroute("**/api/admin/analytics?*");

    await page.getByText(/log ?out|sign ?out/i).first().click();
    await page.waitForURL(/admin\/login/);
    await page.goto(`${base}/admin`);
    await page.waitForURL(/admin\/login/);
    check("signing out closes the admin area", true);
  });

  const landing = visitor("landing page", PHONE, async (page, context) => {
    await signIn(context);
    await page.goto(base);
    await page.getByRole("tab", { name: "Kahwa and chai" }).click();
    const shown = await page.getByRole("tabpanel", { name: "Kahwa and chai" }).getByRole("button", { name: /^Add Kashmiri/ }).count();
    await page.getByRole("button", { name: /^Add all three · ₹/ }).click();
    const cart = page.getByRole("dialog", { name: "Your cart" });
    await cart.waitFor();
    check("all products of an occasion go into the cart at once", shown === 3 && (await cartItems(page)).length === 3, await cartItems(page));
    await cart.getByRole("button", { name: "Close the cart" }).click();

    const heap = page.getByRole("button", { name: /^Mamra Almonds, ₹\d+ a handful$/ });
    const cost = async () => Number((await heap.getAttribute("aria-label")).match(/₹(\d+)/)[1]);
    const small = await cost();
    await page.getByRole("button", { name: "Large pack" }).click();
    check("a handful costs less from a large pack", (await cost()) < small, `${small} and ${await cost()}`);
    await heap.click();
    await page.getByRole("dialog", { name: "Kashmiri Mamra Almonds" }).getByRole("button", { name: /^Add Kashmiri Mamra Almonds, 1 kg/ }).click();
    check("a heap adds the pack that was chosen", (await cartItems(page)).some((item) => item.product.slug === "kashmiri-mamra-almonds" && item.variant.weight === 1000));
    await page.keyboard.press("Escape");

    const answer = page.getByText("Within 7 days of delivery you can ask for a replacement");
    const hidden = !(await answer.isVisible());
    await page.getByRole("button", { name: "What can I return?" }).click();
    await answer.waitFor();
    check("a question opens its answer", hidden);

    const dates = products.find(({ slug }) => slug.includes("dates"));
    await saveCart(page, [cartLine(dates, dates.variants[0], { price: dates.variants[0].price / 100, quantity: 1 })]);
    await page.goto(`${base}/shop`);
    await page.getByRole("button", { name: /^Cart, 1 item/ }).first().click();
    const offers = cart.getByRole("region", { name: "Add one of these for free delivery" });
    await offers.waitFor();
    const prices = (await offers.getByText(/^₹[\d,]+$/).allInnerTexts()).map((text) => Number(text.replace(/\D/g, "")));
    check("each suggestion reaches free delivery", prices.length === 2 && prices.every((price) => price + dates.variants[0].price / 100 >= 499), prices);
    await offers.getByRole("button", { name: /^Add/ }).first().click();
    await cart.getByText("Free delivery on this order").waitFor();
    check("adding a suggestion keeps the cart open", await cart.isVisible());

    await cart.getByRole("link", { name: /^Checkout/ }).click();
    const pin = page.getByPlaceholder("400001", { exact: true });
    const state = page.locator('input[name="state"]');
    await pin.fill("560001");
    const city = page.getByPlaceholder("Mumbai", { exact: true });
    check("the PIN code fills in the state", (await state.inputValue()) === "Karnataka", await state.inputValue());
    check("and the city, for a large one", (await city.inputValue()) === "Bengaluru", await city.inputValue());
    const typePin = async (digits) => {
      await pin.focus();
      for (let i = 0; i < 6; i++) await page.keyboard.press("Backspace");
      await page.keyboard.type(digits);
    };
    await typePin("400001");
    check("a PIN code that is corrected by typing changes both", (await city.inputValue()) === "Mumbai" && (await state.inputValue()) === "Maharashtra", await city.inputValue());
    await typePin("415612");
    check("and takes back a city that no longer fits", (await city.inputValue()) === "" && (await state.inputValue()) === "Maharashtra", await city.inputValue());
    await typePin("560001");
    await city.fill("Mysuru");
    await page.getByRole("combobox", { name: "State" }).click();
    await page.getByRole("option", { name: "Kerala" }).click();
    await pin.fill("411001");
    check("a state chosen by hand stays", (await state.inputValue()) === "Kerala", await state.inputValue());
    check("and so does a city", (await city.inputValue()) === "Mysuru", await city.inputValue());
    check("nothing leads away while paying but the way back", (await page.getByRole("button", { name: "Search" }).count()) === 0 && (await page.getByRole("link", { name: "Back to the shop" }).isVisible()));

    await page.goto(`${base}/product/kashmiri-walnuts?pack=1kg`);
    const packs = page.getByRole("group", { name: "Pack size" });
    const chosenPack = () => packs.locator("input:checked").evaluate((input) => input.closest("label").innerText);
    await packs.getByRole("radio", { name: /^1 kg/, checked: true }).waitFor();
    const other = page.locator('main a[href^="/product/"]:not([href*="walnuts"])').first();
    const otherAddress = await other.getAttribute("href");
    await other.click();
    await page.waitForURL(`${base}${otherAddress}`);
    await page.getByRole("heading", { level: 1 }).waitFor();
    const opened = await chosenPack();
    await page.getByRole("button", { name: "One more" }).first().click();
    check("the pack named in a link does not follow to the next product", !/^1 kg/.test(opened) && (await chosenPack()) === opened, [opened, await chosenPack()]);

    await page.goto(`${base}/product/kashmiri-walnuts`);
    await page.getByRole("button", { name: "Show picture 2 of 2" }).click();
    await page.getByRole("button", { name: "Show picture 2 of 2", current: true }).waitFor();
    check("a product has a second picture and ways to use it", await page.getByRole("heading", { name: "Ways to use it" }).isVisible());
  });

  const wideLanding = visitor("landing page on a wide screen", DESKTOP, async (page) => {
    await page.addInitScript(() => localStorage.setItem("df_cookie_consent", "essential")); // the notice would lie over the signs
    await page.goto(base);
    await page.waitForFunction(() => document.querySelector("header [aria-controls=shop-menu]"));
    const panel = page.locator("#shop-menu");
    const more = page.getByRole("button", { name: "What is in the shop" });
    await page.locator('header nav a[href="/shop"]').first().hover();
    await panel.getByRole("link", { name: /Kashmiri Walnuts/ }).waitFor();
    check("the shop menu shows groups and products", await panel.getByRole("link", { name: /^Nuts/ }).isVisible());
    await page.keyboard.press("Escape");
    await panel.waitFor({ state: "hidden" });
    await page.mouse.move(640, 700);
    await more.focus();
    await page.keyboard.press("Enter");
    await panel.getByRole("link", { name: /^Nuts/ }).waitFor();
    await page.keyboard.press("Tab");
    check("the keyboard opens the menu and goes into it", await page.evaluate(() => !!document.activeElement.closest("#shop-menu")));
    await page.keyboard.press("Escape");
    check("Escape closes it and gives the focus back", (await more.getAttribute("aria-expanded")) === "false" && (await more.evaluate((button) => button === document.activeElement)));

    // The words lie over the picture on wide screens. They must not keep the mouse from the bowls.
    await page.getByRole("button", { name: "Kashmiri Mamra Almonds", exact: true }).first().click();
    const bowl = page.getByRole("dialog", { name: "Kashmiri Mamra Almonds" });
    await bowl.waitFor();
    check("a mouse can open a bowl in the picture", true);
    await page.keyboard.press("Escape");

    // The journey: the scene stays on the screen while the page scrolls, and stops at every place.
    const scene = page.locator("#origins");
    const go = (part) => page.evaluate((part) => {
      const section = document.querySelector("#origins"), stage = section.querySelector("[style*='--cam']");
      window.scrollTo({ top: section.getBoundingClientRect().top + scrollY - parseFloat(getComputedStyle(stage).top) + part * (section.offsetHeight - stage.offsetHeight), behavior: "instant" });
      return new Promise((done) => setTimeout(() => done(Math.round(stage.getBoundingClientRect().top)), 250));
    }, part);
    const tops = [await go(0)];
    const first = await scene.getByRole("tab", { selected: true }).innerText();
    tops.push(await go(0.5), await go(1));
    const last = await scene.getByRole("tab", { selected: true }).innerText();
    check("scrolling travels from the valley to the last place", new Set(tops).size === 1 && /Kashmir|Budgam/.test(first) && first !== last, [tops, first, last]);
    await go(0);
    await scene.getByRole("tab").nth(1).click();
    await page.waitForFunction(() => document.querySelectorAll("#origins [role=tab]")[1].getAttribute("aria-selected") === "true");
    await page.waitForTimeout(900);
    const sign = await scene.getByRole("tab").nth(1).boundingBox();
    check("a tap on a sign travels there", Math.abs(sign.x + sign.width / 2 - DESKTOP.width / 2) < 40, sign);
    check("and shows what grows there", await scene.getByRole("tabpanel").getByRole("link").isVisible());
    // The browser gives the focus back to the last sign when someone returns from another tab.
    await go(1);
    const left = await page.evaluate(() => { const sign = document.activeElement; sign.blur(); const y = scrollY; sign.focus({ preventScroll: true }); return y; });
    await page.waitForTimeout(500);
    check("coming back to the tab does not move the page", Math.abs((await page.evaluate(() => scrollY)) - left) < 3 && left > 0);
  });

  const nextPerson = visitor("two people on one phone", PHONE, async (page, context) => {
    await signIn(context);
    await page.addInitScript(() => localStorage.setItem("df_cookie_consent", "essential"));
    const [bought] = products;
    const row = { id: bought.id, slug: bought.slug, name: bought.name, category: bought.category, variant_id: 1, price: 40000, weight: 250, weight_unit: "g" };
    let asked = 0;
    // The first person has earlier orders. For the next one the list cannot be read.
    await page.route(/\/api\/recommendations\?type=reorder/, (route) => (++asked === 1 ? route.fulfill({ json: { recommendations: [row] } }) : route.fulfill({ status: 500, json: {} })));
    await page.goto(base);
    const again = page.getByRole("heading", { name: "Buy again" });
    await again.waitFor();
    await page.getByRole("button", { name: "Menu", exact: true }).click();
    await page.getByRole("button", { name: "Sign out" }).click();
    await again.waitFor({ state: "detached" });
    const answer = page.waitForResponse(/\/api\/recommendations\?type=reorder/);
    await page.getByRole("button", { name: "Sign in" }).last().click();
    await answer;
    await page.waitForTimeout(300);
    check("the next person never sees what the last one bought", asked === 2 && (await again.count()) === 0, asked);
  });

  const calmLanding = visitor("landing page with less movement", PHONE, async (page) => {
    await page.goto(base);
    const scene = page.locator("#origins");
    const hidden = await page.evaluate(() => [...document.querySelectorAll("h1, h2, main a, main button")].filter((el) => el.checkVisibility() && !el.checkVisibility({ opacityProperty: true })).length);
    check("nothing waits for a movement", hidden === 0 && (await page.getByRole("heading", { level: 1 }).isVisible()), hidden);
    check("the journey does not hold the page", await scene.evaluate((section) => section.offsetHeight < innerHeight * 1.2));
    const sign = scene.getByRole("tab").nth(1);
    await scene.getByRole("tab").first().focus();
    await page.keyboard.press("ArrowRight");
    await page.waitForFunction(() => document.querySelectorAll("#origins [role=tab]")[1].getAttribute("aria-selected") === "true");
    const place = await sign.boundingBox();
    check("a sign still moves the scene, with the keyboard too", Math.abs(place.x + place.width / 2 - PHONE.width / 2) < 20, place);
  }, { reducedMotion: "reduce" });

  await Promise.all([buys, losesConnection, closesWindow, twoTabs, changesMind, quick, soldOut, browses, usesControls, landing, wideLanding, nextPerson, calmLanding, admin]);

  // After the others, because it changes the home page for everybody.
  await visitor("festivals", PHONE, async (page, context) => {
    await context.request.post(`${base}/api/admin/login`, { data: ADMIN });
    await page.goto(`${base}/admin/festivals`);
    check("the festival page fits a phone", await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    await page.getByRole("radiogroup", { name: "Diwali and Bhai Dooj" }).getByRole("radio", { name: "On", exact: true }).click();
    await page.getByText("On the shop now: Diwali and Bhai Dooj").waitFor();

    await page.goto(base);
    await page.reload(); // the first visit may still get the kept page
    check("the festival is on the home page", await page.getByRole("heading", { level: 1, name: "Light the lamps, pass the bowl" }).isVisible());
    check("and its greeting at the top", await page.getByText("Happy Diwali").first().isVisible());

    await page.getByRole("button", { name: "Kashmiri Mamra Almonds", exact: true }).click();
    const bowl = page.getByRole("dialog", { name: "Kashmiri Mamra Almonds" });
    await bowl.getByRole("button", { name: /^Add Kashmiri Mamra Almonds/ }).click();
    check("a bowl in the picture opens the product and adds it", (await bowl.getByRole("group", { name: /^Quantity/ }).innerText()).includes("1"));
    await page.keyboard.press("Escape");

    await page.getByRole("button", { name: "Stop the movement" }).click();
    check("the decoration can be stopped", (await page.locator("[data-still] *").evaluateAll((all) => all.filter((el) => el.getAnimations().some((a) => a.playState === "running")).length)) === 0);

    await page.getByRole("button", { name: "Part 1: Mamra Almonds" }).click();
    await page.getByRole("group", { name: "Fill part 1" }).getByRole("button", { name: "Walnuts" }).click();
    await page.getByRole("link", { name: "Ask for a price" }).click();
    await page.waitForURL(/\/gifting\?inside=/);
    await page.waitForFunction(() => [...document.querySelectorAll("textarea")].some((field) => field.value.includes("Walnuts (2 parts)")));
    check("a box put together at home arrives in the gift form", true);

    await page.goto(`${base}/admin/festivals`);
    await page.getByRole("switch", { name: "Festival banners" }).click();
    await page.getByText("All off. The shop shows its usual page.").waitFor();
    await page.goto(base);
    await page.reload();
    check("one switch takes every banner away", await page.getByRole("heading", { level: 1, name: "Walnuts and almonds from the Kashmir valley" }).isVisible());

    const saved = page.waitForEvent("download");
    await page.goto(`${base}/admin/orders`);
    await page.getByRole("button", { name: "Export" }).click();
    check("the admin's export is a real file", /^valleynuts-orders-.*\.csv$/.test((await saved).suggestedFilename()));
  });
  await browser.close();
  return report;
}
