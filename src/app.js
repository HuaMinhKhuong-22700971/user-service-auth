const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const dotenv = require('dotenv');

dotenv.config();

const authRoutes = require('./routes/authRoutes');
const { sendSuccess, sendError } = require('./utils/response');

const app = express();

app.use(cors());
app.use(express.json());
app.use(morgan('dev'));

app.get('/health', (req, res) => {
  return sendSuccess(res, 200, 'User & Identity Service is running', {
    service: 'user-service',
    status: 'UP'
  });
});

app.use('/', authRoutes);

app.use((req, res) => {
  return sendError(res, 404, 'Route không tồn tại');
});

app.use((error, req, res, next) => {
  console.error(error);

  return sendError(res, 500, 'Lỗi máy chủ nội bộ');
});

module.exports = app;
