# Phase 1 MongoDB Environment Setup, Connectivity and Performance Testing

- Where the database server is running.
- How the application finds and connects to that server.
- How connection details are managed without hardcoding them.
- How data is inserted and retrieved.
- How to measure database operation time.
- What happens when the database or network becomes unavailable(FAILURES).
- Which environment is suitable for development, testing, staging and
  production.

## Example

Consider an e-commerce platform called **ShopSphere**. Customers create
accounts, sign in, update their profile and place orders. 

Architecture:

```text
Customer browser / mobile app
          |
          | HTTPS request
          v
     Load balancer
          |
          v
 Node.js / Express API
          |
          | MongoDB driver
          v
 MongoDB database
```

During development, the Node.js API can connect to MongoDB running on
the same computer. In a deployed environment, the API may connect to a
MongoDB Atlas cluster hosted in the cloud.

The application code should not need to be rewritten when the database
location changes. Only the environment configuration should change.

`users` collection stores sample customer records. 

```javascript
{
  name: "Arun Kumar",
  email: "arun@example.com",
  age: 28,
  role: "customer",
  status: "active",
  createdAt: new Date()
}
```

## Local MongoDB and cloud MongoDB

* MongoDB is a document database. 
* It stores records as BSON documents inside collections. 
* A collection is similar to a table in a relational database, while a document is similar to a row, but MongoDB documents
can contain nested objects and arrays.

### Local deployment

A local deployment means the MongoDB server process runs on the
developer's own computer.

For example:

```text
Node.js application
       |
       | mongodb://127.0.0.1:27017
       v
MongoDB server on my computer
       |
       v
Local database files
```

The address `127.0.0.1` refers to the same computer. The default MongoDB
port is `27017`.

**Why use local MongoDB?**

- Development can continue without depending on an internet
  connection.
- Database requests usually have low network latency because the
  application and database are on the same machine.
- It is convenient for experimenting with collections, indexes,
  queries and schema changes.
- It avoids cloud usage costs for ordinary local development.
- Test data can be created and deleted without affecting a shared
  environment.

**Limitations**

- The database is normally available only on that computer unless it
  is deliberately configured for remote access.
- Other developers do not automatically share the same database.
- The developer is responsible for local service health, storage and
  backups.
- Local performance does not represent cloud production performance.
- A computer failure can make the local database unavailable.



Note: Local is not automatically better for every test, and Atlas is not
automatically faster or slower. Performance depends on the workload,
machine resources, cluster tier, region, indexes, connection reuse,
network quality and data size.

## Install and verify MongoDB locally

The local MongoDB installation has two important parts:

- **MongoDB Server (`mongod`)** --- the database server process. It
  listens for connections and reads or writes database data.
- **MongoDB Shell (`mongosh`)** --- the command-line client used to
  connect to MongoDB and execute commands.

MongoDB Compass is a separate graphical application and is covered in
the next section.

### Check the MongoDB service

On Windows, MongoDB may be installed as a Windows service. PowerShell
can be used to inspect it:

```powershell
Get-Service MongoDB
```

If the service is installed and the current account has permission, it
can be started with an elevated PowerShell window:

```powershell
Start-Service MongoDB
```

To inspect its status:

```powershell
Get-Service MongoDB
```

To stop it, use an elevated PowerShell window:

```powershell
Stop-Service MongoDB
```
Note:
A permission error such as `Cannot open MongoDB service` does not
necessarily mean MongoDB is broken. It can mean PowerShell was not
opened with administrator privileges, the service name is different, or
the current account does not have permission. Check the service before
trying to stop or reinstall anything.

If MongoDB was installed without registering a Windows service, it may
need to be started using the installed `mongod.exe` and a configured
data directory. Do not start a second server on the same port while the
service is already running.

### 4.2 Verify MongoDB Shell

Run:

```powershell
mongosh --version
```

Then connect to the local server:

```powershell
mongosh "mongodb://127.0.0.1:27017"
```

If the connection succeeds, the shell prompt appears. This confirms that
the shell can reach a MongoDB server at that address.

**shell commands:**

