const express = require('express');
const path = require('path');
const os = require('os');

const app = express();
const PORT = process.env.PORT || 80;

app.use(express.static(path.join(__dirname, 'public')));

// Simple health check endpoint - ECS/ALB target group can use this
app.get('/health', (req, res) => {
  res.status(200).json({ status: 'ok' });
});

// Returns some runtime info so you can confirm which container/task served the request
app.get('/api/info', (req, res) => {
  res.json({
    hostname: os.hostname(),
    platform: os.platform(),
    uptime_seconds: Math.floor(process.uptime()),
    served_at: new Date().toISOString()
  });
});

app.listen(PORT, () => {
  console.log(`Demo website running on port ${PORT}`);
});
