require("dotenv").config();

const Hapi = require("@hapi/hapi");
const Jwt = require("@hapi/jwt");
const routes = require("./routes/routes");
const TokenManager = require("./utils/tokenManager");

const AlbumValidator = require("./middlewares/validators/AlbumValidation");
const SongValidator = require("./middlewares/validators/SongValidation");
const UserValidator = require("./middlewares/validators/UserValidation");
const PlaylistValidator = require("./middlewares/validators/PlaylistValidation");
const AuthenticationValidator = require("./middlewares/validators/AuthValidation");
const CollaborationValidator = require("./middlewares/validators/CollaborationValidation");

const AlbumsService = require("./services/albumService");
const SongService = require("./services/songService");
const UserService = require("./services/userService");
const AuthenticationService = require("./services/authenticationService");
const PlaylistService = require("./services/playlistService");
const PlaylistActivitiesService = require("./services/playlistActivitiesService");
const CollaborationService = require("./services/collaborationService");

const ClientError = require("./middlewares/errors/clientError");

const init = async () => {
  const songService = new SongService();
  const albumsService = new AlbumsService(songService);
  const usersService = new UserService();
  const authenticationService = new AuthenticationService();
  const collaborationService = new CollaborationService();
  const playlistActivitiesService = new PlaylistActivitiesService();
  const playlistsService = new PlaylistService(
    collaborationService,
    playlistActivitiesService
  );

  const server = Hapi.server({
    port: process.env.PORT || 3000,
    host: process.env.HOST || "localhost",
    routes: {
      cors: {
        origin: ["*"],
        credentials: true,
      },
    },
  });

  await server.register(Jwt);

  server.auth.strategy("openmusicapi_jwt", "jwt", {
    keys: process.env.ACCESS_TOKEN_KEY,
    verify: {
      aud: false,
      iss: false,
      sub: false,
      maxAgeSec: 14400,
    },
    validate: (artifacts) => {
      return {
        isValid: true,
        credentials: { id: artifacts.decoded.payload.id },
      };
    },
  });

  await server.register({
    plugin: routes,
    options: {
      albumsService,
      songService,
      usersService,
      playlistsService,
      collaborationService,
      authenticationService,
      playlistActivitiesService,
      tokenManager: TokenManager,
      albumValidator: AlbumValidator,
      songValidator: SongValidator,
      userValidator: UserValidator,
      playlistsValidator: PlaylistValidator,
      collaborationValidator: CollaborationValidator,
      authenticationValidator: AuthenticationValidator,
    },
  });

  server.ext("onPreResponse", (request, h) => {
    const { response } = request;

    if (response instanceof Error) {
      if (response.name === "NotFoundError") {
        const newResponse = h.response({
          status: "fail",
          message: response.message,
        });
        newResponse.code(404);
        return newResponse;
      }

      if (response instanceof ClientError) {
        const newResponse = h.response({
          status: "fail",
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
        status: "error",
        message: "terjadi kegagalan pada server kami",
      });

      newResponse.code(500);
      return newResponse;
    }

    return h.continue;
  });

  await server.start();
  console.log(`Server running on ${server.info.uri}`);
};

process.on("unhandledRejection", (err) => {
  console.log(err);
  process.exit(1);
});

init();