```javascript
show dbs
db
```

`show dbs` lists databases that currently contain data.
`db` displays the current database context.

* Select the database for this phase:
```javascript
use shopsphere
```

* Create or select the users collection:
```javascript
db.createCollection("users");
```

If the collection already exists, MongoDB reports that it already
exists. That is not a problem.

```javascript
db.users.insertOne({
  name: "Arun Kumar",
  email: "arun@example.com",
  age: 28,
  role: "customer",
  status: "active",
  createdAt: new Date(),
});
```

Read the inserted document:
```javascript
db.users.find();
```

Format the result for easier reading:
```javascript
db.users.find().pretty();
```

Count documents:
```javascript
db.users.countDocuments();
```

### Understand the local connection string

```text
mongodb://127.0.0.1:27017
```

- `mongodb://` --- MongoDB connection scheme.
- `127.0.0.1` --- the local computer.
- `27017` --- the default MongoDB port.

A database can be included in the URI:

```text
mongodb://127.0.0.1:27017/shopsphere
```

The application can also select the database separately in its MongoDB
client code.

## Connect using MongoDB Compass

MongoDB Compass is a graphical user interface for exploring and workingwith MongoDB databases. It is useful when I want to inspect documents,
run filters, view indexes or understand a collection without typing every command in the shell.

Open Compass and create a new connection using:

```text
mongodb://127.0.0.1:27017
```

Connect to the server and open the `shopsphere` database. Select the
`users` collection to inspect the sample document.

### Common Compass operations

**View documents**

Open the `users` collection. Compass displays the documents stored in
it.

**Filter documents**

Use a filter such as:
```javascript
{
  status: "active";
}
```
This returns users whose status is `active`.


Filter by age:
```javascript
{
  age: {
    $gte: 18;
  }
}
```
This returns users whose age is greater than or equal to 18.

Combine conditions:
```javascript
{
  status: "active",
  age: { $gte: 18 }
}
```
Basically perform **and** comparison here

**Sort documents**
```javascript
{
  createdAt: -1;
}
```
`-1` means descending order, so newer dates appear first. `1` means
ascending order.

**Limit results**
Set the limit to `10` to inspect only ten matching documents. 

**Insert a document**
Compass provides an insert-document option. A document can be entered in
JSON-like format:

```javascript
{
  name: "Meena Raj",
  email: "meena@example.com",
  age: 25,
  role: "customer",
  status: "active",
  createdAt: { "$date": "2026-12-01T00:00:00.000Z" }
}
```
Compass uses Extended JSON for certain BSON types. The exact date
representation may differ depending on the insert editor.

**Update a document**

Filter:

```javascript
{
  email: "meena@example.com";
}
```

Update:

```javascript
{
  $set: {
    status: "inactive";
  }
}
```

**Delete a document**

Filter for the exact document and use the delete action. Be careful with
delete operations. An empty filter can match every document in a
collection.

### Shell, Compass and application responsibilities

These tools connect to the same MongoDB server, but they are used for
different work:


* `mongosh` Run commands, inspect data and test
queries

* MongoDB Compass Visually inspect documents, filters
and indexes

* Node.js MongoDB driver Let backend application code read
and write data

## Create a MongoDB Atlas cluster

Atlas provides a cloud-hosted MongoDB deployment. The setup has several
security-related steps. A cluster existing in the Atlas dashboard does
not automatically mean that every application can connect to it.

### Create the cluster

1.  Sign in to MongoDB Atlas.
2.  Create or select a project.
3.  Create a cluster using an appropriate available provider, region and
    tier.
4.  Wait until the deployment is ready.
5.  Open the cluster's connection options.

The selected region matters. An application server and database deployed
in distant regions can experience additional latency.

### Configure database access

Create a database user with a strong password.

This database user is different from the Atlas account used to sign in
to the Atlas website.

For a real application, follow least privilege:

- Give the application only the database permissions it needs.
- Avoid using an administrator account from application code.
- Use separate credentials for development, staging and production.
- Rotate credentials when required and revoke credentials that are no
  longer used.

### Configure network access

