import { ObjectId } from "mongodb";
import 'dotenv/config';
import { DB_NAME } from "./db.js";

export const getItensGaragem = async (con) => await con.db(DB_NAME).collection("carros").find({}).toArray();
export const getItemGaragem = async (con, carro) => await con.db(DB_NAME).collection("carros").findOne({_id: new ObjectId(carro.id)});

export const createItemGaragem = async (con, carro) => {
    await con.db(DB_NAME).collection("carros").insertOne(carro);

    return `Carro ${carro.marca} adicionado ao MongoDB!`;
}

export const deleteItemGaragem = async (con, carro) => await con.db(DB_NAME).collection("carros").findOneAndDelete({_id: new ObjectId(carro.id)});

export const attItemGaragem = async (con, carro) => {
    const _id = new ObjectId(carro.id);
    delete carro.id;
    await con.db(DB_NAME).collection("carros").replaceOne({ _id }, carro);

    return `Carro ${carro.marca} atualizado no MongoDB!`;
}
