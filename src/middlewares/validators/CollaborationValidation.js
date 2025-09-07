const InvariantError = require("../errors/invariantError");
const { createCollaborationSchema } = require("../../schema/CollaborationSchema");

const CollaborationValidator = {
  validateCollaborationPayload: (payload) => {
    const result = createCollaborationSchema.validate(payload);
    if (result.error) {
      throw new InvariantError(result.error.message);
    }
  },
};

module.exports = CollaborationValidator;
