/**
 * Role-based authorization middleware.
 * Must be used after authGuard so req.user is populated.
 */
function authorize(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: "Access forbidden. You do not have permission for this action.",
      });
    }

    next();
  };
}

module.exports = authorize;
