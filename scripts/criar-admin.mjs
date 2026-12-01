/**
 * Cria (ou redefine) um usuário administrador no MongoDB.
 *
 * A API exige um admin autenticado para criar usuários (POST /usuarios),
 * então esse script resolve o problema do "primeiro admin".
 *
 * Uso:
 *   node scripts/criar-admin.mjs --email admin@4info3.com --senha admin123 --nome Administrador
 *
 * Variáveis lidas do .env:
 *   MONGODB_URI  (obrigatória)
 *   MONGODB_DB   (opcional, padrão: projeto_4info3)
 */
import 'dotenv/config';
import { MongoClient } from 'mongodb';
import bcrypt from 'bcryptjs';
import { createInterface } from 'node:readline/promises';
import { stdin, stdout } from 'node:process';

const DB_PADRAO = process.env.MONGODB_DB || 'projeto_4info3';

function lerArgumentos(argv) {
  const opcoes = {};
  for (let i = 0; i < argv.length; i += 1) {
    const atual = argv[i];
    if (!atual.startsWith('--')) continue;
    const [chave, valorInline] = atual.slice(2).split('=');
    opcoes[chave] = valorInline ?? argv[i + 1];
    if (valorInline === undefined) i += 1;
  }
  return opcoes;
}

const opcoes = lerArgumentos(process.argv.slice(2));
const uri = process.env.MONGODB_URI;

if (!uri) {
  console.error('✖ Defina MONGODB_URI no arquivo .env antes de rodar o script.');
  process.exit(1);
}

let email = opcoes.email;
let senha = opcoes.senha;
const nome = opcoes.nome || 'Administrador';

if (!email || !senha) {
  const rl = createInterface({ input: stdin, output: stdout });
  try {
    email = email || (await rl.question('E-mail do admin: ')).trim();
    senha = senha || (await rl.question('Senha do admin: ')).trim();
  } finally {
    rl.close();
  }
}

if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email))) {
  console.error('✖ E-mail inválido.');
  process.exit(1);
}

if (String(senha).length < 6) {
  console.error('✖ A senha precisa ter pelo menos 6 caracteres.');
  process.exit(1);
}

const client = new MongoClient(uri);

try {
  await client.connect();
  const db = client.db(DB_PADRAO);
  const usuarios = db.collection('Usuarios');

  const salt = await bcrypt.genSalt();
  const senhaHash = await bcrypt.hash(String(senha), salt);
  const existente = await usuarios.findOne({ email });

  if (existente) {
    await usuarios.updateOne(
      { _id: existente._id },
      {
        $set: {
          usuario: nome,
          email,
          senha: senhaHash,
          admin: true,
          ativo: true,
        },
      }
    );
    console.log(`✔ Admin atualizado: ${email} (banco "${DB_PADRAO}")`);
  } else {
    await usuarios.insertOne({
      usuario: nome,
      email,
      senha: senhaHash,
      admin: true,
      ativo: true,
    });
    console.log(`✔ Admin criado: ${email} (banco "${DB_PADRAO}")`);
  }

  const total = await usuarios.countDocuments();
  console.log(`  Usuários na coleção: ${total}`);
} catch (erro) {
  console.error('✖ Falha ao gravar no MongoDB:', erro.message);
  process.exitCode = 1;
} finally {
  await client.close();
}
