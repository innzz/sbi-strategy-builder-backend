module.exports = {
  apps: [
    {
      name: "sbi-strategy-backend",
      script: "./server.js",
      env_staging: {
        NODE_ENV: "staging",
      },
    },
  ],
};
