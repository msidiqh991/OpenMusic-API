const InvariantError = require("../errors/invariantError");
const { createPlaylistSchema, addSongToPlaylistSchema } = require("../../schema/PlaylistSchema");

const PlaylistValidator = {
  validateCreatePayload: (payload) => {
    const result = createPlaylistSchema.validate(payload);
    if (result.error) {
      throw new InvariantError(result.error.message);
    }
  },

  validateAddSongPayload: (payload) => {
    const result = addSongToPlaylistSchema.validate(payload);
    if (result.error) {
      throw new InvariantError(result.error.message);
    }
  },
};

module.exports = PlaylistValidator;
