const AlbumsHandler = require('../handlers/albumsHandler');
const SongsHandler = require('../handlers/songsHandler');

const albumsRoutes = require('./albums')
const songsRoutes = require('./songs')

module.exports = {
    name: 'openmusicapi',
    version: '1.0.0',
    register: async (server, { albumsService, albumValidator, songService, songValidator }) => {
        const albumsHandler = new AlbumsHandler(albumsService, albumValidator);
        const songsHandler = new SongsHandler(songService, songValidator);

        server.route([
            ...albumsRoutes(albumsHandler),
            ...songsRoutes(songsHandler),
        ]);
    }
}