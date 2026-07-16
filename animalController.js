import animalService from "..services/animalServices"

export const animalController = {
    // Busca todos os animais
    async getAll(req, res) {
        try {
            // Chama o serviço para buscar os animais
            const animais = await animalService.getAllAnimais();
            // Retorna a lista de animais com status 200 (OK) por padrão
            res.json(animais);
        } catch (error) {
            // Se der erro, retorna status 404 (Não Encontrado) ou 500 com a mensagem de erro
            res.status(404).json({ erro: error.message });
        }

    },

    async get(req, res){
        try{
            const animal = await animalService.getAnimal(req.params.id);
            res.json(animal);

        }catch(error){
            res.status(404).json({ erro: error.message });
        }
    },
        
    // Cria um novo animal
    async create(req, res) {
        try {
            // Envia o corpo da requisição (req.body) para o serviço criar o animal
            const novoAnimal = await animalService.createAnimal(req.body);
            // Retorna o animal criado com o status 201 (Created)
            res.status(201).json(novoAnimal);

        } catch (error) {
            // Se houver erro de validação (ex: idade negativa), retorna status 400 (Bad Request)
            res.status(400).json({ erro: error.message });
        }
    },

    // Atualiza um animal existente
    async update(req, res) {
        try {
            // Pega o ID da URL (req.params.id) e os dados novos do corpo (req.body)
            const animalAtualizado = await animalService.updateAnimal(req.params.id, req.body)
            // Retorna o animal atualizado
            res.json(animalAtualizado)

        } catch (error) {
            // Se a mensagem de erro for "Animal não encontrado" envia 404, senão envia 400
            const status = error.message === "Animal não encontrado" ? 404 : 400
            res.status(status).json({ erro: error.message });
        }
    },

    async patch(req, res){
        try{
            const animalAlterado = await animalService.patchAnimal(req.params.id, req.body);
            res.json(animalAlterado);
        }catch(error){
            const status = error.message === "Animal não encontrado" ? 404 : 400
            res.status(status).json({ erro: error.message });
        }
    },

    async delete(req, res){
        try{
            const animalRemovido = await animalService.deleteAnimal(req.params.id);
            res.json({
                mensagem: `Animal removido com sucesso do ZOO: {$animalRemovido.nome}`
            })

        }catch(error){
            const status = error.message === "Animal não encontrado" ? 404 : 400
            res.status(status).json({ erro: error.message });
        }
    }

};

