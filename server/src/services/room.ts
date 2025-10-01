import gen from "@codedipper/random-code";
import { Player } from "./player";

export class Room {
  players: Player[] = [];
  hostPlayerId: string = "";
  code: string;
  constructor(readonly name: string) {
    this.code = gen(6);
  }

  getPlayer(playerId: string) {
    return this.players.find((user) => user.getId() === playerId);
  }

  addPlayer(player: Player, type: "host" | "player" = "player") {
    this.players.push(player);
    if (type === "host") this.hostPlayerId = player.getId();
  }

  removeUser(userId: string) {
    this.players = this.players.filter((user) => user.getId() !== userId);
  }

  getHostPlayer() {
    return this.players.find((player) => player.getId() === this.hostPlayerId);
  }
}
