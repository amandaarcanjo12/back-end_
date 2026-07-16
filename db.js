import pg from 'pg';

//Cria uma conexão com um banco de dados PostgreSQL em Node.js
const pool = new pg.Pool({
    user: 'user',
    host: 'host',
    password: 'password',
    port: Number('port'),
    database: 'database'
});

//frufru para segurança
export const query = (text, params) => pool.query(text, params);



