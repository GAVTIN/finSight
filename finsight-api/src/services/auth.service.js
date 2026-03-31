const jwt = require('jsonwebtoken');
const User = require('../models/user.model');
const Portfolio = require('../models/portfolio.model');
const config = require('../config/env');

const generateTokens = (userId) => {
  const accessToken = jwt.sign({ id: userId }, config.jwt.secret, {
    expiresIn: config.jwt.expiresIn,
  });
  const refreshToken = jwt.sign({ id: userId }, config.jwt.refreshSecret, {
    expiresIn: config.jwt.refreshExpiresIn,
  });
  return { accessToken, refreshToken };
};

const registerUser = async ({ name, email, password }) => {
  const existing = await User.findOne({ email });
  if (existing) {
    const err = new Error('Email already registered');
    err.statusCode = 409;
    throw err;
  }

  const user = await User.create({ name, email, password });

  // Create empty portfolio for the new user
  await Portfolio.create({ user: user._id, assets: [] });

  const { accessToken, refreshToken } = generateTokens(user._id);
  return {
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  };
};

const loginUser = async ({ email, password }) => {
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    const err = new Error('Invalid credentials');
    err.statusCode = 401;
    throw err;
  }

  const { accessToken, refreshToken } = generateTokens(user._id);
  return {
    user: { id: user._id, name: user.name, email: user.email, role: user.role },
    accessToken,
    refreshToken,
  };
};

const refreshAccessToken = async (token) => {
  const decoded = jwt.verify(token, config.jwt.refreshSecret);
  const user = await User.findById(decoded.id);
  if (!user) throw new Error('User not found');
  const { accessToken, refreshToken } = generateTokens(user._id);
  return { accessToken, refreshToken };
};

module.exports = { registerUser, loginUser, refreshAccessToken };
