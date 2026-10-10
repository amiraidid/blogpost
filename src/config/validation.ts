import * as Joi from "joi";

export const envValidationsSchema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'production').required(),
    PORT: Joi.number().default(5020),
    API_PREFIX: Joi.string().default('api/v1'),
    DATABASE_URL: Joi.string().required(),
    REDIS_HOST: Joi.string().required(),
    REDIS_PORT: Joi.number().required(),
    SESSION_SECRET: Joi.string().required(),
    CLOUDINARY_NAME: Joi.string().required(),
    CLOUDINARY_API_KEY: Joi.string().required(),
    CLOUDINARY_API_SECRET: Joi.string().required(),
    // DATABASE_USERNAME: Joi.string().required(),
    // DATABASE_NAME: Joi.string().required(),
    // DATABASE_PASSWORD: Joi.string().required(),
    // DATABASE_PORT: Joi.number().required(),
    // JWT_SECRET: Joi.string().required(),
    // JWT_EXPIRES_IN: Joi.string().required(),
    // JWT_SECRET_REFRESH: Joi.string().required(),
    // JWT_EXPIRES_IN_REFRESH: Joi.string().required(),
});

