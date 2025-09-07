const Joi = require('joi');

const createAlbumValidation = Joi.object({
  name: Joi.string().required(),
  year: Joi.number().positive().required().min(1900).max(new Date().getFullYear()),
});

module.exports = { createAlbumValidation };