Atlas restricts which network addresses can connect to a cluster.

For local development, add the current public IP address of the
development machine to the project's IP access list.

Avoid leaving `0.0.0.0/0` enabled as a permanent production setting. It
allows connection attempts from any IP address, although authentication
is still required. Use tightly controlled network rules and appropriate
infrastructure controls.

If the public IP changes, the local application may stop connecting
until the access list is updated.

### Get the connection string

Choose the connection method for the Node.js driver and copy the URI. It
normally resembles:

```text
mongodb+srv://<username>:<password>@<cluster-host>/shopsphere?retryWrites=true&w=majority
```

Replace the placeholders with the actual database username, password and
cluster hostname.

Do not publish the real connection string in GitHub, screenshots,
documentation shared publicly or application logs. If a real credential
is accidentally exposed, rotate it.

Special characters in a username or password may need URL encoding. Do
not manually guess how to encode them; use a safe URI-encoding approach
for credentials when constructing the URI.

### Verify Atlas connectivity

The Atlas connection string can also be tested with `mongosh`:

```powershell
mongosh "mongodb+srv://<username>:<password>@<cluster-host>/shopsphere"
```

Use the actual URI locally. Do not put a real password into a command
that may be saved in shell history or shared logs.

After connecting:

```javascript
db
show collections
```

Insert and read a test document if needed. Confirm that the database
shown is the intended database, not an unintended default database.

## Connect Node.js to local MongoDB and Atlas

The backend should use the official MongoDB Node.js driver. The driver
handles communication between Node.js and MongoDB.

For this exercise, use a small standalone project:

```text
mongodb-environment-poc/
  src/
    db.js
    seedUsers.js
    fetchUsers.js
  .env
  .gitignore
  package.json
```

### Initialize the project

```powershell
mkdir mongodb-environment-poc
cd mongodb-environment-poc
npm init -y
npm install mongodb dotenv
npm install --save-dev nodemon
```

Enable ES modules in `package.json`:

```json
{
  "type": "module",
  "scripts": {
    "dev": "nodemon src/seedUsers.js",
    "seed": "node src/seedUsers.js",
    "fetch": "node src/fetchUsers.js"
  }
}
```

If `package.json` already contains other fields, keep them and add the
`"type"` and `"scripts"` entries rather than replacing the entire file.

### Configure environment variables

For local MongoDB, create `.env`:

```env
DB_ENV=local
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017
MONGODB_ATLAS_URI=mongodb+srv://<username>:<password>@<cluster-host>/?retryWrites=true&w=majority
DB_NAME=shopsphere
```

For Atlas, change only:

```env
DB_ENV=atlas
```

Keep the actual Atlas URI in the environment file. The placeholder URI
above is not a working connection string.

Add `.env` to `.gitignore`:

```gitignore
node_modules/
.env
```

Environment variables separate configuration from application code. This
makes it possible to use the same code with different databases.

Never commit real credentials. A `.env.example` file can be committed
with placeholder values:

```env
DB_ENV=local
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27017
MONGODB_ATLAS_URI=
DB_NAME=shopsphere
```

### Create the database connection module

`src/db.js`:

```javascript
import { MongoClient } from "mongodb";
import dotenv from "dotenv";

dotenv.config();

const dbEnvironment = process.env.DB_ENV;

const connectionUri =
  dbEnvironment === "atlas"
    ? process.env.MONGODB_ATLAS_URI
    : process.env.MONGODB_LOCAL_URI;

const databaseName = process.env.DB_NAME || "shopsphere";

if (!connectionUri) {
  throw new Error(`MongoDB connection URI is missing for ${dbEnvironment}`);
}

const client = new MongoClient(connectionUri, {
  serverSelectionTimeoutMS: 5000,
  connectTimeoutMS: 10000,
});

let database;

export async function connectDB() {
  if (database) {
    return database;
  }

  await client.connect();

  database = client.db(databaseName);

  // Confirm that MongoDB responds to a command.
  await database.command({ ping: 1 });

  console.log(`Connected to ${dbEnvironment} MongoDB`);

  return database;
}

export async function closeDB() {
  await client.close();
  database = undefined;
}
```

