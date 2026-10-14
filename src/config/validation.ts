import * as Joi from "joi";

export const envValidationsSchema = Joi.object({
    NODE_ENV: Joi.string().valid('development', 'production').required(),
    PORT: Joi.number().default(5020),
    API_PREFIX: Joi.string().valid('api/v1').default('api/v1'),
    FRONTEND_URL: Joi.string().required(),
    DATABASE_URL: Joi.string().required(),
    REDIS_HOST: Joi.string().required(),
    REDIS_PORT: Joi.number().required(),
    SESSION_SECRET: Joi.string().required(),
    CLOUDINARY_NAME: Joi.string().required(),
    CLOUDINARY_API_KEY: Joi.string().required(),
    CLOUDINARY_API_SECRET: Joi.string().required(),
});

