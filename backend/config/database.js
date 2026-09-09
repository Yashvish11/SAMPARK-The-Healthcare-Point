const mongoose = require('mongoose');

let mongoMemoryServer = null;

function getDefaultMongoUri() {
  return process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/sampark';
}

async function resolveMongoUri({ allowMemory = true } = {}) {
  let uri = getDefaultMongoUri();

  if (uri !== 'memory') {
    return uri;
  }

  if (!allowMemory) {
    throw new Error('MONGODB_URI is set to "memory". Use a persistent MongoDB URI for this command.');
  }

  const { MongoMemoryServer } = require('mongodb-memory-server');
  const version = process.env.MONGOMS_VERSION || '7.0.14';
  mongoMemoryServer = await MongoMemoryServer.create({
    binary: { version }
  });

  const memoryUri = mongoMemoryServer.getUri();
  console.log(
    'Using in-memory MongoDB (data is lost when the server stops). For persistent data use Docker (npm run mongo:up) or Atlas.'
  );
  console.log(`MongoMemoryServer binary version: ${version}`);
  return memoryUri;
}

async function connectMongo(options = {}) {
  const uri = await resolveMongoUri(options);
  const serverSelectionTimeoutMS = uri.startsWith('mongodb+srv') ? 20000 : 8000;
  await mongoose.connect(uri, { serverSelectionTimeoutMS });
  console.log('MongoDB Connected');
  return { uri, isMemory: getDefaultMongoUri() === 'memory' };
}

async function disconnectMongo() {
  await mongoose.disconnect().catch(() => undefined);
  if (mongoMemoryServer) {
    await mongoMemoryServer.stop().catch(() => undefined);
    mongoMemoryServer = null;
  }
}

module.exports = {
  connectMongo,
  disconnectMongo,
  getDefaultMongoUri
};
