/**
 * ONLINE GAMING MATCHMAKING SYSTEM
 * * Logic:
 * 1. Players join a global queue.
 * 2. The system categorizes players into different "Skill Brackets" (Queues).
 * 3. When a bracket reaches the required match size (e.g., 4 players), a match is created.
 * 4. This ensures players of similar MMR (Matchmaking Rating) play together.
 */
var MatchmakingQueue = /** @class */ (function () {
    function MatchmakingQueue() {
        // We use a Map to handle multiple queues based on skill brackets
        // Bracket 0: 0-1000 MMR, Bracket 1: 1001-2000 MMR, etc.
        this.brackets = new Map();
        this.MATCH_SIZE = 4;
        this.matchCounter = 1;
        // Initializing brackets for: Bronze, Silver, Gold, Platinum, Diamond
        for (var i = 0; i < 5; i++) {
            this.brackets.set(i, []);
        }
    }
    /**
     * Determines which bracket a player belongs to based on MMR
     */
    MatchmakingQueue.prototype.getBracketIndex = function (mmr) {
        if (mmr <= 1000)
            return 0;
        if (mmr <= 2000)
            return 1;
        if (mmr <= 3000)
            return 2;
        if (mmr <= 4000)
            return 3;
        return 4; // Elite/Diamond
    };
    /**
     * Adds a player to the corresponding queue (Enqueue logic)
     */
    MatchmakingQueue.prototype.addPlayerToQueue = function (player) {
        var index = this.getBracketIndex(player.mmr);
        var queue = this.brackets.get(index);
        console.log("[QUEUE] Player ".concat(player.username, " (MMR: ").concat(player.mmr, ") joined Bracket ").concat(index, "."));
        queue.push(player);
        // Check if we have enough players to start a match
        if (queue.length >= this.MATCH_SIZE) {
            this.startMatch(index);
        }
    };
    /**
     * Removes players from the queue to start a game (Dequeue logic)
     */
    MatchmakingQueue.prototype.startMatch = function (bracketIndex) {
        var queue = this.brackets.get(bracketIndex);
        // Dequeue exactly the number of players needed for a match
        var matchPlayers = queue.splice(0, this.MATCH_SIZE);
        var avgMMR = matchPlayers.reduce(function (sum, p) { return sum + p.mmr; }, 0) / this.MATCH_SIZE;
        var newMatch = {
            matchId: "MATCH-ID-00".concat(this.matchCounter++),
            players: matchPlayers,
            averageMMR: avgMMR,
            serverRegion: "US-EAST-1"
        };
        this.displayMatchInfo(newMatch);
    };
    MatchmakingQueue.prototype.displayMatchInfo = function (match) {
        console.log("\n=========================================");
        console.log("\uD83D\uDE80 MATCH CREATED: ".concat(match.matchId));
        console.log("Average MMR: ".concat(match.averageMMR));
        console.log("Players: ".concat(match.players.map(function (p) { return p.username; }).join(', ')));
        console.log("=========================================\n");
    };
    MatchmakingQueue.prototype.getQueueStatus = function () {
        console.log("--- Current Waiting Lists ---");
        this.brackets.forEach(function (players, index) {
            console.log("Bracket ".concat(index, ": ").concat(players.length, " players waiting."));
        });
    };
    return MatchmakingQueue;
}());
// --- SIMULATION ---
var gameSystem = new MatchmakingQueue();
// Simulating players joining at different skill levels
var playersToJoin = [
    { id: "1", username: "Ninja_Pro", mmr: 2500, joinedAt: new Date() },
    { id: "2", username: "NoobMaster69", mmr: 450, joinedAt: new Date() },
    { id: "3", username: "Slayer_01", mmr: 2600, joinedAt: new Date() },
    { id: "4", username: "Ghost_Player", mmr: 2450, joinedAt: new Date() },
    { id: "5", username: "Elite_Gamer", mmr: 4800, joinedAt: new Date() },
    { id: "6", username: "Shadow_Step", mmr: 2550, joinedAt: new Date() }, // This will trigger a match in Bracket 2
    { id: "7", username: "Z-Power", mmr: 300, joinedAt: new Date() },
];
playersToJoin.forEach(function (p) { return gameSystem.addPlayerToQueue(p); });
gameSystem.getQueueStatus();
