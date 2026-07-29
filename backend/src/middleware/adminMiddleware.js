const requireAdmin = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return res.status(430).json({ 
      success: false, 
      message: 'Access denied: Admin privileges required' 
    });
  }
  next();
};

module.exports = {
  requireAdmin
};