**What this module does**

- Loads environment variables from `.env`.
- Reads `DB_ENV` to decide which connection URI to use.
- Creates one MongoDB client.
- Connects to the selected server.
- Selects the `shopsphere` database.
- Sends a ping command to verify that the database responds.
- Exposes functions to connect and close the client.

`serverSelectionTimeoutMS` controls how long the driver waits while
trying to select a suitable MongoDB server. It is useful for making
connection failures appear within a known time instead of leaving the
application waiting for a long period.

`connectTimeoutMS` controls the time allowed for an individual TCP
connection attempt. These options are not a complete timeout strategy
for every database operation.

The module reuses the same client rather than creating a new connection
for every query. Reusing a MongoDB client is important because the
driver manages a connection pool.

### Why connection pooling matters

A database connection has setup and resource costs. If every HTTP
request creates a new MongoDB client, the application can waste time
opening connections and may overload the database.

A MongoDB client maintains a connection pool. Application operations can
reuse available connections.

For a production Express application:

- Create the MongoDB client during application startup.
- Reuse it across requests.
- Close it gracefully when the process shuts down.
- Configure pool limits based on expected traffic and database
  capacity.
- Monitor connection usage and wait time.

The sample module above is suitable for a small POC. A production
service would usually make application startup fail clearly if the
database cannot be reached, handle shutdown signals, and expose
health/readiness checks.

## Insert 50 users into both environments and measure time

The purpose of this test is to compare the time taken to insert the same
number of documents into local MongoDB and Atlas.

The test uses 50 sample ShopSphere customers. It uses `insertMany()` so
that the driver sends a batch insert operation instead of running 50
separate application-level insert calls.

### 8.1 Create the insert script

`src/seedUsers.js`:

```javascript
import { performance } from "node:perf_hooks";
import { connectDB, closeDB } from "./db.js";

function createUsers() {
  return Array.from({ length: 50 }, (_, index) => {
    const userNumber = index + 1;

    return {
      name: `ShopSphere User ${userNumber}`,
      email: `shopsphere.user${userNumber}@example.com`,
      age: 20 + (userNumber % 35),
      role: "customer",
      status: "active",
      createdAt: new Date(),
    };
  });
}

async function seedUsers() {
  try {
    const database = await connectDB();
    const usersCollection = database.collection("users");
    const users = createUsers();

    const startTime = performance.now();

    const result = await usersCollection.insertMany(users);

    const endTime = performance.now();
    const insertionTime = endTime - startTime;

    console.log("Environment:", process.env.DB_ENV);
    console.log("Inserted documents:", result.insertedCount);
    console.log("Insertion time:", `${insertionTime.toFixed(2)} ms`);
  } catch (error) {
    console.error("User insertion failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}

seedUsers();
```

### Run against local MongoDB

Set this in `.env`:

```env
DB_ENV=local
```

Run:

```powershell
npm run seed
```

Expected output format:

```text
Connected to local MongoDB
Environment: local
Inserted documents: 50
Insertion time: XX.XX ms
```

The actual time depends on the computer, MongoDB service, existing
indexes, storage and current system load.

###  Run against Atlas

Change `.env`:

```env
DB_ENV=atlas
```

Run the same script:

```powershell
npm run seed
```

The code is unchanged. Only the selected environment changes.

Expected output format:

```text
Connected to atlas MongoDB
Environment: atlas
Inserted documents: 50
Insertion time: XX.XX ms
```

### Avoid duplicate-data confusion

The example generates the same email addresses each time. If the
collection has a unique index on `email`, a second run will fail because
those email values already exist.

Even without a unique index, repeated runs create duplicate logical
users. For repeatable tests, use a unique test-run identifier in the
email address, clear only the dedicated test collection before each run,
or use a separate collection such as `users_performance_test`.

Do not delete real application users to prepare a performance test.

A more controlled test can create a run-specific email:

```javascript
const runId = Date.now();

email: `shopsphere.user${userNumber}.${runId}@example.com`;
```

