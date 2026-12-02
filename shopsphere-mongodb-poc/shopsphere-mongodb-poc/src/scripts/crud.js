import { connectDB, closeDB } from "../config/database.js";
// prints a result or says nothing matched
function show(title, result) {
  console.log(`\n=== ${title} ===`);
  if (result === null || (Array.isArray(result) && result.length === 0))
    console.log("No document matched");
  else console.dir(result, { depth: null });
}
async function runCrud() {
  try {
    const db = await connectDB();
    const users = db.collection("users");
    const orders = db.collection("orders");
    const targetCode = "CUS-0001";
    // READ: dot notation reaches into the addresses array of objects
    show(
      "Users with an address in Erode",
      await users
        .find(
          { "addresses.city": "Erode" },
          {
            projection: {
              _id: 0,
              customerCode: 1,
              email: 1,
              "addresses.city": 1,
            },
          },
        )
        .limit(5)
        .toArray(),
    );
    // READ: matches if any item in the items array has this category
    show(
      "Orders containing electronics",
      await orders
        .find(
          { "items.category": "electronics" },
          {
            projection: { _id: 0, orderNumber: 1, "items.name": 1, status: 1 },
          },
        )
        .limit(5)
        .toArray(),
    );
    show(
      `Orders of ${targetCode}`,
      await orders
        .find(
          { customerCode: targetCode },
          {
            projection: {
              _id: 0,
              orderNumber: 1,
              status: 1,
              "pricing.total": 1,
            },
          },
        )
        .sort({ createdAt: -1 })
        .toArray(),
    );
    show(
      "Active gold users",
      await users
        .find(
          { "account.status": "active", "account.tier": "gold" },
          {
            projection: {
              _id: 0,
              customerCode: 1,
              "account.tier": 1,
              "account.status": 1,
            },
          },
        )
        .limit(5)
        .toArray(),
    );
    // UPDATE: $inc adds to a nested number without reading it first
    show(
      "Loyalty points +100",
      await users.findOneAndUpdate(
        { customerCode: targetCode },
        { $inc: { "account.loyaltyPoints": 100 } },
        {
          returnDocument: "after",
          projection: { _id: 0, customerCode: 1, "account.loyaltyPoints": 1 },
        },
      ),
    );
    // UPDATE: $addToSet only adds the tag if it is not already there
    show(
      "Tag added",
      await users.findOneAndUpdate(
        { customerCode: targetCode },
        { $addToSet: { "profile.tags": "vip-2026" } },
        {
          returnDocument: "after",
          projection: { _id: 0, customerCode: 1, "profile.tags": 1 },
        },
      ),
    );
    // UPDATE: the filter finds the array element, $ points to that same element in the update
    show(
      "Device lastActiveAt updated",
      await users.findOneAndUpdate(
        { customerCode: targetCode, "devices.deviceId": "DEVICE-0001-1" },
        { $set: { "devices.$.lastActiveAt": new Date() } },
        {
          returnDocument: "after",
          projection: { _id: 0, customerCode: 1, devices: 1 },
        },
      ),
    );
    const targetOrder = await orders.findOne(
      { customerCode: targetCode },
      { sort: { orderNumber: 1 } },
    );
    if (!targetOrder) {
      console.log(`\n${targetCode} has no orders, run npm run seed first`);
      return;
    }
    const orderNumber = targetOrder.orderNumber;
    show(
      `Order ${orderNumber} status`,
      await orders.findOneAndUpdate(
        { orderNumber },
        { $set: { status: "Shipped", updatedAt: new Date() } },
        {
          returnDocument: "after",
          projection: { _id: 0, orderNumber: 1, status: 1, updatedAt: 1 },
        },
      ),
    );
    // $push always appends, so running this twice adds two events
    show(
      "Timeline event pushed",
      await orders.findOneAndUpdate(
        { orderNumber },
        {
          $push: {
            timeline: {
              status: "shipped",
              message: "Order handed to courier",
              createdAt: new Date(),
            },
          },
          $set: { updatedAt: new Date() },
        },
        {
          returnDocument: "after",
          projection: { _id: 0, orderNumber: 1, timeline: 1 },
        },
      ),
    );
    // a filter that matches nothing gives null, not an error
    show(
      "Update on a missing order",
      await orders.findOneAndUpdate(
        { orderNumber: "ORD-NOPE" },
        { $set: { status: "Shipped" } },
        { returnDocument: "after" },
      ),
    );
    // DELETE: destructive, run npm run seed afterwards to bring the order back
    const deleteResult = await orders.deleteOne({ orderNumber });
    console.log(`\n=== Delete ${orderNumber} ===`);
    console.log(
      deleteResult.deletedCount === 1
        ? "Deleted 1 order. Run npm run seed to restore it."
        : "No order matched, nothing deleted",
    );
  } catch (error) {
    console.error("CRUD failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}
runCrud();
