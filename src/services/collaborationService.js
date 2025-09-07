const { nanoid } = require("nanoid");
const { Pool } = require("pg");

const InvariantError = require("../middlewares/errors/invariantError");
const NotFoundError = require("../middlewares/errors/notFoundError");

class CollaborationService {
    constructor() {
        this._pool = new Pool();
    }

    async addCollaboration({ userId, playlistId }) {
        const id = `collab-${nanoid(16)}`;
        const query = {
            text: 'INSERT INTO collaborations VALUES($1, $2, $3) RETURNING id',
            values: [id, userId, playlistId],
        };

        const result = await this._pool.query(query);
        if (!result.rows.length) {
            throw new InvariantError('Kolaborasi gagal ditambahkan!');
        }

        return result.rows[0].id;
    }

    async deleteCollaboration(playlistId, userId) {
        const query = {
            text: `
                DELETE FROM collaborations 
                WHERE playlist_id = $1 
                AND user_id = $2 
                RETURNING id
                `,
            values: [playlistId, userId],
        };

        const result = await this._pool.query(query);
        if (!result.rowCount) {
            throw new NotFoundError('Kolaborasi tidak ditemukan!');
        }
    }

    async verifyCollaborator(playlistId, userId) {
        const query = {
            text: `SELECT id FROM collaborations WHERE playlist_id = $1 AND user_id = $2`,
            values: [playlistId, userId],
        };

        const result = await this._pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('Kolaborator tidak ditemukan!');
        }
    }
}

module.exports = CollaborationService;
