import bcrypt from "bcryptjs";
import * as dbUsuarios from "../db/usuarios.js";
import { manipularDB } from "../db/db.js";
import 'dotenv/config';

const CAMPOS_USUARIO = ['usuario', 'email', 'senha'];

export const getUsuarios = async (req, res) => {
    try {
        const usuarios = await manipularDB({}, dbUsuarios.getUsuarios);

        if (!usuarios[0]){
            res.status(404).json('Nenhum usuário encontrado no banco de dados!');
        } else {
            res.status(200).json(usuarios);
        }

    } catch (e) {
        console.error(e.message)
    } 
};

export const getUsuario = async (req, res) => {
    const id = req.params.id;

    try {
        const usuario = await manipularDB({ id }, dbUsuarios.getUsuarioPublico);
        
        if (usuario == null) {
            res.status(404).json('Usuário não encontrado no banco de dados!');
        } else {
            res.status(200).json(usuario)
        }
    } catch (e) {
        console.error(e.message)
    } 
};

export const deleteUsuario = async (req, res) => {
    try {
        const id = req.params.id;
        const resposta = await manipularDB({ id }, dbUsuarios.deleteUsuario);
    
        if (resposta == null) {
            res.status(404).json('Usuário não encontrado no banco de dados!');
        } else {
            res.status(200).json(`Usuário ${id} deletado do banco de dados!`);
        }
    } catch (e) {
        console.error(e.message)
    }
};

export const attUsuario = async (req, res) => {
    const id = req.params.id;
    const dados = req.body?.usuario;

    if (!dados || typeof dados !== 'object' || Array.isArray(dados)) {
        return res.status(400).json('Informe os dados do usuário no campo "usuario"!');
    }

    try {
        const usuarioExistente = await manipularDB({ id }, dbUsuarios.getUsuario);
    
        if (usuarioExistente == null) {
           return res.status(404).json('Usuário não encontrado no banco de dados!');
        }

        // Admin pode alterar perfil de acesso e status; usuário comum, apenas os próprios dados.
        const permitidos = req.usuario?.admin
            ? [...CAMPOS_USUARIO, 'admin', 'ativo']
            : CAMPOS_USUARIO;

        const alteracoes = Object.fromEntries(
            Object.entries(dados).filter(([chave]) => permitidos.includes(chave))
        );

        if (!Object.keys(alteracoes).length) {
            return res.status(400).json('Nenhum campo válido para atualização foi informado!');
        }

        if (alteracoes.email && alteracoes.email !== usuarioExistente.email) {
            const emailExistente = await manipularDB({ email: alteracoes.email }, dbUsuarios.getUsuarioEmail);
            if (emailExistente) {
                return res.status(400).json("Este email já está cadastrado no banco de dados!");
            }
        }

        if (alteracoes.senha) {
            const salt = await bcrypt.genSalt();
            alteracoes.senha = await bcrypt.hash(alteracoes.senha, salt);
        }

        for (let [chave, valor] of Object.entries(alteracoes)){
            if (chave === 'senha' && !valor) continue;

            if (valor === ''){
                delete usuarioExistente[chave];
            } else {
                usuarioExistente[chave] = valor;
            }
        }

        delete usuarioExistente._id;
        usuarioExistente.id = id;

        const resposta = await manipularDB(usuarioExistente, dbUsuarios.attUsuario)
        return res.status(200).json(resposta);
    } catch (e) {
        console.error(e)
        return res.status(500).json('Erro interno! Tente novamente em alguns instantes!');
    }
};

export const createUsuario = async (req, res) => {
    const { email, senha, usuario, admin } = req.body.usuario;

    try {
        const usuarioExiste = await manipularDB({ email }, dbUsuarios.getUsuarioEmail)

        if (usuarioExiste) {
            return res.status(400).json("Este email já está cadastrado no banco de dados!");
        }

        const salt = await bcrypt.genSalt();
        const senhaCrypt = await bcrypt.hash(senha, salt)

        const resultado = await manipularDB(
            {usuario, email, senha: senhaCrypt, admin, ativo: true}, dbUsuarios.createUsuario
        );

        res.status(201).json(resultado)
    } catch (e) {
        console.log(e)
        res.status(500).json(e.message);
    }
};

export const desativarUsuario = async (req, res) => {
    const id = req.params.id;

    try {
        const usuarioExistente = await manipularDB({ id }, dbUsuarios.getUsuario);
        
        if (usuarioExistente == null) {
            return res.status(404).json('Usuário não encontrado no banco de dados!');
        }
        
        if (!usuarioExistente.ativo) {
            return res.status(404).json('O usuário já foi desativado anteriormente!');
        }

        usuarioExistente.ativo = false;
        delete usuarioExistente._id;
        usuarioExistente.id = id;
        await manipularDB(usuarioExistente, dbUsuarios.attUsuario)
        res.status(200).json(`Usuário ${usuarioExistente.email} foi desativado no mongoDB!`);
    } catch (e) {
        console.error(e);
    }
};

export const ativarUsuario = async (req, res) => {
    const id = req.params.id;

    try {
        const usuarioExistente = await manipularDB({ id }, dbUsuarios.getUsuario);
        
        if (usuarioExistente == null) {
            return res.status(404).json('Usuário não encontrado no banco de dados!');
        }

        if (usuarioExistente.ativo) {
            return res.status(404).json('O usuário já está ativo!');
        }

        usuarioExistente.ativo = true;
        delete usuarioExistente._id;
        usuarioExistente.id = id;
        await manipularDB(usuarioExistente, dbUsuarios.attUsuario)
        res.status(200).json(`Usuário ${usuarioExistente.email} foi reativado no mongoDB!`);
    } catch (e) {
        console.error(e.message);
    }
};