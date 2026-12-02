// functions return the pipeline arrays, each one runs on the collection named in its comment
// A (users): active gold/platinum customers who allow email
export function getCustomerSegmentationPipeline() {
  return [
    // matching an array field with a plain value checks if the array contains it
    {
      $match: {
        "account.status": "active",
        "account.tier": { $in: ["gold", "platinum"] },
        "preferences.notificationChannels": "email",
      },
    },
    // $map reshapes every address so only the needed fields stay
    {
      $project: {
        _id: 0,
        customerCode: 1,
        fullName: { $concat: ["$name.firstName", " ", "$name.lastName"] },
        email: 1,
        tier: "$account.tier",
        loyaltyPoints: "$account.loyaltyPoints",
        addresses: {
          $map: {
            input: "$addresses",
            as: "address",
            in: {
              type: "$$address.type",
              city: "$$address.city",
              state: "$$address.state",
              isDefault: "$$address.isDefault",
            },
          },
        },
      },
    },
    { $sort: { loyaltyPoints: -1, fullName: 1 } },
    { $limit: 10 },
  ];
}
// B (orders): monthly revenue, month = order creation date (createdAt, UTC) everywhere
export function getMonthlyRevenuePipeline() {
  return [
    { $match: { status: "Delivered", "payment.status": "paid" } },
    {
      $group: {
        _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } },
        orderCount: { $sum: 1 },
        totalRevenue: { $sum: "$pricing.total" },
        avgOrderValue: { $avg: "$pricing.total" },
      },
    },
    {
      $project: {
        _id: 0,
        year: "$_id.year",
        month: "$_id.month",
        orderCount: 1,
        totalRevenue: { $round: ["$totalRevenue", 2] },
        avgOrderValue: { $round: ["$avgOrderValue", 2] },
      },
    },
    { $sort: { year: 1, month: 1 } },
  ];
}
// C (orders): category sales, net revenue = price * qty * (1 - discount/100)
export function getCategoryAnalyticsPipeline() {
  return [
    { $match: { "payment.status": "paid", status: { $ne: "Cancelled" } } },
    // after $unwind there is one document per item, the order fields are copied onto each
    { $unwind: "$items" },
    {
      $group: {
        _id: "$items.category",
        unitsSold: { $sum: "$items.quantity" },
        grossRevenue: {
          $sum: { $multiply: ["$items.unitPrice", "$items.quantity"] },
        },
        netRevenue: {
          $sum: {
            $multiply: [
              "$items.unitPrice",
              "$items.quantity",
              { $subtract: [1, { $divide: ["$items.discountPercent", 100] }] },
            ],
          },
        },
        orderNumbers: { $addToSet: "$orderNumber" },
      },
    },
    // $addToSet removed duplicates so the size is the unique order count
    {
      $project: {
        _id: 0,
        category: "$_id",
        unitsSold: 1,
        grossRevenue: { $round: ["$grossRevenue", 2] },
        netRevenue: { $round: ["$netRevenue", 2] },
        uniqueOrders: { $size: "$orderNumbers" },
      },
    },
    { $sort: { netRevenue: -1 } },
  ];
}
// D (orders): customer lifetime value, only paid orders count as spending
export function getCustomerLifetimeValuePipeline() {
  return [
    { $match: { "payment.status": "paid" } },
    {
      $group: {
        _id: "$customerCode",
        totalSpending: { $sum: "$pricing.total" },
        orderCount: { $sum: 1 },
        avgOrderValue: { $avg: "$pricing.total" },
        lastOrderDate: { $max: "$createdAt" },
      },
    },
    // lookup after the group so it runs 50 times, not 500
    {
      $lookup: {
        from: "users",
        localField: "_id",
        foreignField: "customerCode",
        as: "customer",
      },
    },
    { $unwind: "$customer" },
    {
      $project: {
        _id: 0,
        customerCode: "$_id",
        customerName: {
          $concat: ["$customer.name.firstName", " ", "$customer.name.lastName"],
        },
        tier: "$customer.account.tier",
        totalSpending: { $round: ["$totalSpending", 2] },
        orderCount: 1,
        avgOrderValue: { $round: ["$avgOrderValue", 2] },
        lastOrderDate: 1,
      },
    },
    { $sort: { totalSpending: -1 } },
    { $limit: 10 },
  ];
}
// E (orders): sales by city using the address snapshot saved on the order
// no $lookup on purpose: joining to users.addresses would repeat an order once per address
export function getRegionalSalesPipeline() {
  return [
    { $match: { "payment.status": "paid", status: { $ne: "Cancelled" } } },
    {
      $group: {
        _id: "$shipping.address.city",
        orderCount: { $sum: 1 },
        totalRevenue: { $sum: "$pricing.total" },
        customers: { $addToSet: "$customerCode" },
      },
    },
    {
      $project: {
        _id: 0,
        city: "$_id",
        orderCount: 1,
        totalRevenue: { $round: ["$totalRevenue", 2] },
        uniqueCustomers: { $size: "$customers" },
      },
    },
    { $sort: { totalRevenue: -1 } },
  ];
}
// F (orders): admin dashboard, $facet runs 4 sub pipelines on the same input in one command
export function getAdminDashboardPipeline() {
  return [
    {
      $facet: {
        ordersByStatus: [
          { $group: { _id: "$status", count: { $sum: 1 } } },
          { $sort: { count: -1 } },
        ],
        paidRevenue: [
          { $match: { "payment.status": "paid" } },
          {
            $group: {
              _id: null,
              totalRevenue: { $sum: "$pricing.total" },
              paidOrders: { $sum: 1 },
            },
          },
          {
            $project: {
              _id: 0,
              totalRevenue: { $round: ["$totalRevenue", 2] },
              paidOrders: 1,
            },
          },
        ],
        recentOrders: [
          { $sort: { createdAt: -1 } },
          { $limit: 5 },
          {
            $project: {
              _id: 0,
              orderNumber: 1,
              customerCode: 1,
              status: 1,
              total: "$pricing.total",
              createdAt: 1,
            },
          },
        ],
        paymentIssues: [
          { $match: { "payment.status": "failed" } },
          { $sort: { createdAt: -1 } },
          { $limit: 10 },
          {
            $project: {
              _id: 0,
              orderNumber: 1,
              customerCode: 1,
              method: "$payment.method",
              total: "$pricing.total",
              createdAt: 1,
            },
          },
        ],
      },
    },
  ];
}
