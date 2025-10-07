// backend/src/middleware/requireAdmin.js

/**
 * Middleware to check if user has admin privileges
 * This should be used after authenticate middleware
 */

export const requireAdmin = (req, res, next) => {
  try {
    // Check if user object exists (should be set by authenticate middleware)
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user has admin role
    // You can modify this based on your user role structure
    if (!req.user.isAdmin && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Admin privileges required.'
      });
    }

    // User is admin, proceed to next middleware/controller
    next();
    
  } catch (error) {
    console.error('Admin check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during admin verification'
    });
  }
};

/**
 * Middleware to check for specific admin permissions
 * @param {Array} permissions - Array of required permissions
 */
export const requirePermission = (permissions = []) => {
  return (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          message: 'Authentication required'
        });
      }

      // Check if user is admin
      if (!req.user.isAdmin && req.user.role !== 'admin') {
        return res.status(403).json({
          success: false,
          message: 'Access denied. Admin privileges required.'
        });
      }

      // If specific permissions are required, check them
      if (permissions.length > 0) {
        const userPermissions = req.user.permissions || [];
        const hasAllPermissions = permissions.every(permission => 
          userPermissions.includes(permission)
        );

        if (!hasAllPermissions) {
          return res.status(403).json({
            success: false,
            message: 'Insufficient permissions'
          });
        }
      }

      next();
      
    } catch (error) {
      console.error('Permission check error:', error);
      return res.status(500).json({
        success: false,
        message: 'Internal server error during permission verification'
      });
    }
  };
};

/**
 * Middleware for super admin only (highest level access)
 */
export const requireSuperAdmin = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    // Check if user is super admin
    if (req.user.role !== 'superadmin' && !req.user.isSuperAdmin) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Super admin privileges required.'
      });
    }

    next();
    
  } catch (error) {
    console.error('Super admin check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during super admin verification'
    });
  }
};

/**
 * Middleware to check if user can manage users (admin or user manager)
 */
export const requireUserManager = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const allowedRoles = ['admin', 'superadmin', 'user_manager'];
    const hasUserManagerPermission = req.user.permissions?.includes('manage_users');

    if (!allowedRoles.includes(req.user.role) && !hasUserManagerPermission) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. User management privileges required.'
      });
    }

    next();
    
  } catch (error) {
    console.error('User manager check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during user manager verification'
    });
  }
};

/**
 * Middleware to check if user can manage products (admin or product manager)
 */
export const requireProductManager = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const allowedRoles = ['admin', 'superadmin', 'product_manager'];
    const hasProductManagerPermission = req.user.permissions?.includes('manage_products');

    if (!allowedRoles.includes(req.user.role) && !hasProductManagerPermission) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Product management privileges required.'
      });
    }

    next();
    
  } catch (error) {
    console.error('Product manager check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during product manager verification'
    });
  }
};

/**
 * Middleware to check if user can manage orders (admin, order manager, or support)
 */
export const requireOrderManager = (req, res, next) => {
  try {
    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Authentication required'
      });
    }

    const allowedRoles = ['admin', 'superadmin', 'order_manager', 'support'];
    const hasOrderManagerPermission = req.user.permissions?.includes('manage_orders');

    if (!allowedRoles.includes(req.user.role) && !hasOrderManagerPermission) {
      return res.status(403).json({
        success: false,
        message: 'Access denied. Order management privileges required.'
      });
    }

    next();
    
  } catch (error) {
    console.error('Order manager check error:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error during order manager verification'
    });
  }
};

export default {
  requireAdmin,
  requirePermission,
  requireSuperAdmin,
  requireUserManager,
  requireProductManager,
  requireOrderManager
};