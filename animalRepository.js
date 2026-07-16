import query from "../config/db.js";

export const animalRepository = {
    // Executa um comando SELECT para trazer todos os registros organizados por ID
    async findAll() {
        const res = await query("SELECT * FROM animal ORDER BY id;");
        return res.rows; // Retorna todas as linhas encontradas
    },

    // Executa um INSERT no banco usando parâmetros preparados ($1, $2...) por segurança contra SQL Injection
    async create(animal) {
        const { nome, especie, idade, status_saude } = animal;
        const sql = 'INSERT INTO animal (nome, especie, idade, status_saude) VALUES ($1, $2, $3, $4) RETURNING *;';
        const res = await query(sql, [nome, especie, idade, status_saude]);
        return res.rows[0]; // Retorna a linha do animal que acabou de ser criado (por causa do RETURNING *)
    },

    // Executa um SELECT filtrando pelo ID único do animal
    async findById(id){
        const res = await query('SELECT * FROM animal WHERE id = $1;', [id]);
        return res.rows[0]; // Retorna o animal encontrado ou undefined se não achar
    },

    // Executa um UPDATE para atualizar os dados de um animal específico

    async update(id, animal){
        const { nome, especie, idade, status_saude } = animal;
        const sql = 'UPDATE animal SET nome = $1, especie = $2, idade = $3, status_saude = $4 WHERE id = $5 RETURNING *;';
        const res = await query(sql, [nome, especie, idade, status_saude, id]);
        return res.rows[0]; // Retorna os novos dados salvos do animal
    },

    async patch(id, animal){
        const {nome, especie, idade, status_saude} = animal;
        const sql =`
        UPDATE animal 
            SET nome = COALESCE ($1, nome), 
            especie = COALESCE($2, especie), 
            idade = COALESCE($3, idade), 
            status_saude = COALESCE($4, status_saude) 
        WHERE id = $5 RETURNING *;
        `
        const res = await query (sql, [nome || null, especie || null, idade || null, status_saude || null, id]);
        return res.rows[0];
    }



};
