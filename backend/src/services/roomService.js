const crypto = require("crypto");
const env = require("../config/env");
const { redis } = require("../config/redis");

const roomStateKey = (roomId) => `room:${roomId}:state`;
const roomParticipantsKey = (roomId) => `room:${roomId}:participants`;

const DEFAULT_SNIPPETS = {
  javascript:
    "function hello(name) {\n  return `Hello, ${name}!`;\n}\n\nconsole.log(hello('Collaborator'));",
  typescript:
    "type User = { id: string; name: string };\n\nconst welcome = (user: User): string => `Hello, ${user.name}`;\n\nconsole.log(welcome({ id: '1', name: 'Collaborator' }));",
  python:
    "def hello(name: str) -> str:\n    return f\"Hello, {name}!\"\n\nprint(hello(\"Collaborator\"))",
  java:
    "public class Main {\n  public static void main(String[] args) {\n    System.out.println(\"Hello Collaborator\");\n  }\n}",
  cpp:
    "#include <iostream>\n\nint main() {\n  std::cout << \"Hello Collaborator\" << std::endl;\n  return 0;\n}",
  go: "package main\n\nimport \"fmt\"\n\nfunc main() {\n\tfmt.Println(\"Hello Collaborator\")\n}"
};

const createRoomId = () => crypto.randomBytes(5).toString("hex");

const getDefaultCode = (language = env.defaultLanguage) =>
  DEFAULT_SNIPPETS[language] || DEFAULT_SNIPPETS.javascript;

const ensureRoomState = async (roomId, language = env.defaultLanguage) => {
  const stateKey = roomStateKey(roomId);
  const exists = await redis.exists(stateKey);

  if (!exists) {
    const now = Date.now();
    const code = getDefaultCode(language);
    await redis
      .multi()
      .hset(stateKey, {
        code,
        language,
        version: 0,
        updatedAt: now,
        updatedBy: "system"
      })
      .expire(stateKey, env.roomTtlSeconds)
      .exec();
  }

  await redis.expire(stateKey, env.roomTtlSeconds);
};

const getRoomState = async (roomId) => {
  const state = await redis.hgetall(roomStateKey(roomId));
  if (!state || !state.code) {
    return null;
  }

  return {
    roomId,
    code: state.code,
    language: state.language || env.defaultLanguage,
    version: Number(state.version || 0),
    updatedAt: Number(state.updatedAt || Date.now()),
    updatedBy: state.updatedBy || "system"
  };
};

const addParticipant = async (roomId, participant) => {
  const participantsKey = roomParticipantsKey(roomId);
  await redis
    .multi()
    .hset(participantsKey, participant.userId, JSON.stringify(participant))
    .expire(participantsKey, env.roomTtlSeconds)
    .exec();
};

const removeParticipant = async (roomId, userId) => {
  const participantsKey = roomParticipantsKey(roomId);
  await redis.hdel(participantsKey, userId);
};

const getParticipants = async (roomId) => {
  const participantsMap = await redis.hgetall(roomParticipantsKey(roomId));
  return Object.values(participantsMap).map((raw) => JSON.parse(raw));
};

const applyCodeChange = async ({ roomId, code, language, userId, baseVersion = 0 }) => {
  const stateKey = roomStateKey(roomId);
  const now = Date.now();
  const nextLanguage = language || (await redis.hget(stateKey, "language")) || env.defaultLanguage;
  const currentVersion = Number((await redis.hget(stateKey, "version")) || 0);

  const tx = redis
    .multi()
    .hincrby(stateKey, "version", 1)
    .hset(stateKey, {
      code,
      language: nextLanguage,
      updatedAt: now,
      updatedBy: userId
    })
    .expire(stateKey, env.roomTtlSeconds);

  const results = await tx.exec();
  const nextVersion = Number(results[0][1]);

  return {
    roomId,
    code,
    language: nextLanguage,
    version: nextVersion,
    previousVersion: currentVersion,
    hadConflict: baseVersion < currentVersion,
    updatedAt: now,
    updatedBy: userId
  };
};

module.exports = {
  createRoomId,
  ensureRoomState,
  getRoomState,
  addParticipant,
  removeParticipant,
  getParticipants,
  applyCodeChange
};
