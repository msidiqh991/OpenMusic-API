const { nanoid } = require("nanoid");
const { Pool } = require("pg");
const bcrypt = require("bcrypt");

const InvariantError = require('../middlewares/errors/invariantError')
const NotFoundError = require('../middlewares/errors/notFoundError')
const AuthenticationError = require('../middlewares/errors/authenticationError');

class UserService {
    constructor() {
        this._pool = new Pool();
    }

    async addUser({ username, password, fullname }) {
        await this._verifyNewUsername(username);

        const id = `user-${nanoid(15)}`
        const hashedPassword = await bcrypt.hash(password, 10);
        const query = {
            text: 'INSERT INTO users VALUES($1, $2, $3, $4) RETURNING id',
            values: [id, username, hashedPassword, fullname],
        };

        const result = await this._pool.query(query);
        if (!result.rows.length) {
            throw new InvariantError('User gagal ditambahkan!');
        }

        return result.rows[0].id;
    }

    async _verifyNewUsername(username) {
        const query = {
            text: 'SELECT username FROM users WHERE username = $1',
            values: [username],
        };

        const result = await this._pool.query(query);
        if (result.rows.length > 0) {
            throw new InvariantError('Username sudah digunakan!');
        }
    }

    async getUserById(id) {
        const query = {
            text: 'SELECT id, username, fullname FROM users WHERE id = $1',
            values: [id],
        };

        const result = await this._pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('User tidak ditemukan!');
        }

        return result.rows[0];
    }

    async verifyUserCredential(username, password) {
        const query = {
            text: 'SELECT id, password FROM users WHERE username = $1',
            values: [username],
        };

        const result = await this._pool.query(query);
        if (!result.rows.length) {
            throw new AuthenticationError('Username tidak ditemukan!');
        }

        const { id, password: hashedPassword } = result.rows[0];
        const isValid = await bcrypt.compare(password, hashedPassword);
        if (!isValid) {
            throw new AuthenticationError('Password salah!');
        }
        return id;
    }

    async getUsersByUsername(username) {
        const query = {
            text: 'SELECT id, username, fullname FROM users WHERE username ILIKE $1',
            values: [`%${username}%`],
        };

        const result = await this._pool.query(query);
        if (!result.rows.length) {
            throw new NotFoundError('User tidak ditemukan!');
        }
        return result.rows;
    }
}

module.exports = UserService;
