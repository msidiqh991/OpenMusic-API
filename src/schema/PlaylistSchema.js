const Joi = require("joi");

const createPlaylistSchema = Joi.object({
  name: Joi.string().required(),
});

const addSongToPlaylistSchema = Joi.object({
  songId: Joi.string().required(),
});

module.exports = { createPlaylistSchema, addSongToPlaylistSchema };
