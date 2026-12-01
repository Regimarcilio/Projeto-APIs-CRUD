import { MongoClient } from "mongodb";
import 'dotenv/config';

export const DB_NAME = process.env.MONGODB_DB || "projeto_4info3";

const conexao = async () => {
    const URI = process.env.MONGODB_URI;
    const client = new MongoClient(URI);
    const con = await client.connect();

    return con;
}

export const manipularDB = async (carro, callback) => {
    let resultado;
    try {
        const con = await conexao();
        resultado = await callback(con, carro);
        await con.close();
    } catch (e) {
        resultado = null;
        console.error(e);
    } finally {
        return resultado;
    }
}
