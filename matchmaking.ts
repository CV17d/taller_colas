/**
 * ONLINE GAMING MATCHMAKING SYSTEM
 * * Logic:
 * 1. Players join a global queue.
 * 2. The system categorizes players into different "Skill Brackets" (Queues).
 * 3. When a bracket reaches the required match size (e.g., 4 players), a match is created.
 * 4. This ensures players of similar MMR (Matchmaking Rating) play together.
 */

// Player interface representing the data structure
interface Player {
    id: string;
    username: string;
    mmr: number; // Skill level (e.g., 0 to 5000)
    joinedAt: Date;
}

// Match interface representing a created game session
interface Match {
    matchId: string;
    players: Player[];
    averageMMR: number;
    serverRegion: string;
}

class MatchmakingQueue {
    // We use a Map to handle multiple queues based on skill brackets
    // Bracket 0: 0-1000 MMR, Bracket 1: 1001-2000 MMR, etc.
    private brackets: Map<number, Player[]> = new Map();
    private readonly MATCH_SIZE: number = 4;
    private matchCounter: number = 1;

    constructor() {
        // Initializing brackets for: Bronze, Silver, Gold, Platinum, Diamond
        for (let i = 0; i < 5; i++) {
            this.brackets.set(i, []);
        }
    }

    /**
     * Determines which bracket a player belongs to based on MMR
     */
    private getBracketIndex(mmr: number): number {
        if (mmr <= 1000) return 0;
        if (mmr <= 2000) return 1;
        if (mmr <= 3000) return 2;
        if (mmr <= 4000) return 3;
        return 4; // Elite/Diamond
    }

    /**
     * Adds a player to the corresponding queue (Enqueue logic)
     */
    public addPlayerToQueue(player: Player): void {
        const index = this.getBracketIndex(player.mmr);
        const queue = this.brackets.get(index)!;
        
        console.log(`[QUEUE] Player ${player.username} (MMR: ${player.mmr}) joined Bracket ${index}.`);
        queue.push(player);

        // Check if we have enough players to start a match
        if (queue.length >= this.MATCH_SIZE) {
            this.startMatch(index);
        }
    }

    /**
     * Removes players from the queue to start a game (Dequeue logic)
     */
    private startMatch(bracketIndex: number): void {
        const queue = this.brackets.get(bracketIndex)!;
        
        // Dequeue exactly the number of players needed for a match
        const matchPlayers: Player[] = queue.splice(0, this.MATCH_SIZE);
        
        const avgMMR = matchPlayers.reduce((sum, p) => sum + p.mmr, 0) / this.MATCH_SIZE;

        const newMatch: Match = {
            matchId: `MATCH-ID-00${this.matchCounter++}`,
            players: matchPlayers,
            averageMMR: avgMMR,
            serverRegion: "US-EAST-1"
        };

        this.displayMatchInfo(newMatch);
    }

    private displayMatchInfo(match: Match): void {
        console.log(`\n=========================================`);
        console.log(`MATCH CREATED: ${match.matchId}`);
        console.log(`Average MMR: ${match.averageMMR}`);
        console.log(`Players: ${match.players.map(p => p.username).join(', ')}`);
        console.log(`=========================================\n`);
    }

    public getQueueStatus(): void {
        console.log("--- Current Waiting Lists ---");
        this.brackets.forEach((players, index) => {
            console.log(`Bracket ${index}: ${players.length} players waiting.`);
        });
    }
}

// --- SIMULATION ---

const gameSystem = new MatchmakingQueue();

// Simulating players joining at different skill levels
const playersToJoin: Player[] = [
    { id: "1", username: "Ninja_Pro", mmr: 2500, joinedAt: new Date() },
    { id: "2", username: "NoobMaster69", mmr: 450, joinedAt: new Date() },
    { id: "3", username: "Slayer_01", mmr: 2600, joinedAt: new Date() },
    { id: "4", username: "Ghost_Player", mmr: 2450, joinedAt: new Date() },
    { id: "5", username: "Elite_Gamer", mmr: 4800, joinedAt: new Date() },
    { id: "6", username: "Shadow_Step", mmr: 2550, joinedAt: new Date() }, // This will trigger a match in Bracket 2
    { id: "7", username: "Z-Power", mmr: 300, joinedAt: new Date() },
];

playersToJoin.forEach(p => gameSystem.addPlayerToQueue(p));

gameSystem.getQueueStatus();

