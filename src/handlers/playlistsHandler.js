class PlaylistsHandler {
  constructor(service, validator) {
    this._service = service;
    this._validator = validator;
    this.postPlaylistHandler = this.postPlaylistHandler.bind(this);
    this.getPlaylistsHandler = this.getPlaylistsHandler.bind(this);
    this.deletePlaylistByIdHandler = this.deletePlaylistByIdHandler.bind(this);
    this.postSongToPlaylistHandler = this.postSongToPlaylistHandler.bind(this);
    this.getSongsFromPlaylistHandler =
      this.getSongsFromPlaylistHandler.bind(this);
    this.deleteSongFromPlaylistHandler =
      this.deleteSongFromPlaylistHandler.bind(this);
  }

  async postPlaylistHandler(request, h) {
    this._validator.validateCreatePayload(request.payload);

    const { name } = request.payload;
    const { id: owner } = request.auth.credentials;

    const playlistId = await this._service.addPlaylist({ name, owner });
    const response = h.response({
      status: "success",
      message: "Playlist berhasil dibuat",
      data: { playlistId },
    });

    response.code(201);
    return response;
  }

  async getPlaylistsHandler(request) {
    const { id } = request.auth.credentials;
    const playlists = await this._service.getPlaylists(id);

    return {
      status: "success",
      data: { playlists },
    };
  }

  async deletePlaylistByIdHandler(request) {
    const { id: userId } = request.auth.credentials;
    const { id } = request.params;

    await this._service.verifyPlaylistAccess(id, userId);
    await this._service.deletePlaylistById(id);

    return {
      status: "success",
      message: "Playlist berhasil dihapus",
    };
  }

  async postSongToPlaylistHandler(request, h) {
    this._validator.validateAddSongPayload(request.payload);

    const { id: userId } = request.auth.credentials;
    const { id: playlistId } = request.params;
    const { songId } = request.payload;

    await this._service.verifyPlaylistAccess(playlistId, userId);
    
    await this._service.verifySongId(songId);
    await this._service.addSongToPlaylist(playlistId, songId, userId);

    const response = h.response({
      status: "success",
      message: "Lagu berhasil ditambahkan ke playlist",
      data: { songId },
    });

    response.code(201);
    return response;
  }

  async getSongsFromPlaylistHandler(request) {
    const { id: credentialId } = request.auth.credentials;
    const { id: playlistId } = request.params;

    await this._service.verifyPlaylistAccess(playlistId, credentialId);
    const playlist = await this._service.getSongFromPlaylist(playlistId);
    
    return {
      status: "success",
      data: { playlist },
    };
  }

  async deleteSongFromPlaylistHandler(request) {
    this._validator.validateAddSongPayload(request.payload);

    const { id: credentials } = request.auth.credentials;
    const { id: playlistId } = request.params;
    const { songId } = request.payload;

    await this._service.verifyPlaylistAccess(playlistId, credentials);
    await this._service.deleteSongFromPlaylist(playlistId, songId, credentials);

    return {
      status: "success",
      message: "Lagu berhasil dihapus dari playlist",
    };
  }
}

module.exports = PlaylistsHandler;
