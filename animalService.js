import { animalRepository } from "../repositories/animalRepository.js";

export const animalService = {
    // Apenas repassa a ordem para buscar todos os animais no repositório
    async getAllAnimais() {
        return await animalRepository.findAll();
    },

    async getAnimal(id){
        const animalExistente = await animalRepository.findById(id);
        if(!animalExistente){
            throw new Error('Animal não encontrado');
        }

        return animalExistente
    },

    // Regra de negócio: impede a criação de animais com idade negativa
    async createAnimal(animalRequisicao) {
        if (animalRequisicao.idade < 0) {
            throw new Error('A idade do animal tem que ser maior do que 0.');
        }
        // Se a idade for válida, envia para persistência no banco
        return await animalRepository.create(animalRequisicao);
    }, 

    // Regra de negócio para atualizar
    async updateAnimal(id, animalRequisicao){
        // Verifica primeiro se o animal realmente existe no banco de dados
        const animalExistente = await animalRepository.findById(id);
        
        if(!animalExistente){
            throw new Error('Animal não encontrado');
        }
        return await animalRepository.update(id, animalRequisicao);
    },

    async patchAnimal(id, animalRequisicao){
        const animalExistente = await animalRepository.findById(id);
        
        if(!animalExistente){
            throw new Error('Animal não encontrado');
        }
        return await animalRepository.patch(id, animalRequisicao);
    },

    async deleteAnimal (id, )
};