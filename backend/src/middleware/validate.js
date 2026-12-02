import ApiError from "../utils/ApiError.js"

export default function validate(schema) {
  return function (req, res, next) {
    const result = schema.safeParse({
      body: req.body,
      params: req.params,
      query: req.query,
    })

    if (!result.success) {
      const details = result.error.issues.map((issue) => ({
        field: issue.path.join("."),
        message: issue.message,
      }))

      return next(new ApiError(400, "Invalid request data.", details))
    }

    req.validated = result.data
    next()
  }
}
