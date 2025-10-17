// Minimal knexfile to set migrations directory for CLI
module.exports = {
  development: {
    migrations: {
      directory: './migrations',
    },
  },
};

