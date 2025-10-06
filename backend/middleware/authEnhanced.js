const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { prisma } = require('../config/prisma');

// JWT token verification with multi-tenancy
const authenticateToken = async (req, res, next) => {
  try {
    const authHeader = req.headers['authorization'];
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access token required' });
    }

    // Verify JWT token
    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'your-secret-key');
    
    // Get user with organization from database
    const user = await prisma.user.findUnique({
      where: { id: decoded.userId },
      include: {
        organization: true,
      },
    });

    if (!user || !user.isActive) {
      return res.status(401).json({ error: 'Invalid token or inactive user' });
    }

    // Update last login
    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    req.user = user;
    req.organizationId = user.organizationId;
    next();
  } catch (error) {
    console.error('Auth error:', error);
    return res.status(403).json({ error: 'Invalid or expired token' });
  }
};

// Role-based access control
const requireRole = (roles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ error: 'Insufficient permissions' });
    }

    next();
  };
};

// Organization access control
const requireOrganization = async (req, res, next) => {
  try {
    if (!req.user || !req.organizationId) {
      return res.status(401).json({ error: 'Organization access required' });
    }

    // Verify organization exists and user belongs to it
    const org = await prisma.organization.findFirst({
      where: {
        id: req.organizationId,
        users: {
          some: {
            id: req.user.id,
          },
        },
      },
    });

    if (!org) {
      return res.status(403).json({ error: 'Organization access denied' });
    }

    req.organization = org;
    next();
  } catch (error) {
    console.error('Organization auth error:', error);
    return res.status(500).json({ error: 'Organization verification failed' });
  }
};

// Plan-based access control
const requirePlan = (plans) => {
  return (req, res, next) => {
    if (!req.organization) {
      return res.status(401).json({ error: 'Organization required' });
    }

    if (!plans.includes(req.organization.plan)) {
      return res.status(403).json({ error: 'Plan upgrade required' });
    }

    next();
  };
};

// Generate JWT token
const generateToken = (userId, organizationId) => {
  return jwt.sign(
    { userId, organizationId },
    process.env.JWT_SECRET || 'your-secret-key',
    { expiresIn: '7d' }
  );
};

// Hash password
const hashPassword = async (password) => {
  return await bcrypt.hash(password, 12);
};

// Compare password
const comparePassword = async (password, hashedPassword) => {
  return await bcrypt.compare(password, hashedPassword);
};

// Activity logger middleware
const logActivity = (action) => {
  return async (req, res, next) => {
    try {
      if (req.user && req.organizationId) {
        await prisma.activity.create({
          data: {
            action,
            description: `${action} performed by ${req.user.name}`,
            organizationId: req.organizationId,
            userId: req.user.id,
            ipAddress: req.ip,
            userAgent: req.get('User-Agent'),
            metadata: {
              method: req.method,
              url: req.originalUrl,
              body: req.method !== 'GET' ? req.body : undefined,
            },
          },
        });
      }
      next();
    } catch (error) {
      console.error('Activity logging error:', error);
      next(); // Continue even if logging fails
    }
  };
};

module.exports = {
  authenticateToken,
  requireRole,
  requireOrganization,
  requirePlan,
  generateToken,
  hashPassword,
  comparePassword,
  logActivity,
};