const rate = Number(process.env.CHAOS_RATE ?? 0);
module.exports = (req, res, next) => {
  if (req.method !== 'GET' && Math.random() < rate) {
    res.status(500).jsonp({ error: 'Учебный сбой сервера. Попробуйте ещё раз.' });
    return;
  }
  next();
};
