const InvariantError = require("../errors/invariantError");
const {
  createAuthenticationSchema,
  refreshAuthenticationSchema,
  deleteRefreshTokenSchema,
} = require("../../schema/AuthenticationSchema");

const AuthValidator = {
  validateCreateAuthPayload: (payload) => {
    const result = createAuthenticationSchema.validate(payload);
    if (result.error) {
      throw new InvariantError(result.error.message);
    }
  },

  validateRefreshAuthPayload: (payload) => {
    const result = refreshAuthenticationSchema.validate(payload);
    if (result.error) {
      throw new InvariantError(result.error.message);
    }
  },

  validateDeleteRefreshTokenPayload: (payload) => {
    const result = deleteRefreshTokenSchema.validate(payload);
    if (result.error) {
      throw new InvariantError(result.error.message);
    }
  },
};

module.exports = AuthValidator;