For a fair comparison, use the same data shape, collection indexes,
database configuration and test procedure in both environments.


## Fetch all users and measure query time

The next test retrieves all documents from the `users` collection and
measures how long the query takes.

`src/fetchUsers.js`:

```javascript
import { performance } from "node:perf_hooks";
import { connectDB, closeDB } from "./db.js";

async function fetchUsers() {
  try {
    const database = await connectDB();
    const usersCollection = database.collection("users");

    const startTime = performance.now();

    const users = await usersCollection.find({}).toArray();

    const endTime = performance.now();
    const queryTime = endTime - startTime;

    console.log("Environment:", process.env.DB_ENV);
    console.log("Fetched users:", users.length);
    console.log("Query time:", `${queryTime.toFixed(2)} ms`);
  } catch (error) {
    console.error("Fetching users failed:", error.message);
    process.exitCode = 1;
  } finally {
    await closeDB();
  }
}

fetchUsers();
```

Run it once for local:

```powershell
npm run fetch
```

Then change `DB_ENV` to `atlas` and run it again:

```powershell
npm run fetch
```

###  Why `toArray()` is used

`find({})` creates a cursor. A cursor represents the result of a query
and allows documents to be read in batches.

`toArray()` reads all matching documents into a JavaScript array. This
is convenient for a small test containing 50 documents.

It is not a good default for a large production collection. If a
collection contains millions of users, loading every document into
application memory can consume a large amount of RAM and increase
response time.

Production APIs should normally use:

- Filters to retrieve only the required records.
- Projection to return only required fields.
- Pagination or cursor-based iteration.
- Limits to control result size.
- Indexes that support frequent query patterns.

For example, retrieve one active customer by email:

```javascript
const user = await usersCollection.findOne({
  email: "arun@example.com",
  status: "active",
});
```

Return only selected fields:

```javascript
const users = await usersCollection
  .find(
    { status: "active" },
    {
      projection: {
        name: 1,
        email: 1,
        status: 1,
      },
    },
  )
  .limit(20)
  .toArray();
```

### Production query example

In ShopSphere, an admin may need to view the latest 20 active customers.
Fetching every customer and filtering in Node.js is inefficient.

A better query is:

```javascript
const users = await usersCollection
  .find(
    { status: "active" },
    {
      projection: {
        name: 1,
        email: 1,
        createdAt: 1,
      },
    },
  )
  .sort({ createdAt: -1 })
  .limit(20)
  .toArray();
```

If this query is frequent, an index may help:

```javascript
db.users.createIndex({ status: 1, createdAt: -1 });
```

The index should be selected based on real query patterns and verified
using `explain()`. Indexes improve some reads but consume storage and
add work to inserts and updates. Adding indexes without a reason can
make write performance worse.

## Compare local and Atlas performance correctly


### Why Atlas may take longer

Atlas requests travel through a network. The total observed operation
time can include:

- DNS lookup and server discovery, especially during initial
  connection.
- TCP connection setup.
- TLS negotiation.
- Network round-trip time.
- MongoDB server processing.
- Data transfer between the server and the application.

A local connection avoids most external network delay, so it will often
have lower latency for a small test running on the same computer.

However, Atlas may have more powerful database resources than a
developer's computer. For larger workloads, the result can change. The
correct conclusion must come from measurements under a representative
workload.

### Latency and throughput 

**Latency** is the time taken for an operation to complete. In this
phase, insertion time and query time are measured in milliseconds.

**Throughput** is the amount of work completed in a period of time, such
as documents inserted per second or requests handled per second.

A batch insert of 50 users measures one operation's completion time. It
does not fully describe how the system behaves when 100 users are
inserting records simultaneously.

A production performance test should also consider concurrent requests,
error rate, CPU, memory, connection pool usage, p95/p99 latency and
throughput.


### Simulate a local connection failure

A safe way to test connection failure is:

1.  Stop the local MongoDB service using an elevated PowerShell window,
    if it is running as a service.
2.  Run the Node.js script.
3.  Observe the connection error after the configured server selection
    timeout.
4.  Start MongoDB again.
5.  Run the script again and confirm that the connection works.

