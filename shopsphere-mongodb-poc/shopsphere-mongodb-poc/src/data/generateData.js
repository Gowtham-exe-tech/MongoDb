// seeded random so the same data comes out every run
function createRandom(seed) {
  let state = seed;
  return function random() {
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// fixed "today" so dates do not change between runs
const referenceDate = new Date("2026-11-30T00:00:00Z");
const dayMs = 86400000;
const hourMs = 3600000;
const firstNames = [
  "Arun",
  "Divya",
  "Karthik",
  "Priya",
  "Suresh",
  "Meena",
  "Vignesh",
  "Lakshmi",
  "Rahul",
  "Anitha",
  "Dinesh",
  "Kavya",
  "Manoj",
  "Sneha",
  "Ganesh",
  "Nithya",
  "Prakash",
  "Swathi",
  "Harish",
  "Deepa",
];
const lastNames = [
  "Kumar",
  "Raj",
  "Sharma",
  "Iyer",
  "Nair",
  "Reddy",
  "Pillai",
  "Das",
  "Singh",
  "Menon",
  "Gupta",
  "Patel",
  "Krishnan",
  "Subramani",
  "Natarajan",
  "Murugan",
  "Balan",
  "Rao",
  "Shetty",
  "Varma",
];
const cities = [
  ["Coimbatore", "Tamil Nadu", "641001"],
  ["Erode", "Tamil Nadu", "638001"],
  ["Chennai", "Tamil Nadu", "600001"],
  ["Madurai", "Tamil Nadu", "625001"],
  ["Salem", "Tamil Nadu", "636001"],
  ["Bengaluru", "Karnataka", "560001"],
  ["Hyderabad", "Telangana", "500001"],
  ["Kochi", "Kerala", "682001"],
  ["Mumbai", "Maharashtra", "400001"],
  ["Delhi", "Delhi", "110001"],
];
const streets = [
  "Main Road",
  "Park Street",
  "Gandhi Nagar",
  "Lake View Road",
  "Temple Street",
  "Market Road",
  "Station Road",
  "Anna Salai",
];
const categories = [
  "electronics",
  "fashion",
  "home",
  "books",
  "sports",
  "beauty",
];
const tagPool = [
  "premium",
  "electronics",
  "frequent-buyer",
  "new-customer",
  "discount-hunter",
  "fashion-lover",
];
const products = [
  ["PROD-001", "Wireless Keyboard", "electronics", 1500],
  ["PROD-002", "Wireless Mouse", "electronics", 500],
  ["PROD-003", "Bluetooth Headphones", "electronics", 2500],
  ["PROD-004", "Smart Watch", "electronics", 4500],
  ["PROD-005", "Cotton T-Shirt", "fashion", 600],
  ["PROD-006", "Denim Jeans", "fashion", 1800],
  ["PROD-007", "Running Shoes", "sports", 3200],
  ["PROD-008", "Yoga Mat", "sports", 900],
  ["PROD-009", "Table Lamp", "home", 750],
  ["PROD-010", "Cookware Set", "home", 2800],
  ["PROD-011", "JavaScript Handbook", "books", 450],
  ["PROD-012", "Database Design Guide", "books", 650],
  ["PROD-013", "Face Serum", "beauty", 1200],
  ["PROD-014", "Perfume", "beauty", 2200],
  ["PROD-015", "Laptop Backpack", "fashion", 1400],
];
const couriers = ["BlueDart", "Delhivery", "DTDC", "India Post"];
const paymentMethods = [
  "UPI",
  "Credit Card",
  "Debit Card",
  "Net Banking",
  "COD",
];
// which timeline steps each order status has gone through
const statusSteps = {
  Placed: ["placed"],
  Processing: ["placed", "processing"],
  Shipped: ["placed", "processing", "shipped"],
  Delivered: ["placed", "processing", "shipped", "delivered"],
  Cancelled: ["placed", "cancelled"],
};
const stepMessages = {
  placed: "Order placed",
  processing: "Order is being packed",
  shipped: "Order shipped",
  delivered: "Order delivered",
  cancelled: "Order cancelled",
};
const shippingStatusMap = {
  Placed: "pending",
  Processing: "processing",
  Shipped: "in_transit",
  Delivered: "delivered",
  Cancelled: "cancelled",
};
function pick(random, list) {
  return list[Math.floor(random() * list.length)];
}
function randomInt(random, min, max) {
  return min + Math.floor(random() * (max - min + 1));
}
// picks "count" different items from the list
function pickMany(random, list, count) {
  const pool = [...list];
  const chosen = [];
  while (chosen.length < count && pool.length > 0)
    chosen.push(pool.splice(Math.floor(random() * pool.length), 1)[0]);
  return chosen;
}
function round2(value) {
  return Math.round(value * 100) / 100;
}
function padNumber(value, size) {
  return String(value).padStart(size, "0");
}
function daysAgo(days) {
  return new Date(referenceDate.getTime() - days * dayMs);
}
function buildAddress(type, cityRow, random, isDefault) {
  return {
    type,
    street: `${randomInt(random, 1, 99)} ${pick(random, streets)}`,
    city: cityRow[0],
    state: cityRow[1],
    country: "India",
    postalCode: cityRow[2],
    isDefault,
  };
}
export function generateUsers(count = 50) {
  const random = createRandom(1001);
  const users = [];
  for (let i = 1; i <= count; i++) {
    const firstName = pick(random, firstNames);
    const lastName = pick(random, lastNames);
    const tierRoll = random();
    const statusRoll = random();
    const tier =
      tierRoll < 0.3
        ? "bronze"
        : tierRoll < 0.6
          ? "silver"
          : tierRoll < 0.85
            ? "gold"
            : "platinum";
    const status =
      statusRoll < 0.8
        ? "active"
        : statusRoll < 0.92
          ? "inactive"
          : "suspended";
    const devices = [];
    const deviceCount = randomInt(random, 1, 2);
    for (let d = 1; d <= deviceCount; d++)
      devices.push({
        deviceId: `DEVICE-${padNumber(i, 4)}-${d}`,
        type: pick(random, ["mobile", "laptop", "tablet"]),
        lastActiveAt: daysAgo(randomInt(random, 0, 30)),
      });
    users.push({
      customerCode: `CUS-${padNumber(i, 4)}`,
      name: { firstName, lastName },
      email: `${firstName.toLowerCase()}.${lastName.toLowerCase()}${i}@example.test`,
      phone: `+9198${10000000 + randomInt(random, 0, 89999999)}`,
      profile: {
        dateOfBirth: new Date(
          Date.UTC(
            randomInt(random, 1975, 2004),
            randomInt(random, 0, 11),
            randomInt(random, 1, 28),
          ),
        ),
        language: pick(random, ["English", "Tamil", "Hindi", "Telugu"]),
        tags: pickMany(random, tagPool, randomInt(random, 2, 3)),
      },
      addresses: [
        buildAddress("billing", pick(random, cities), random, true),
        buildAddress("shipping", pick(random, cities), random, false),
      ],
      preferences: {
        preferredCategories: pickMany(random, categories, 2),
        notificationChannels: pickMany(
          random,
          ["email", "sms", "push"],
          randomInt(random, 1, 3),
        ),
      },
      devices,
      account: {
        status,
        tier,
        loyaltyPoints: randomInt(random, 0, 5000),
        createdAt: daysAgo(randomInt(random, 400, 900)),
      },
    });
  }
  return users;
}
function pickOrderStatus(random) {
  const roll = random();
  if (roll < 0.5) return "Delivered";
  if (roll < 0.65) return "Shipped";
  if (roll < 0.75) return "Processing";
  if (roll < 0.85) return "Placed";
  return "Cancelled";
}
// payment status has to make sense for the order status
function pickPaymentStatus(random, status) {
  if (status === "Delivered" || status === "Shipped" || status === "Processing")
    return "paid";
  const roll = random();
  if (status === "Placed") return roll < 0.8 ? "pending" : "failed";
  return roll < 0.4 ? "refunded" : roll < 0.7 ? "failed" : "pending";
}
export function generateOrders(users, count = 500) {
  const random = createRandom(2002);
  const orders = [];
  const orderCounters = {};
  for (let i = 1; i <= count; i++) {
    const user = pick(random, users);
    orderCounters[user.customerCode] =
      (orderCounters[user.customerCode] || 0) + 1;
    const orderNumber = `ORD-${user.customerCode.slice(4)}-${padNumber(orderCounters[user.customerCode], 3)}`;
    const status = pickOrderStatus(random);
    const paymentStatus = pickPaymentStatus(random, status);
    // old dates only for finished orders so timelines never go past the reference date
    const finished = status === "Delivered" || status === "Cancelled";
    const createdAt = new Date(
      daysAgo(
        finished ? randomInt(random, 8, 364) : randomInt(random, 3, 10),
      ).getTime() +
        randomInt(random, 0, 23) * hourMs,
    );
    const chosenProducts = pickMany(random, products, randomInt(random, 1, 4));
    const items = chosenProducts.map((product) => ({
      productId: product[0],
      name: product[1],
      category: product[2],
      unitPrice: product[3],
      quantity: randomInt(random, 1, 3),
      discountPercent: pick(random, [0, 5, 10, 15, 20]),
    }));
    // totals are always calculated from the items
    const subtotal = items.reduce(
      (sum, item) => sum + item.unitPrice * item.quantity,
      0,
    );
    const discount = round2(
      items.reduce(
        (sum, item) =>
          sum + (item.unitPrice * item.quantity * item.discountPercent) / 100,
        0,
      ),
    );
    const afterDiscount = subtotal - discount;
    const shipping = afterDiscount >= 5000 ? 0 : 50;
    const tax = round2(afterDiscount * 0.18);
    const total = round2(afterDiscount + shipping + tax);
    const timeline = [];
    let stepTime = createdAt.getTime();
    statusSteps[status].forEach((stepName, index) => {
      if (index > 0) stepTime += randomInt(random, 6, 30) * hourMs;
      timeline.push({
        status: stepName,
        message: stepMessages[stepName],
        createdAt: new Date(stepTime),
      });
    });
    const shippedOut = status === "Shipped" || status === "Delivered";
    const shippingAddress = user.addresses.find(
      (address) => address.type === "shipping",
    );
    orders.push({
      orderNumber,
      customerCode: user.customerCode,
      items,
      pricing: { subtotal, discount, shipping, tax, total, currency: "INR" },
      payment: {
        method: pick(random, paymentMethods),
        status: paymentStatus,
        transactionId:
          paymentStatus === "pending" ? null : `TXN-${padNumber(i, 5)}`,
      },
      // snapshot of the address at order time, so later user edits do not change old orders
      shipping: {
        address: {
          city: shippingAddress.city,
          state: shippingAddress.state,
          country: shippingAddress.country,
        },
        courier: pick(random, couriers),
        trackingNumber: shippedOut ? `TRACK-${padNumber(i, 5)}` : null,
        status: shippingStatusMap[status],
      },
      timeline,
      status,
      createdAt,
      updatedAt: new Date(stepTime),
    });
  }
  return orders;
}
