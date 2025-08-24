const InvariantError = require('../errors/invariantError')
const { createAlbumValidation } = require('../../schema/AlbumSchema')

const AlbumValidation = {
    validateAlbumPayload: (payload) => {
        const validationResult = createAlbumValidation.validate(payload)
        if (validationResult.error) {
            throw new InvariantError(validationResult.error.message)
        }
    },
}

module.exports = AlbumValidation