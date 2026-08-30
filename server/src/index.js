const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { connectDB } = require('./config/db');
const apiRoutes = require('./routes/api');
const alertService = require('./services/alertService');
const simulationService = require('./services/simulationService');

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));

// Connect to Database or in-memory fallback
connectDB();

// Attach Socket.io to alertService
alertService.setSocketIO(io);

// API Routes
app.use('/api', apiRoutes);

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    status: "healthy",
    service: "NER Accessibility Intelligence API Gateway",
    district: "Aizawl, Mizoram",
    timestamp: new Date().toISOString()
  });
});

// Periodic synthetic vehicle movement broadcast (every 4 seconds)
setInterval(() => {
  const updatedVehicles = simulationService.updateVehiclePositions();
  io.emit('vehicle_telemetry', {
    is_simulated: true,
    disclosure: "Simulated — Demo Only",
    vehicles: updatedVehicles
  });
}, 4000);

io.on('connection', (socket) => {
  console.log(`[Socket] Client connected: ${socket.id}`);
  socket.emit('vehicle_telemetry', {
    is_simulated: true,
    disclosure: "Simulated — Demo Only",
    vehicles: simulationService.getVehicles()
  });

  socket.on('disconnect', () => {
    console.log(`[Socket] Client disconnected: ${socket.id}`);
  });
});

const PORT = process.env.PORT || 5000;
server.listen(PORT, () => {
  console.log(`=======================================================`);
  console.log(`🚀 NER Accessibility Gateway running on port ${PORT}`);
  console.log(`📍 Configured Demo District: Aizawl, Mizoram`);
  console.log(`🌐 REST API: http://localhost:${PORT}/api`);
  console.log(`=======================================================`);
});

