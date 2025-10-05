class AppError extends Error {
  constructor(status, message) {
    super(message);
     this.status = status; 
    this.message = message;

  }
  static badRequest(msg) { return new AppError(400, msg); }
  static notFound(msg) { return new AppError(404, msg); }
  static internal(msg) { return new AppError(500, msg); }
}
module.exports = AppError;