Example commands in an elevated PowerShell window:

```powershell
Stop-Service MongoDB
```

Restart it:

```powershell
Start-Service MongoDB
```

If stopping the service is not permitted or MongoDB is not installed as
a service, do not force the operation. Use a separate test URI with an
intentionally unavailable local port instead:

```env
MONGODB_LOCAL_URI=mongodb://127.0.0.1:27018
```

Port `27018` is only being used here as a test destination. Restore the
correct URI after the test.

### Simulate an Atlas connectivity failure

A controlled Atlas test can be performed by temporarily removing the
development machine's IP from the Atlas IP access list, then attempting
to connect.

After observing the failure, restore the correct IP access rule.

Do not modify production network access rules to perform this learning
test. Use a development cluster.

A network access failure can produce a timeout or server-selection
error. A wrong username or password produces an authentication-related
error. These are different failure categories and should be diagnosed
separately.

### Understand common errors

---

Error or symptom Possible cause What to check

---

`ECONNREFUSED` No server listening at MongoDB service, URI
the target address and and port
port

Server selection Driver could not find a Network, IP access
timeout reachable suitable list, DNS, cluster
server in time state and URI

Authentication failed Incorrect credentials Database username,
or authentication password and
configuration authentication settings

DNS lookup failure Hostname could not be Atlas hostname, DNS and
resolved network

`MongoServerError` MongoDB returned an Error code,
operation error permissions, validation
and query

Duplicate key error Insert conflicts with a Existing document and
unique index unique index fields

---

Do not treat every connection error as a password problem. Read the
error type and message, then check the relevant layer.

### Application-level error handling

The POC scripts use `try`, `catch` and `finally`:

- `try` runs the database operation.
- `catch` reports the failure and sets a non-zero process exit code.
- `finally` attempts to close the database client.

This is useful for a command-line test script. A long-running Express
API needs a broader strategy.

For a production API:

- Fail application startup or keep the service unready if the required
  database is unavailable.
- Do not return a successful response when the database write failed.
- Return an appropriate HTTP status and a safe error message.
- Log technical details on the server, but do not expose credentials
  or internal connection strings to clients.
- Use bounded timeouts and retry only operations where retrying is
  safe.
- Avoid unlimited retry loops.
- Use graceful shutdown and close the MongoDB client.
- Monitor database availability and connection pool health.

### Retry behaviour and duplicate writes

Retries require care. A read can often be retried safely, but blindly
retrying a write can create duplicate data if the first write succeeded
on the server and the response was lost.

MongoDB drivers support retryable writes for supported operations and
deployments when configured appropriately. The Atlas connection string
commonly includes `retryWrites=true`.

Application-level retries should still be designed carefully. For
business operations that must not happen twice, use unique business
identifiers, idempotency keys or other safeguards.

For example, an order creation API should not create two orders because
a client retries after a timeout. A unique order request identifier can
help the backend recognize a repeated request.

## Production practices 

### Database separation

Use separate databases or clusters for development, testing, staging and
production as appropriate.

Example:

```text
shopsphere_development
shopsphere_test
shopsphere_staging
shopsphere_production
```

Do not run experiments against production customer data. Use synthetic
or properly anonymized data for testing.

### Data validation

Validate incoming API data before writing it to MongoDB. Do not trust
values simply because they came from the frontend.

For a user registration operation, validate:

- Required name and email fields.
- Email format.
- Allowed field lengths.
- Allowed roles and statuses.
- Age or date-of-birth rules where applicable.
- Whether the email is already registered.

Validation should exist at the application boundary. MongoDB schema
validation can provide an additional database-level safeguard.

### Unique indexes

A user email normally needs a uniqueness rule if the business
requirement is one account per email.

Create an index:

```javascript
db.users.createIndex({ email: 1 }, { unique: true });
```

Before creating a unique index on an existing collection, check for
duplicate values. Index creation can fail if duplicates already exist.

The application should handle duplicate-key errors and return a useful
response such as "An account with this email already exists," without
exposing database internals.

### Password security

Never store a customer's password as plain text.

