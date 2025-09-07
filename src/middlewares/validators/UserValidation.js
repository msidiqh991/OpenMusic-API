const InvariantError = require("../errors/invariantError");
const { UserPayloadSchema } = require("../../schema/UserSchema");

const UserValidator = {
  validateUserPayload: (payload) => {
    const result = UserPayloadSchema.validate(payload);

    if (result.error) {
      throw new InvariantError(result.error.message);
    }
  },
};

module.exports = UserValidator;
