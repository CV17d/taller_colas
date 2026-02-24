/**
 * SISTEMA DE EMPAREJAMIENTO - ARENA TACTICS
 * Simulación de cola de partidas clasificadas.
 * Los jugadores entran a una cola global y se agrupan por rango (MMR).
 * Cuando hay 4 jugadores del mismo rango, se crea una partida.
 */
var NOMBRE_JUEGO = "Arena Tactics";
var REGION_SERVIDOR = "LATAM-SUR";
// Nombres de rangos en español
var NOMBRES_RANGO = ["Bronce", "Plata", "Oro", "Platino", "Diamante"];
var MatchmakingQueue = /** @class */ (function () {
    function MatchmakingQueue() {
        this.brackets = new Map();
        this.MATCH_SIZE = 4;
        this.matchCounter = 1;
        for (var i = 0; i < 5; i++) {
            this.brackets.set(i, []);
        }
    }
    MatchmakingQueue.prototype.getBracketIndex = function (mmr) {
        if (mmr <= 1000)
            return 0;
        if (mmr <= 2000)
            return 1;
        if (mmr <= 3000)
            return 2;
        if (mmr <= 4000)
            return 3;
        return 4;
    };
    MatchmakingQueue.prototype.addPlayerToQueue = function (player) {
        var _a;
        var index = this.getBracketIndex(player.mmr);
        var queue = this.brackets.get(index);
        var rango = (_a = NOMBRES_RANGO[index]) !== null && _a !== void 0 ? _a : "Desconocido";
        console.log("[COLA] ".concat(player.username, " (MMR: ").concat(player.mmr, ") se uni\u00F3 a la cola de ").concat(rango, "."));
        queue.push(player);
        if (queue.length >= this.MATCH_SIZE) {
            this.startMatch(index);
        }
    };
    MatchmakingQueue.prototype.startMatch = function (bracketIndex) {
        var _a;
        var queue = this.brackets.get(bracketIndex);
        var matchPlayers = queue.splice(0, this.MATCH_SIZE);
        var avgMMR = matchPlayers.reduce(function (sum, p) { return sum + p.mmr; }, 0) / this.MATCH_SIZE;
        var rango = (_a = NOMBRES_RANGO[bracketIndex]) !== null && _a !== void 0 ? _a : "Desconocido";
        var newMatch = {
            matchId: "PARTIDA-".concat(String(this.matchCounter++).padStart(3, "0")),
            players: matchPlayers,
            averageMMR: avgMMR,
            serverRegion: REGION_SERVIDOR,
            rango: rango
        };
        this.displayMatchInfo(newMatch);
    };
    MatchmakingQueue.prototype.displayMatchInfo = function (match) {
        console.log("\n============================================");
        console.log("  PARTIDA ENCONTRADA - ".concat(match.matchId));
        console.log("  Rango: ".concat(match.rango, "  |  MMR promedio: ").concat(Math.round(match.averageMMR)));
        console.log("  Servidor: ".concat(match.serverRegion));
        console.log("  Jugadores: ".concat(match.players.map(function (p) { return p.username; }).join(", ")));
        console.log("============================================\n");
    };
    MatchmakingQueue.prototype.getQueueStatus = function () {
        console.log("\n--- Estado de las colas ---");
        this.brackets.forEach(function (players, index) {
            var rango = NOMBRES_RANGO[index];
            console.log("  ".concat(rango, ": ").concat(players.length, " jugador(es) en espera."));
        });
        console.log("");
    };
    return MatchmakingQueue;
}());
// --- SIMULACIÓN ---
console.log("\n  === ".concat(NOMBRE_JUEGO, " - Simulaci\u00F3n de emparejamiento ===\n"));
var gameSystem = new MatchmakingQueue();
var playersToJoin = [
    { id: "1", username: "Ninja_Pro", mmr: 2500, joinedAt: new Date() },
    { id: "2", username: "NoobMaster69", mmr: 450, joinedAt: new Date() },
    { id: "3", username: "Slayer_01", mmr: 2600, joinedAt: new Date() },
    { id: "4", username: "Ghost_Player", mmr: 2450, joinedAt: new Date() },
    { id: "5", username: "Elite_Gamer", mmr: 4800, joinedAt: new Date() },
    { id: "6", username: "Shadow_Step", mmr: 2550, joinedAt: new Date() },
    { id: "7", username: "Z-Power", mmr: 300, joinedAt: new Date() },
];
playersToJoin.forEach(function (p) { return gameSystem.addPlayerToQueue(p); });
gameSystem.getQueueStatus();