A production registration service should hash passwords using a suitable
password-hashing algorithm such as Argon2id or bcrypt, with appropriate
parameters. Password hashes should not be returned in API responses or
included in ordinary logs.

This phase does not implement authentication; the user records are only
sample data.

### Backups and recovery

A production database needs a documented backup and recovery plan.

For Atlas, verify which backup and point-in-time recovery features are
available for the selected cluster tier and ensure they are configured
to meet the application's recovery requirements.

Important terms:

- **Backup** --- a recoverable copy of data.
- **Restore** --- bringing data back from a backup.
- **RPO (Recovery Point Objective)** --- the maximum acceptable amount
  of data loss measured in time.
- **RTO (Recovery Time Objective)** --- the target time to restore
  service after an incident.

A backup is useful only if restoration has been tested.

### Monitoring

Production monitoring should cover more than whether the database is
online.

Useful measurements include:

- Query latency.
- Slow queries.
- CPU and memory usage.
- Disk usage and storage growth.
- Active and available connections.
- Connection pool wait time.
- Replication health and lag where applicable.
- Error rate and timeout count.
- Database operation volume.

For Node.js, application logs should include operation context and
request identifiers where appropriate. Do not log passwords, access
tokens or full connection strings.

### Indexes and query plans

An index can improve query performance when it matches the filters and
sort patterns used by the application.

Inspect a query plan in `mongosh`:

```javascript
db.users
  .find({ status: "active" })
  .sort({ createdAt: -1 })
  .limit(20)
  .explain("executionStats");
```

Look at fields such as the winning plan, documents examined and keys
examined. A query that returns 20 documents but examines a very large
part of the collection may need a better index or a different query
design.

Do not create indexes based only on guesswork. Measure actual
application queries and understand the write and storage cost of each
index.

### Connection pool and application lifecycle

A production Node.js service should generally create one `MongoClient`
for the process and reuse it. The driver maintains a pool of
connections.

The application should:

- Connect before accepting requests that require the database.
- Avoid creating a client inside every route handler.
- Configure pool sizes based on workload and database capacity.
- Close the client on graceful shutdown.
- Avoid opening too many clients across workers or application
  instances.

The maximum number of connections is a system-wide concern. If many
application instances each create large pools, the combined connection
count can exceed the database's capacity.

### Secrets and configuration

Environment variables are one way to provide configuration to an
application. In production, secrets are often supplied through a
platform's secret manager or deployment configuration rather than a
manually maintained `.env` file.

The application should not contain credentials in source code. Keep
local `.env` files out of version control and restrict access to
production secrets.

### Readiness and health checks

A process being alive does not prove that it can serve database-backed
requests.

A production service commonly distinguishes:

- **Liveness** --- is the application process running?
- **Readiness** --- can the application currently accept traffic and
  serve required requests?

A readiness check can verify database connectivity with a lightweight
command such as `ping`. It should have a bounded timeout and should not
run an expensive query.

## Troubleshooting checklist

When a connection does not work, check one layer at a time.

### Local MongoDB

- Is MongoDB Server installed?
- Is the MongoDB service running?
- Is it listening on the expected port, normally `27017`?
- Does `mongosh "mongodb://127.0.0.1:27017"` connect?
- Is the URI in `.env` correct?
- Is the selected database name correct?

### MongoDB Compass

- Is the connection string correct?
- Is the local server running?
- Is Compass using the expected host and port?
- Does the same URI work in `mongosh`?

### MongoDB Atlas

- Is the cluster available?
- Is the database user created?
- Are the username and password correct?
- Is the development machine's current public IP allowed?
- Is the cluster hostname copied correctly?
- Is the password safely encoded if it contains reserved URI
  characters?
- Can the machine resolve the Atlas hostname and reach the internet?
- Is the application using the intended Atlas URI?

### Node.js application

- Are `mongodb` and `dotenv` installed?
- Does `package.json` contain `"type": "module"` when using ES module
  imports?
