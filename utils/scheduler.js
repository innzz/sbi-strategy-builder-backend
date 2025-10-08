export const shutdownAppScheduler = (server) => {
  return () => {
    console.log(":octagonal_sign: It's 7:30 AM — stopping server...");
    server.close(() => {
      console.log(":white_check_mark: Server closed gracefully.");
      process.exit(0);
    });
  };
};
