const mlService = require('../services/mlService');

const getAizawlBacktest = async (req, res) => {
  try {
    const { threshold = 0.70 } = req.query;
    const data = await mlService.getAizawlBacktest(parseFloat(threshold));
    res.json(data);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAizawlBacktest
};

