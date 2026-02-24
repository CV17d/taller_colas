/**
 * SISTEMA DE EMPAREJAMIENTO - ARENA TACTICS
 * Simulación de cola de partidas clasificadas.
 * Los jugadores entran a una cola global y se agrupan por rango (MMR).
 * Cuando hay 4 jugadores del mismo rango, se crea una partida.
 */

const NOMBRE_JUEGO = "Arena Tactics";
const REGION_SERVIDOR = "LATAM-SUR";

// Nombres de rangos en español
const NOMBRES_RANGO: string[] = ["Bronce", "Plata", "Oro", "Platino", "Diamante"];

interface Player {
    id: string;
    username: string;
    mmr: number;
    joinedAt: Date;
}

interface Match {
    matchId: string;
    players: Player[];
    averageMMR: number;
    serverRegion: string;
    rango: string;
}

class MatchmakingQueue {
    private brackets: Map<number, Player[]> = new Map();
    private readonly MATCH_SIZE: number = 4;
    private matchCounter: number = 1;

    constructor() {
        for (let i = 0; i < 5; i++) {
            this.brackets.set(i, []);
        }
    }

    private getBracketIndex(mmr: number): number {
        if (mmr <= 1000) return 0;
        if (mmr <= 2000) return 1;
        if (mmr <= 3000) return 2;
        if (mmr <= 4000) return 3;
        return 4;
    }

    public addPlayerToQueue(player: Player): void {
        const index = this.getBracketIndex(player.mmr);
        const queue = this.brackets.get(index)!;
        const rango = NOMBRES_RANGO[index] ?? "Desconocido";

        console.log(`[COLA] ${player.username} (MMR: ${player.mmr}) se unió a la cola de ${rango}.`);
        queue.push(player);

        if (queue.length >= this.MATCH_SIZE) {
            this.startMatch(index);
        }
    }

    private startMatch(bracketIndex: number): void {
        const queue = this.brackets.get(bracketIndex)!;
        const matchPlayers: Player[] = queue.splice(0, this.MATCH_SIZE);
        const avgMMR = matchPlayers.reduce((sum, p) => sum + p.mmr, 0) / this.MATCH_SIZE;
        const rango = NOMBRES_RANGO[bracketIndex] ?? "Desconocido";

        const newMatch: Match = {
            matchId: `PARTIDA-${String(this.matchCounter++).padStart(3, "0")}`,
            players: matchPlayers,
            averageMMR: avgMMR,
            serverRegion: REGION_SERVIDOR,
            rango
        };

        this.displayMatchInfo(newMatch);
    }

    private displayMatchInfo(match: Match): void {
        console.log(`\n============================================`);
        console.log(`  PARTIDA ENCONTRADA - ${match.matchId}`);
        console.log(`  Rango: ${match.rango}  |  MMR promedio: ${Math.round(match.averageMMR)}`);
        console.log(`  Servidor: ${match.serverRegion}`);
        console.log(`  Jugadores: ${match.players.map(p => p.username).join(", ")}`);
        console.log(`============================================\n`);
    }

    public getQueueStatus(): void {
        console.log("\n--- Estado de las colas ---");
        this.brackets.forEach((players, index) => {
            const rango = NOMBRES_RANGO[index];
            console.log(`  ${rango}: ${players.length} jugador(es) en espera.`);
        });
        console.log("");
    }
}

// --- SIMULACIÓN ---

console.log(`\n  === ${NOMBRE_JUEGO} - Simulación de emparejamiento ===\n`);

const gameSystem = new MatchmakingQueue();

const playersToJoin: Player[] = [
    { id: "1", username: "Ninja_Pro", mmr: 2500, joinedAt: new Date() },
    { id: "2", username: "NoobMaster69", mmr: 450, joinedAt: new Date() },
    { id: "3", username: "Slayer_01", mmr: 2600, joinedAt: new Date() },
    { id: "4", username: "Ghost_Player", mmr: 2450, joinedAt: new Date() },
    { id: "5", username: "Elite_Gamer", mmr: 4800, joinedAt: new Date() },
    { id: "6", username: "Shadow_Step", mmr: 2550, joinedAt: new Date() },
    { id: "7", username: "Z-Power", mmr: 300, joinedAt: new Date() },
];

playersToJoin.forEach(p => gameSystem.addPlayerToQueue(p));

gameSystem.getQueueStatus();

