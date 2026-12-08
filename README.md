# MediSlot: ITUE301 Set B

## Run instructions
### Backend
cd backend
npm install
Copy .env.example to .env and fill MONGO_URI, JWT_SECRET, PORT
node seed.js
npm start (or node server.js)

### Frontend
cd frontend
npm install
Copy .env.example to .env (VITE_API_URL=http://localhost:5000/api/v1)
npm run dev

### MongoDB setup
Install MongoDB Community Server and run mongod with a data folder, or use Atlas.
Set MONGO_URI in backend/.env. Run `node seed.js` to insert 3 doctors (one unavailable)
and a doctor login (doctor@medislot.com / doctor123, role set directly in the database).

## Richardson Maturity Model: Level 2
The API exposes resources (/doctors, /appointments) at separate URIs and uses HTTP verbs
(GET, POST, PATCH) with proper status codes (200, 201, 400, 401, 403, 404, 409).
It returns no hypermedia links (HATEOAS), so it does not reach Level 3.

## Bundle size (npm run build)
| Build | Main JS bundle |
|---|---|
| Before lazy loading | ___ kB |
| After lazy loading | ___ kB (+ separate DoctorPanel chunk ___ kB) |

## Cache timing: GET /api/v1/doctors
| Request | X-Cache | Time (ms) |
|---|---|---|
| 1 | MISS | ___ |
| 2 | MISS | ___ |
| 3 | MISS | ___ |
| 1 | HIT | ___ |
| 2 | HIT | ___ |
| 3 | HIT | ___ |

Average MISS: ___ ms | Average HIT: ___ ms

HITs are faster because the response comes from process memory instead of a MongoDB round trip.

## Scaling analysis (3 instances behind a load balancer)
- node-cache lives in each process's memory, so instances hold different copies. A doctor update clears only one instance's cache and the others serve stale data for up to 60 seconds. Replace it with a shared cache such as Redis.
- The in-process EventEmitter only reaches listeners on the same instance, and events are lost if that instance crashes. Replace it with a message queue (RabbitMQ, or BullMQ on Redis) so any worker can process reminders reliably.
- The findOne clash check is a check-then-insert race: two instances can both see the slot as free and both insert. Add a unique partial index on { doctorId, date, timeSlot } for non-cancelled appointments, so the database enforces it atomically, and map the duplicate-key error to 409.
- These three fixes move state out of the process into shared external services. This is stateless service design: any instance can serve any request.
