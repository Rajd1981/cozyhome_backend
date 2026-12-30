function checkApiKey(req, res, next) {
  const clientKey = req.headers['x-api-key'];

  if (!clientKey || clientKey !== process.env.API_KEY) {
    return res.status(401).json({
      status: 'error',
      message: 'Unauthorized: invalid or missing API key'
    });
  }

  next(); // Key matches, allow the request through
}

module.exports = checkApiKey;