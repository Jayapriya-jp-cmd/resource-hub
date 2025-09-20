const express = require('express');
const app = express();
const resourceRoutes = require('./routes/resourceRoutes');

// ...existing middleware and route setups...

app.use('/api/resources', resourceRoutes);

// ...existing error handling and server start logic...

module.exports = app;