import { Room } from "./room";
import { Player } from "./player";
import gen from "@codedipper/random-code";

const randomWords = ["a", "b", "c", "d"];

export class Game {
  private currentTurnPlayerIdx = 0;
  private correctWord;
  id: string;
  voteStartedOn: Date | null = null;
  oneRoundComplete: boolean = false;

  private playerVotes: Map<string, { from: string }> = new Map();
  private playerRoles: Map<string, "imposter" | "normal"> = new Map();

  constructor(readonly room: Room) {
    const correctWordIdx = Math.floor(Math.random() * randomWords.length);
    this.correctWord = randomWords[correctWordIdx];
    this.id = gen(6);
    this.assignPlayerRoles();
  }

  nextTurn() {
    const totalPlayers = this.room.players.length;
    const nextTurn = this.currentTurnPlayerIdx + 1;
    // if next turn is more than total players it is one round complet
    if (nextTurn >= totalPlayers) this.oneRoundComplete = true;
    else this.oneRoundComplete = false;
    // const nextTurn = (this.currentTurnPlayerIdx + 1) % totalPlayers;
    this.currentTurnPlayerIdx = nextTurn % totalPlayers;
  }

  get currentTurnPlayer() {
    return this.room.players[this.currentTurnPlayerIdx];
  }

  assignPlayerRoles() {
    let hasImposterBeenSet = false;
    // Take one player at random
    for (const player of this.room.players) {
      const isImposter = Math.random() < 0.5;
      this.playerRoles.set(player.getId(), isImposter ? "imposter" : "normal");
    }

    // If hasImposterBeenSet is still false, then select a player at random
    if (!hasImposterBeenSet) {
      const randomPlayerIdx = Math.floor(
        Math.random() * this.room.players.length
      );
      this.playerRoles.set(
        this.room.players[randomPlayerIdx].getId(),
        "imposter"
      );
    }
  }

  getMyRole(userId: string) {
    this.playerRoles.get(userId);
  }

  getCorrectWord(userId: string) {
    // for correct user return word else return null
    if (this.playerRoles.get(userId) === "normal") return this.correctWord;
    return null;
  }

  revealCorrectWord() {
    return this.correctWord;
  }

  updatePlayerVote(args: { to: string; from: string }) {
    this.playerVotes.set(args.to, { from: args.from });
  }

  startVote() {
    this.voteStartedOn = new Date();
  }
  stopVote() {
    this.voteStartedOn = null;
  }
}
