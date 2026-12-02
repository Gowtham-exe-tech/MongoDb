# ShopSphere MongoDB POC

Node.js (ES Modules) + native MongoDB driver. Local MongoDB or Atlas, nested documents, CRUD, aggregation, indexes, explain, benchmark, failure handling.

## Run order (Windows PowerShell)
```powershell
npm install
copy .env.example .env          # already done in this zip
Get-Service MongoDB             # local: should be Running (Start-Service MongoDB if not)
npm run test:connection
npm run seed                    # safe to re-run, uses upserts
npm run explain                 # BEFORE indexes: both plans are COLLSCAN
npm run crud                    # deletes one order, run npm run seed afterwards to restore it
npm run indexes
npm run explain                 # AFTER indexes: compare docsExamined vs nReturned
npm run queries
npm run benchmark
npm run failure
```

## Switch to Atlas
In `.env` set `DB_ENV=atlas` and `MONGODB_ATLAS_URI=mongodb+srv://user:password@cluster.../`. In Atlas add a database user and put your IP in Network Access. Special characters in the password must be URL encoded. No code changes.

## Notes
- seed: `bulkWrite` sends many operations in one round trip. `updateOne` with `upsert: true` updates the document if the filter matches, inserts it if not. Stable keys (`customerCode`, `orderNumber`) make re-running safe. Seeding never deletes anything, because wiping data by default is dangerous on a real database. Re-seeding also resets whatever `crud` changed.
- Reporting month for revenue = order `createdAt` (UTC).
- Category revenue is net: price x quantity x (1 - discount/100).
- Regional sales uses the shipping address snapshot stored on the order. A `$lookup` into `users.addresses` would repeat an order once per address.
- `$facet` runs several sub pipelines on one input in a single command, good for dashboards.
- Indexes: `unique` blocks duplicates, compound indexes follow the query's equality-then-sort/range order, multikey indexes are made automatically on array fields (a compound index may include only one array field). Each index costs storage and slows writes, so check with `explain` that it is really used.
- explain: COLLSCAN = read every document, IXSCAN = walk an index, FETCH = load documents found via the index. `totalDocsExamined` far above `nReturned` means wasted work. An index can still be slow if it is not selective (e.g. matches most of the collection) or if a sort still needs memory.
- benchmark: times are client observed (network + driver + server). Median ignores outliers, one run proves nothing, Atlas adds network latency, and 500 orders cannot show production scale.
- failure: `serverSelectionTimeoutMS` is how long the driver searches for an available server before throwing. In production catch it, log it, return a clean 503 or retry with backoff, and never let the app hang.

## Compass filters
users
```
{ "addresses.city": "Erode" }
{ "account.status": "active", "account.tier": "gold" }
{ "preferences.preferredCategories": "electronics" }
```
orders
```
{ "items.category": "electronics" }
{ "customerCode": "CUS-0001" }
{ "payment.status": "paid", "pricing.total": { "$gt": 5000 } }
{ "items": { "$elemMatch": { "category": "electronics", "quantity": { "$gte": 2 } } } }
```
Aggregations tab: paste the array returned by any function in `analyticsQueries.js`. Explain tab: run a filter and click Explain. Indexes tab: shows indexes after `npm run indexes`.
