const { ZodError } = require('zod');
const ApiError = require('../utils/ApiError');

/**
 * Validates a request segment with a Zod schema and replaces it with the
 * parsed value so controllers only receive clean, typed input.
 */
function validate(schema, source = 'body') {
  return (req, _res, next) => {
    try {
      req[source] = schema.parse(req[source] ?? {});
      next();
    } catch (error) {
      if (error instanceof ZodError) {
        const details = error.issues.map((issue) => ({
          field: issue.path.join('.') || source,
          message: issue.message,
        }));
        return next(new ApiError(422, details[0]?.message || 'Invalid input', details));
      }
      next(error);
    }
  };
}

module.exports = validate;
