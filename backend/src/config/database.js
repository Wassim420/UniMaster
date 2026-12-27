const knex = require('knex');
const { Model } = require('objection');
const knexfile = require('../../knexfile');

const db = knex(knexfile[process.env.NODE_ENV] || knexfile.development);
Model.knex(db);

module.exports = { db };
