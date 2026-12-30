const mongoose = require('mongoose');

const connectdb = async (uri) => {
  if (!uri) {
    throw new Error('MONGODB_URL is missing. Set it in server/.env before starting the server.');
  }

  return mongoose.connect(uri, {
    serverSelectionTimeoutMS: 10000,
  });
};

module.exports = connectdb;
