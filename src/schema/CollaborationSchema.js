const Joi = require("joi");

const createCollaborationSchema = Joi.object({
  userId: Joi.string().required(),
  playlistId: Joi.string().required(),
});

module.exports = { createCollaborationSchema };
