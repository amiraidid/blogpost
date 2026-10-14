export default () => ({
    app: {
        node: process.env.NODE_ENV,
        port: process.env.PORT,
        api_prefix: process.env.API_PREFIX,
        frontend_url: process.env.FRONTEND_URL
    }
})