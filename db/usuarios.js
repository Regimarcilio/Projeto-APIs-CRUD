import { ObjectId } from "mongodb";
import { DB_NAME } from "./db.js";

// Leituras expostas pela API nunca devolvem o hash da senha.
const SEM_SENHA = { projection: { senha: 0 } };

export const getUsuarios = async (con) => await con.db(DB_NAME).collection("Usuarios").find({}, SEM_SENHA).toArray();

// Uso interno (login, autorização, atualização): precisa do documento completo.
export const getUsuario = async (con, usuario) => await con.db(DB_NAME).collection("Usuarios").findOne({_id: new ObjectId(usuario.id)});

export const getUsuarioPublico = async (con, usuario) => await con.db(DB_NAME).collection("Usuarios").findOne({_id: new ObjectId(usuario.id)}, SEM_SENHA);

export const getUsuarioEmail = async (con, user) => await con
    .db(DB_NAME)
    .collection("Usuarios")
    .findOne({email: user.email});

export const createUsuario = async (con, user) => {
    await con.db(DB_NAME).collection("Usuarios").insertOne(user);

    return `Usuário ${user.email} adicionado ao MongoDB!`;
}

export const deleteUsuario = async (con, usuario) => await con.db(DB_NAME).collection("Usuarios").findOneAndDelete({_id: new ObjectId(usuario.id)});

export const attUsuario = async (con, usuario) => {
    const _id = new ObjectId(usuario.id);
    delete usuario.id;
    await con.db(DB_NAME).collection("Usuarios").replaceOne({ _id }, usuario);

    return `Usuario ${usuario.email} atualizado no MongoDB!`;
}