const InvariantError = require('../errors/invariantError');
const { createSongValidation } = require('../../schema/SongSchema');

const SongValidation = {
    validateSongPayload: (payload) => {
        const validationResult = createSongValidation.validate(payload)
        if (validationResult.error) {
            throw new InvariantError(validationResult.error.message)
        }
    },
}

module.exports = SongValidation
