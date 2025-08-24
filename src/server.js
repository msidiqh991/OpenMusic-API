require('dotenv').config();

const Hapi = require('@hapi/hapi')
const routes = require('./routes/routes')

const AlbumValidator = require('./middlewares/validators/AlbumValidation')
const SongValidator = require('./middlewares/validators/SongValidation')

const AlbumsService = require('./services/albumService')
const SongService = require('./services/songService')

const ClientError = require('./middlewares/errors/clientError')

const init = async () => {
  const songService = new SongService();
  const albumsService = new AlbumsService(songService);

    const server = Hapi.server({
        port: process.env.PORT || 3000,
        host: process.env.HOST || 'localhost',
        routes: {
            cors: {
                origin: ['*'],
                credentials: true
            }
        }
    })

    await server.register({
        plugin: routes,
        options: {
            albumsService,
            songService,
            albumValidator: AlbumValidator,
            songValidator: SongValidator
        }
    });

    server.ext('onPreResponse', (request, h) => {
    const { response } = request;

    if (response instanceof Error) {
      if (response.name === 'NotFoundError') {
        const newResponse = h.response({
          status: 'fail',
          message: response.message,
        });
        newResponse.code(404);
        return newResponse;
      }

      if (response instanceof ClientError) {
        const newResponse = h.response({
          status: 'fail',
          message: response.message,
        });
        newResponse.code(response.statusCode);
        return newResponse;
      }

      if (!response.isServer) {
        return h.continue;
      }

      console.error(response);
      const newResponse = h.response({
        status: 'error',
        message: 'terjadi kegagalan pada server kami',
      });

      newResponse.code(500);
      return newResponse;
    }

    return h.continue;
  });

    await server.start()
    console.log(`Server running on ${server.info.uri}`)
}

process.on('unhandledRejection', (err) => {
    console.log(err)
    process.exit(1)
})

init()

