module.exports = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Anti-Social Net API',
      version: '1.0.0',
      description: 'API para la red social Anti-Social Net - UnaHur'
    },
    servers: [
      {
        url: `http://localhost:${process.env.PORT}`,
        description: 'Servidor local'
      }
    ]
  },
  apis: [
    './index.js',
    './src/routes/*.js'
  ]
};