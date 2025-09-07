const AlbumsHandler = require("../handlers/albumsHandler");
const SongsHandler = require("../handlers/songsHandler");
const UserHandler = require("../handlers/usersHandler");
const PlaylistsHandler = require("../handlers/playlistsHandler")
const PlaylistActivitiesHandler = require("../handlers/playlistActivitiesHandler");
const AuthenticationHandler = require("../handlers/authenticationHandler");
const CollaborationHandler = require("../handlers/collaborationHandler")

const albumsRoutes = require("./albums");
const songsRoutes = require("./songs");
const usersRoutes = require("./users");
const playlistRoutes = require("./playlist");
const authenticationRoutes = require("./auth");
const collaborationRoutes = require("./collaboration");
const playlistActivitiesRoutes = require("./playlist/activities");


module.exports = {
  name: "openmusicapi",
  version: "1.1.0",
  register: async (
    server,
    {
      albumsService,
      albumValidator,
      songService,
      songValidator,
      usersService,
      userValidator,
      playlistsService,
      playlistActivitiesService,
      playlistsValidator,
      collaborationService,
      collaborationValidator,
      authenticationValidator,
      authenticationService,
      tokenManager
    }
  ) => {
    const albumsHandler = new AlbumsHandler(albumsService, albumValidator);
    const songsHandler = new SongsHandler(songService, songValidator);
    const usersHandler = new UserHandler(usersService, userValidator);
    const playlistsHandler = new PlaylistsHandler(playlistsService, playlistsValidator);
    const playlistActivitiesHandler = new PlaylistActivitiesHandler(playlistActivitiesService, playlistsService);
    const collaborationHandler = new CollaborationHandler(collaborationService, playlistsService, usersService, collaborationValidator);
    const authenticationHandler = new AuthenticationHandler(authenticationService, usersService, tokenManager, authenticationValidator)

    server.route([
      ...albumsRoutes(albumsHandler),
      ...songsRoutes(songsHandler),
      ...usersRoutes(usersHandler),
      ...playlistRoutes(playlistsHandler),
      ...playlistActivitiesRoutes(playlistActivitiesHandler),
      ...collaborationRoutes(collaborationHandler),
      ...authenticationRoutes(authenticationHandler),
    ]);
  },
};
