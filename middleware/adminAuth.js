const adminAuth = (req, res, next) => {
    // Check if user is admin
    if (!req.user || !req.user.is_admin) {
        return res.status(403).json({
            success: false,
            message: 'Admin access required'
        });
    }
    next();
};

module.exports = adminAuth;
