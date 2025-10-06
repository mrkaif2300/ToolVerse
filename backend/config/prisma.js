const { PrismaClient } = require('@prisma/client');

// Global Prisma client instance
let prisma;

if (process.env.NODE_ENV === 'production') {
  prisma = new PrismaClient();
} else {
  // In development, use a global variable to preserve the instance across hot reloads
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      log: ['query', 'info', 'warn', 'error'],
    });
  }
  prisma = global.__prisma;
}

// Multi-tenant helper functions
const withOrgFilter = (organizationId) => {
  return {
    where: {
      organizationId,
    },
  };
};

// Database helpers with multi-tenancy support
const dbHelpers = {
  // Get organization-scoped data
  async getOrgData(model, organizationId, options = {}) {
    return await prisma[model].findMany({
      ...options,
      where: {
        ...options.where,
        organizationId,
      },
    });
  },

  // Create organization-scoped data
  async createOrgData(model, organizationId, data) {
    return await prisma[model].create({
      data: {
        ...data,
        organizationId,
      },
    });
  },

  // Update organization-scoped data
  async updateOrgData(model, organizationId, id, data) {
    return await prisma[model].updateMany({
      where: {
        id,
        organizationId,
      },
      data,
    });
  },

  // Delete organization-scoped data
  async deleteOrgData(model, organizationId, id) {
    return await prisma[model].deleteMany({
      where: {
        id,
        organizationId,
      },
    });
  },

  // Get single organization-scoped record
  async getOrgRecord(model, organizationId, id, options = {}) {
    return await prisma[model].findFirst({
      ...options,
      where: {
        ...options.where,
        id,
        organizationId,
      },
    });
  },

  // Transaction helper
  async transaction(operations) {
    return await prisma.$transaction(operations);
  },

  // Raw query helper
  async raw(query, params = []) {
    return await prisma.$queryRaw`${query}`;
  },
};

// Graceful shutdown
process.on('beforeExit', async () => {
  await prisma.$disconnect();
});

module.exports = {
  prisma,
  dbHelpers,
  withOrgFilter,
};