- Is `.env` in the project root?
- Is `dotenv.config()` executed before environment variables are read?
- Is `DB_ENV` set to either `local` or `atlas`?
- Does the selected URI exist?
- Is the connection established before collection operations run?
- Is the client reused rather than recreated for every operation?
- Is the error being logged without exposing secrets?


Embedding & referencing:

Embedding stores related data inside a single MongoDB document as nested objects or arrays, while referencing stores related data in separate collections and links them using IDs.

Embedding (Nested Documents)

Embedding keeps related data together in one document. It acts like denormalization in SQL.
• How it works: Child data sits directly inside a parent document (for example, a customer document containing an array of delivery addresses).
• Pros: Fetches all data in a single read, supports atomic writes on the whole document, and improves read performance.
• Cons: Can duplicate data and hit MongoDB's 16 MB document size limit if arrays grow too large.
• Best for: One-to-one or bounded one-to-many data that you read and update together. For example, a Coimbatore retail shop storing a customer's home and office addresses inside the customer document.

Referencing (Normalized Links)

Referencing separates related entities into different collections and connects them with a reference field, typically an ObjectId. It resembles foreign keys in relational databases.
• How it works: One document stores the _id of another document (for example, an orders document storing a customer_id). Queries use multiple reads or the $lookup aggregation stage to join data.
• Pros: Avoids data duplication, bypasses the 16 MB single-document limit, and lets entities evolve or update independently.
• Cons: Requires extra queries or $lookup joins, and MongoDB does not automatically enforce foreign-key constraints.
• Best for: Many-to-many relationships, unbounded lists, or data accessed independently. For example, a local food delivery app storing orders in their own collection and referencing each customer_id because order history can grow without limit.


# switch between local and cloud

depends on environment variable, runtime URI Selection, Mongoose.createConnection()

.env holds two distinct conenction strings points to same logical database.

runtime branching selects thw target uri.
```js
const uri =
    environment === "local"
        ? process.env.LOCAL_MONGO_URI
        : process.env.ATLAS_MONGO_URI;
```
Difference in mongoose.connect() which attaches to single global default connection and mongoose.createConnection(uir, options) creates and returns an isolated connection object for that specific URI.

parameters: serverSelectionTimeotMS - time taken to select available serverhow the  

## On shell lms_phase2_local

To create unique index:

db.users.createIndex(
  {email:1},
  {unique: true}
)

- createIndex(): create an index collection
- email:1 : ascending index on email field
- unique : prevents two documents have same email

To check the indexs: db.users.getIndexes()

**Referenced Collection**

create collection: db.createCollection("lesson")

Insert lesson documents

So keeping the "lesson" separate collection so multiple courses can reference the same lesson if needed, avaoids duplicate entire lesson document.

### 1.create user:

db.users.insertOne({
    name: {
        firstName: "Karthik",
        middleName: "",
        lastName: "Raj"
    },
    email: "karthik.raj@example.com",
    passwordHash: "demo_hash_for_crud_testing",
    role: "student",
    accountStatus: "active",
    isEmailVerified: false,
    skills: [
        {
            name: "JavaScript",
            level: "beginner",
            yearsOfExperience: 0
        },
        {
            name: "MongoDB",
            level: "beginner",
            yearsOfExperience: 0
        }
    ],
    createdAt: new Date(),
    updatedAt: new Date()
})

### 2.Read the user:

db.users.findOne({email: "karthik.raj@example.com"})

db.users.find({role:"student"})

- read only selected fields:

db.users.find(
  {role:"student"},
  {
    "name.firstname":1,
    email:1,
    role:1,
    _id:0
  }
)

* the second argument is the projection in the find(filter, projection.)

### update the user

- changing the user's role:

db.users.updateOne({
  email:"karthik.raj@example.com"
  },
  {
    $set:{
      role: "instructor",
      updatedAt: new Date()
    }
  }
)

- add new skill without replacing existing akills

db.users.updateOne(
  {email:"karthik.raj@example.com"},
  {
    $push:{
      skills:{
        name:"node.js",
        level:"intermediate",
        yearsOfExperience:1
      }
    },
    $set:{
      updatedAt: new Date()
    }
  }
)

### Delete user

