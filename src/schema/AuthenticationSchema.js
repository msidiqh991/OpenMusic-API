const Joi = require("joi");

const createAuthenticationSchema = Joi.object({
    username: Joi.string().required(),
    password: Joi.string().required()
})

const refreshAuthenticationSchema = Joi.object({
    refreshToken: Joi.string().required()
})

const deleteRefreshTokenSchema = Joi.object({
    refreshToken: Joi.string().required()
})


module.exports = {
    createAuthenticationSchema,
    refreshAuthenticationSchema,
    deleteRefreshTokenSchema
}