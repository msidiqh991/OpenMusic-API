const { Pool } = require("pg");
const { nanoid } = require("nanoid");

const InvariantError = require("../middlewares/errors/invariantError");
const NotFoundError = require("../middlewares/errors/notFoundError");
const AuthorizationError = require("../middlewares/errors/authorizationError");

class PlaylistService {
  constructor(collaborationService, activitiesService) {
    this._pool = new Pool();
    this._collaborationService = collaborationService;
    this._activitiesService = activitiesService;
  }

  async addPlaylist({ name, owner }) {
    const id = `playlist-${nanoid(16)}`;
    const query = {
      text: "INSERT INTO playlists VALUES($1, $2, $3) RETURNING id",
      values: [id, name, owner],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new InvariantError("Playlist gagal ditambahkan");
    }

    return result.rows[0].id;
  }

  async getPlaylists(userId) {
    const query = {
      text: `
                SELECT playlists.id, playlists.name, users.username
                FROM playlists 
                JOIN users ON users.id = playlists.owner
                LEFT JOIN collaborations c ON c.playlist_id = playlists.id
                WHERE playlists.owner = $1 OR c.user_id = $1
                GROUP BY playlists.id, playlists.name, users.username
            `,
      values: [userId],
    };
    const result = await this._pool.query(query);
    return result.rows;
  }

  async deletePlaylistById(ownerId) {
    const query = {
      text: "DELETE FROM playlists WHERE id = $1 RETURNING id",
      values: [ownerId],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Playlist tidak ditemukan");
    }

    const playlistId = result.rows[0].id;
    if (playlistId !== ownerId) {
      throw new AuthorizationError("Anda tidak berhak menghapus playlist ini");
    }
  }

  async verifyPlaylistOwner(playlistId, userId) {
    const query = {
      text: "SELECT owner FROM playlists WHERE id = $1",
      values: [playlistId],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Playlist tidak ditemukan");
    }

    const { owner } = result.rows[0];
    if (owner !== userId) {
      throw new AuthorizationError("Anda tidak berhak mengakses resource ini");
    }
  }

  async verifyPlaylistAccess(playlistId, userId) {
    const checkPlaylistQuery = {
      text: "SELECT id FROM playlists WHERE id = $1",
      values: [playlistId],
    };

    const playlistResult = await this._pool.query(checkPlaylistQuery);
    if (!playlistResult.rows.length) {
      throw new NotFoundError("Playlist tidak ditemukan");
    }

    try {
      await Promise.any([
        this.verifyPlaylistOwner(playlistId, userId),
        this._collaborationService.verifyCollaborator(playlistId, userId),
      ]);
    } catch (error) {
      if (error instanceof AggregateError) {
        throw new AuthorizationError(
          "Anda tidak berhak mengakses resource ini"
        );
      }
      throw error;
    }
  }

  async verifySongId(songId) {
    const query = {
      text: "SELECT id FROM songs WHERE id = $1",
      values: [songId],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Song tidak ditemukan");
    }
  }

  async addSongToPlaylist(playlistId, songId, userId) {
    const id = nanoid(15);
    const query = {
      text: "INSERT INTO playlist_songs VALUES($1, $2, $3) RETURNING id",
      values: [id, playlistId, songId],
    };

    try {
      const result = await this._pool.query(query);
      if (!result.rows.length) {
        throw new InvariantError("Lagu gagal ditambahkan ke playlist");
      }

      if (this._activitiesService) {
        await this._activitiesService.addActivity({
          userId,
          playlistId,
          songId,
          action: "add",
        });
      }

      return result.rows[0].id;
    } catch (error) {
      if (error.code === "23505") {
        throw new InvariantError("Lagu sudah ada di playlist");
      }
      throw error;
    }
  }

  async getSongFromPlaylist(playlistId) {
    const query = {
      text: `
        SELECT p.id, p.name, u.username 
        FROM playlists p
        JOIN users u ON u.id = p.owner
        WHERE p.id = $1
        `,
      values: [playlistId],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Playlist tidak ditemukan");
    }

    const { id, name, username } = result.rows[0];
    const songQuery = {
      text: `
        SELECT s.id, s.title, s.performer
        FROM playlist_songs ps
        JOIN songs s ON s.id = ps.song_id
        WHERE ps.playlist_id = $1
        `,
      values: [playlistId],
    };

    const songResult = await this._pool.query(songQuery);
    return {
      id,
      name,
      username,
      songs: songResult.rows,
    };
  }

  async deleteSongFromPlaylist(playlistId, songId, userId) {
    const query = {
      text: `
        DELETE FROM playlist_songs 
        WHERE playlist_id = $1 AND song_id = $2 
        RETURNING id`,
      values: [playlistId, songId],
    };

    const result = await this._pool.query(query);
    if (!result.rows.length) {
      throw new NotFoundError("Lagu tidak ditemukan di playlist");
    }

    const activity = {
      userId,
      playlistId,
      songId,
      action: "delete",
    };
    if (this._activitiesService) {
      await this._activitiesService.addActivity(activity);
    }
  }
}

module.exports = PlaylistService;
